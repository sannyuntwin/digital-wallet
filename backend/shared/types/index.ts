// User related types
export interface User {
  id: number;
  email: string;
  password_hash: string;
  created_at: Date;
  updated_at: Date;
}

export interface UserRegistrationRequest {
  email: string;
  password: string;
}

export interface UserLoginRequest {
  email: string;
  password: string;
}

export interface UserResponse {
  id: number;
  email: string;
  created_at: Date;
}

// Wallet related types
export interface UserWallet {
  id: number;
  user_id: number;
  balance: number;
  created_at: Date;
  updated_at: Date;
}

export interface CreateWalletRequest {
  userId: number;
}

export interface DepositRequest {
  amount: number;
}

export interface WithdrawRequest {
  amount: number;
}

export interface WalletResponse {
  id: number;
  user_id: number;
  balance: number;
  created_at: Date;
  updated_at: Date;
}

// Transaction related types
export interface Transaction {
  id: number;
  user_id: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description?: string;
  created_at: Date;
}

export interface CreateTransactionRequest {
  userId: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description?: string;
}

export interface TransactionResponse {
  id: number;
  user_id: number;
  type: 'deposit' | 'withdrawal' | 'transfer';
  amount: number;
  description?: string;
  created_at: Date;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  statusCode?: number;
}

export interface PaginatedResponse<T = any> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// JWT types
export interface JWTPayload {
  userId: number;
  email: string;
  iat?: number;
  exp?: number;
}