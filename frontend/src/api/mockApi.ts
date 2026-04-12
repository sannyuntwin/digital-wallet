type DemoUser = {
  id: number;
  email: string;
  password: string;
};

type DemoWallet = {
  id: string;
  userId: number;
  currency: string;
  balance: number;
  createdAt: string;
  updatedAt: string;
};

type DemoTransaction = {
  id: string;
  fromUserId: number;
  toUserId: number;
  amount: string;
  status: "COMPLETED" | "FAILED" | "PENDING";
  createdAt: string;
};

type DemoDb = {
  users: DemoUser[];
  wallets: DemoWallet[];
  transactions: DemoTransaction[];
};

type MockResponse<T = any> = Promise<{ data: T }>;

const STORAGE_KEY = "burmese_fund_demo_db_v1";
const NETWORK_DELAY_MS = 160;

function nowIso(): string {
  return new Date().toISOString();
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function toBase64Url(input: string): string {
  return btoa(input).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function createToken(payload: Record<string, any>): string {
  const header = toBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
  const body = toBase64Url(
    JSON.stringify({
      ...payload,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7,
    })
  );
  return `${header}.${body}.mock-signature`;
}

function createMockError(status: number, message: string): never {
  const error: any = new Error(message);
  error.response = {
    status,
    data: { message },
  };
  throw error;
}

function createSeedDb(): DemoDb {
  const createdAt = nowIso();
  return {
    users: [
      { id: 1, email: "admin@example.com", password: "admin123456" },
      { id: 2, email: "user@example.com", password: "user123456" },
    ],
    wallets: [
      {
        id: "wallet-1",
        userId: 1,
        currency: "USD",
        balance: 2500,
        createdAt,
        updatedAt: createdAt,
      },
      {
        id: "wallet-2",
        userId: 2,
        currency: "USD",
        balance: 320,
        createdAt,
        updatedAt: createdAt,
      },
    ],
    transactions: [
      {
        id: "tx-1",
        fromUserId: 0,
        toUserId: 1,
        amount: "1500.00",
        status: "COMPLETED",
        createdAt,
      },
      {
        id: "tx-2",
        fromUserId: 1,
        toUserId: 2,
        amount: "180.00",
        status: "COMPLETED",
        createdAt,
      },
      {
        id: "tx-3",
        fromUserId: 0,
        toUserId: 2,
        amount: "500.00",
        status: "COMPLETED",
        createdAt,
      },
    ],
  };
}

function readDb(): DemoDb {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    const seed = createSeedDb();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  try {
    return JSON.parse(raw) as DemoDb;
  } catch {
    const seed = createSeedDb();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }
}

function writeDb(db: DemoDb): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
}

async function respond<T>(data: T): MockResponse<T> {
  await sleep(NETWORK_DELAY_MS);
  return { data };
}

function getUserIdFromPath(path: string): number {
  const value = path.split("/").pop();
  const id = Number(value);
  if (!Number.isFinite(id)) {
    createMockError(400, "Invalid user id");
  }
  return id;
}

function addTransaction(db: DemoDb, item: Omit<DemoTransaction, "id" | "createdAt">): void {
  const tx: DemoTransaction = {
    id: `tx-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    createdAt: nowIso(),
    ...item,
  };
  db.transactions.unshift(tx);
}

class MockApiClient {
  private readonly scope: "auth" | "wallet" | "transaction";

  constructor(scope: "auth" | "wallet" | "transaction") {
    this.scope = scope;
  }

  async get<T = any>(url: string): MockResponse<T> {
    const db = readDb();

    if (this.scope === "wallet" && url.startsWith("/wallet/")) {
      const userId = getUserIdFromPath(url);
      const wallet = db.wallets.find((item) => item.userId === userId);
      if (!wallet) {
        createMockError(404, "Wallet not found");
      }
      return respond({ balance: wallet.balance, currency: wallet.currency } as T);
    }

    if (this.scope === "transaction" && url.startsWith("/transaction/history/")) {
      const userId = getUserIdFromPath(url);
      const history = db.transactions
        .filter((item) => item.fromUserId === userId || item.toUserId === userId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      return respond(history as T);
    }

    createMockError(404, `Unknown GET endpoint: ${url}`);
  }

  async post<T = any>(url: string, body: any = {}): MockResponse<T> {
    const db = readDb();

    if (this.scope === "auth" && url === "/auth/register") {
      const email = String(body?.email || "").toLowerCase().trim();
      const password = String(body?.password || "");
      if (!email || !password) {
        createMockError(400, "Email and password are required");
      }
      const exists = db.users.find((item) => item.email.toLowerCase() === email);
      if (exists) {
        createMockError(400, "User already exists");
      }
      const newUser: DemoUser = {
        id: Math.max(0, ...db.users.map((item) => item.id)) + 1,
        email,
        password,
      };
      db.users.push(newUser);
      writeDb(db);
      return respond({ message: "User registered" } as T);
    }

    if (this.scope === "auth" && url === "/auth/login") {
      const email = String(body?.email || "").toLowerCase().trim();
      const password = String(body?.password || "");
      const user = db.users.find((item) => item.email.toLowerCase() === email);
      if (!user || user.password !== password) {
        createMockError(401, "Invalid credentials");
      }
      const token = createToken({ id: user.id, userId: user.id, email: user.email });
      return respond({ token } as T);
    }

    if (this.scope === "wallet" && url === "/wallet") {
      const userId = Number(body?.userId);
      if (!Number.isFinite(userId)) {
        createMockError(400, "Invalid user id");
      }
      const exists = db.wallets.find((item) => item.userId === userId);
      if (exists) {
        createMockError(400, "Wallet already exists for this user");
      }

      const createdAt = nowIso();
      const newWallet: DemoWallet = {
        id: `wallet-${Date.now()}`,
        userId,
        currency: "USD",
        balance: 0,
        createdAt,
        updatedAt: createdAt,
      };
      db.wallets.push(newWallet);
      writeDb(db);
      return respond(newWallet as T);
    }

    if (this.scope === "wallet" && url === "/wallet/deposit") {
      const userId = Number(body?.userId);
      const amount = Number(body?.amount);
      if (!Number.isFinite(userId) || !Number.isFinite(amount) || amount <= 0) {
        createMockError(400, "Deposit amount must be greater than zero");
      }

      const wallet = db.wallets.find((item) => item.userId === userId);
      if (!wallet) {
        createMockError(404, "Wallet not found");
      }

      wallet.balance = Number((wallet.balance + amount).toFixed(2));
      wallet.updatedAt = nowIso();
      addTransaction(db, {
        fromUserId: 0,
        toUserId: userId,
        amount: amount.toFixed(2),
        status: "COMPLETED",
      });
      writeDb(db);
      return respond(wallet as T);
    }

    if (this.scope === "wallet" && url === "/wallet/withdraw") {
      const userId = Number(body?.userId);
      const amount = Number(body?.amount);
      if (!Number.isFinite(userId) || !Number.isFinite(amount) || amount <= 0) {
        createMockError(400, "Withdraw amount must be greater than zero");
      }

      const wallet = db.wallets.find((item) => item.userId === userId);
      if (!wallet) {
        createMockError(404, "Wallet not found");
      }

      if (wallet.balance < amount) {
        createMockError(400, "Insufficient balance");
      }

      wallet.balance = Number((wallet.balance - amount).toFixed(2));
      wallet.updatedAt = nowIso();
      addTransaction(db, {
        fromUserId: userId,
        toUserId: 0,
        amount: amount.toFixed(2),
        status: "COMPLETED",
      });
      writeDb(db);
      return respond(wallet as T);
    }

    createMockError(404, `Unknown POST endpoint: ${url}`);
  }
}

export const mockAuthApi = new MockApiClient("auth");
export const mockWalletApi = new MockApiClient("wallet");
export const mockTransactionApi = new MockApiClient("transaction");
