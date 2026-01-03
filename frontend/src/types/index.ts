// Form validation errors interface
export interface FormErrors {
  email?: string;
  password?: string;
  confirmPassword?: string;
  general?: string;
}

// API error response interface
export interface ApiError extends Error {
  response?: {
    data?: {
      message?: string;
      errors?: Record<string, string[]>;
    };
    status?: number;
  };
  status?: number;
}

// Wallet API response interface
export interface WalletResponse {
  balance: number;
}

// Transaction interface
export interface Transaction {
  id: string;
  amount: number;
  status: string;
  description?: string;
  createdAt: string;
  type: 'credit' | 'debit';
}

// Transfer request interface
export interface TransferRequest {
  toWallet: string;
  amount: number;
}

// Transfer response interface
export interface TransferResponse {
  success: boolean;
  message: string;
  transaction?: Transaction;
}