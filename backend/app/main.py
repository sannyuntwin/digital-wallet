import os
import time
import uuid
from datetime import datetime, timedelta, timezone
from decimal import Decimal

import bcrypt
import jwt
from dotenv import load_dotenv
from fastapi import Depends, FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, EmailStr
from sqlalchemy import Column, DateTime, Integer, Numeric, String, create_engine, func, or_, text
from sqlalchemy.orm import Session, declarative_base, sessionmaker

load_dotenv()

DB_HOST = os.getenv("DB_HOST", "localhost")
DB_PORT = os.getenv("DB_PORT", "5432")
DB_USER = os.getenv("DB_USER", "postgres")
DB_PASS = os.getenv("DB_PASS", "password")
DB_NAME = os.getenv("DB_NAME", "auth_db")

JWT_SECRET = os.getenv("JWT_SECRET", "super_secret_key_change_later")
JWT_EXPIRES_IN = os.getenv("JWT_EXPIRES_IN", "1d")

DATABASE_URL = f"postgresql+psycopg2://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

engine = create_engine(DATABASE_URL, pool_pre_ping=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, nullable=False, index=True)
    password = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class Wallet(Base):
    __tablename__ = "wallets"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(Integer, nullable=False, unique=True, index=True)
    currency = Column(String, nullable=False, default="USD", server_default="USD")
    balance = Column(Numeric(10, 2), nullable=False, default=0, server_default=text("0"))
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)


class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()))
    from_user_id = Column(Integer, nullable=False, index=True)
    to_user_id = Column(Integer, nullable=False, index=True)
    amount = Column(Numeric(10, 2), nullable=False)
    status = Column(String, nullable=False, default="PENDING", server_default="PENDING")
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)


class AuthPayload(BaseModel):
    email: EmailStr
    password: str


class CreateWalletPayload(BaseModel):
    userId: int


class FundWalletPayload(BaseModel):
    userId: int
    amount: float


class WalletActionPayload(BaseModel):
    userId: int
    amount: float


def get_db() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def parse_expires_in(value: str) -> timedelta:
    value = value.strip().lower()
    if value.isdigit():
        return timedelta(seconds=int(value))

    if len(value) < 2 or not value[:-1].isdigit():
        return timedelta(days=1)

    amount = int(value[:-1])
    unit = value[-1]
    if unit == "m":
        return timedelta(minutes=amount)
    if unit == "h":
        return timedelta(hours=amount)
    if unit == "d":
        return timedelta(days=amount)
    return timedelta(days=1)


def sign_token(payload: dict) -> str:
    expiry = datetime.now(timezone.utc) + parse_expires_in(JWT_EXPIRES_IN)
    payload_with_exp = {**payload, "exp": expiry}
    return jwt.encode(payload_with_exp, JWT_SECRET, algorithm="HS256")


def wallet_to_dict(wallet: Wallet) -> dict:
    return {
        "id": wallet.id,
        "userId": wallet.user_id,
        "currency": wallet.currency,
        "balance": float(wallet.balance),
        "createdAt": wallet.created_at.isoformat() if wallet.created_at else None,
        "updatedAt": wallet.updated_at.isoformat() if wallet.updated_at else None,
    }


def transaction_to_dict(tx: Transaction) -> dict:
    return {
        "id": tx.id,
        "fromUserId": tx.from_user_id,
        "toUserId": tx.to_user_id,
        "amount": str(tx.amount),
        "status": tx.status,
        "createdAt": tx.created_at.isoformat() if tx.created_at else None,
    }


def wait_for_db(max_retries: int = 30, delay_seconds: int = 2) -> None:
    for attempt in range(1, max_retries + 1):
        try:
            with engine.connect() as connection:
                connection.execute(text("SELECT 1"))
            return
        except Exception:
            if attempt == max_retries:
                raise
            time.sleep(delay_seconds)


def seed_default_users() -> None:
    seed_accounts = [
        {"email": "admin@example.com", "password": "admin123456"},
        {"email": "user@example.com", "password": "user123456"},
    ]

    db = SessionLocal()
    try:
        for account in seed_accounts:
            existing_user = db.query(User).filter(User.email == account["email"]).first()
            hashed_password = bcrypt.hashpw(
                account["password"].encode("utf-8"),
                bcrypt.gensalt(),
            ).decode("utf-8")

            if existing_user:
                existing_user.password = hashed_password
            else:
                db.add(User(email=account["email"], password=hashed_password))

        db.commit()
    finally:
        db.close()


app = FastAPI(title="digital-wallet-backend")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.on_event("startup")
def startup() -> None:
    wait_for_db()
    Base.metadata.create_all(bind=engine)
    seed_default_users()


@app.get("/")
def health() -> dict:
    return {"message": "Backend service running"}


@app.post("/api/auth/register", status_code=status.HTTP_201_CREATED)
def register(payload: AuthPayload, db: Session = Depends(get_db)) -> dict:
    existing_user = db.query(User).filter(User.email == payload.email).first()
    if existing_user:
        return JSONResponse(status_code=400, content={"message": "User already exists"})

    hashed_password = bcrypt.hashpw(payload.password.encode("utf-8"), bcrypt.gensalt()).decode("utf-8")
    user = User(email=payload.email, password=hashed_password)
    db.add(user)
    db.commit()
    return {"message": "User registered"}


@app.post("/api/auth/login")
def login(payload: AuthPayload, db: Session = Depends(get_db)) -> dict:
    user = db.query(User).filter(User.email == payload.email).first()
    if not user:
        return JSONResponse(status_code=401, content={"message": "Invalid credentials"})

    if not bcrypt.checkpw(payload.password.encode("utf-8"), user.password.encode("utf-8")):
        return JSONResponse(status_code=401, content={"message": "Invalid credentials"})

    token = sign_token({"id": user.id, "userId": user.id, "email": user.email})
    return {"token": token}


@app.post("/api/wallet", status_code=status.HTTP_201_CREATED)
def create_wallet(payload: CreateWalletPayload, db: Session = Depends(get_db)) -> dict:
    existing_wallet = db.query(Wallet).filter(Wallet.user_id == payload.userId).first()
    if existing_wallet:
        return JSONResponse(status_code=400, content={"message": "Wallet already exists for this user"})

    wallet = Wallet(user_id=payload.userId)
    db.add(wallet)
    db.commit()
    db.refresh(wallet)
    return wallet_to_dict(wallet)


@app.get("/api/wallet/{user_id}")
def get_balance(user_id: int, db: Session = Depends(get_db)) -> dict:
    wallet = db.query(Wallet).filter(Wallet.user_id == user_id).first()
    if not wallet:
        return JSONResponse(status_code=404, content={"message": "Wallet not found"})

    return {"balance": float(wallet.balance), "currency": wallet.currency}


@app.post("/api/wallet/fund")
def add_funds(payload: FundWalletPayload, db: Session = Depends(get_db)) -> dict:
    if payload.amount == 0:
        return JSONResponse(status_code=400, content={"message": "Amount must be non-zero"})

    wallet = db.query(Wallet).filter(Wallet.user_id == payload.userId).first()
    if not wallet:
        return JSONResponse(status_code=404, content={"message": "Wallet not found"})

    wallet.balance = Decimal(str(wallet.balance)) + Decimal(str(payload.amount))
    db.commit()
    db.refresh(wallet)
    return wallet_to_dict(wallet)


@app.post("/api/wallet/deposit")
def deposit(payload: WalletActionPayload, db: Session = Depends(get_db)) -> dict:
    if payload.amount <= 0:
        return JSONResponse(status_code=400, content={"message": "Deposit amount must be greater than zero"})

    wallet = db.query(Wallet).filter(Wallet.user_id == payload.userId).first()
    if not wallet:
        return JSONResponse(status_code=404, content={"message": "Wallet not found"})

    wallet.balance = Decimal(str(wallet.balance)) + Decimal(str(payload.amount))
    db.commit()
    db.refresh(wallet)
    return wallet_to_dict(wallet)


@app.post("/api/wallet/withdraw")
def withdraw(payload: WalletActionPayload, db: Session = Depends(get_db)) -> dict:
    if payload.amount <= 0:
        return JSONResponse(status_code=400, content={"message": "Withdraw amount must be greater than zero"})

    wallet = db.query(Wallet).filter(Wallet.user_id == payload.userId).first()
    if not wallet:
        return JSONResponse(status_code=404, content={"message": "Wallet not found"})

    current_balance = Decimal(str(wallet.balance))
    withdraw_amount = Decimal(str(payload.amount))

    if current_balance < withdraw_amount:
        return JSONResponse(status_code=400, content={"message": "Insufficient balance"})

    wallet.balance = current_balance - withdraw_amount
    db.commit()
    db.refresh(wallet)
    return wallet_to_dict(wallet)


@app.get("/api/transaction/history/{user_id}")
def get_history(user_id: int, db: Session = Depends(get_db)) -> list[dict]:
    history = (
        db.query(Transaction)
        .filter(or_(Transaction.from_user_id == user_id, Transaction.to_user_id == user_id))
        .order_by(Transaction.created_at.desc())
        .all()
    )
    return [transaction_to_dict(tx) for tx in history]
