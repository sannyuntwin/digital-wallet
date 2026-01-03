/**
 * Shared constants across all services
 */

// HTTP Status Codes
export const HTTP_STATUS = {
  OK: 200,
  CREATED: 201,
  NO_CONTENT: 204,
  BAD_REQUEST: 400,
  UNAUTHORIZED: 401,
  FORBIDDEN: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  UNPROCESSABLE_ENTITY: 422,
  INTERNAL_SERVER_ERROR: 500,
} as const;

// Transaction Types
export const TRANSACTION_TYPES = {
  DEPOSIT: 'deposit',
  WITHDRAWAL: 'withdrawal',
  TRANSFER: 'transfer',
} as const;

// Transaction Status
export const TRANSACTION_STATUS = {
  PENDING: 'PENDING',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;

// JWT Configuration
export const JWT_CONFIG = {
  EXPIRES_IN: '24h',
  ALGORITHM: 'HS256',
} as const;

// Validation Limits
export const VALIDATION_LIMITS = {
  PASSWORD_MIN_LENGTH: 6,
  PASSWORD_MAX_LENGTH: 128,
  EMAIL_MAX_LENGTH: 255,
  DESCRIPTION_MAX_LENGTH: 500,
  AMOUNT_MIN_VALUE: 0.01,
  AMOUNT_MAX_VALUE: 1000000,
} as const;

// Database Configuration
export const DB_CONFIG = {
  HOST: 'localhost',
  PORT: 5432,
  NAME: 'digital_wallet',
  USER: 'wallet_user',
  PASSWORD: 'wallet_password_123',
  MAX_CONNECTIONS: 20,
  IDLE_TIMEOUT: 30000,
  CONNECTION_TIMEOUT: 2000,
} as const;

// Service Ports
export const SERVICE_PORTS = {
  AUTH: 3001,
  TRANSACTION: 3002,
  WALLET: 3003,
  POSTGRES: 5432,
} as const;

// API Routes
export const API_ROUTES = {
  AUTH: {
    REGISTER: '/auth/register',
    LOGIN: '/auth/login',
    VERIFY: '/auth/verify',
  },
  TRANSACTION: {
    CREATE: '/transactions',
    LIST: '/transactions',
    GET_BY_ID: '/transactions/:id',
    USER_TRANSACTIONS: '/transactions/user/:userId',
  },
  WALLET: {
    CREATE: '/wallets',
    GET_BY_USER: '/wallets/:userId',
    DEPOSIT: '/wallets/:userId/deposit',
    WITHDRAW: '/wallets/:userId/withdraw',
  },
} as const;

// Error Messages
export const ERROR_MESSAGES = {
  // Validation errors
  EMAIL_REQUIRED: 'Email is required',
  PASSWORD_REQUIRED: 'Password is required',
  EMAIL_INVALID: 'Invalid email format',
  PASSWORD_TOO_SHORT: `Password must be at least ${VALIDATION_LIMITS.PASSWORD_MIN_LENGTH} characters`,
  PASSWORD_TOO_LONG: `Password must be less than ${VALIDATION_LIMITS.PASSWORD_MAX_LENGTH} characters`,
  AMOUNT_REQUIRED: 'Amount is required',
  AMOUNT_INVALID: 'Amount must be a valid number',
  AMOUNT_MIN_ERROR: `Amount must be at least ${VALIDATION_LIMITS.AMOUNT_MIN_VALUE}`,
  USER_ID_REQUIRED: 'User ID is required',
  TRANSACTION_TYPE_INVALID: 'Transaction type must be deposit, withdrawal, or transfer',
  
  // Business logic errors
  USER_ALREADY_EXISTS: 'User already exists with this email',
  USER_NOT_FOUND: 'User not found',
  INVALID_CREDENTIALS: 'Invalid email or password',
  WALLET_NOT_FOUND: 'Wallet not found',
  INSUFFICIENT_FUNDS: 'Insufficient funds',
  TRANSACTION_NOT_FOUND: 'Transaction not found',
  WALLET_ALREADY_EXISTS: 'Wallet already exists for this user',
  
  // System errors
  DATABASE_ERROR: 'Database operation failed',
  INTERNAL_ERROR: 'Internal server error',
  SERVICE_UNAVAILABLE: 'Service temporarily unavailable',
  UNAUTHORIZED: 'Unauthorized access',
} as const;

// Success Messages
export const SUCCESS_MESSAGES = {
  USER_REGISTERED: 'User registered successfully',
  USER_LOGGED_IN: 'User logged in successfully',
  WALLET_CREATED: 'Wallet created successfully',
  TRANSACTION_CREATED: 'Transaction created successfully',
  DEPOSIT_SUCCESSFUL: 'Deposit processed successfully',
  WITHDRAWAL_SUCCESSFUL: 'Withdrawal processed successfully',
} as const;