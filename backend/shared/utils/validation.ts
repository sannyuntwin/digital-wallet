/**
 * Common validation utilities for shared use across services
 */

export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

export const validatePassword = (password: string): { isValid: boolean; message?: string } => {
  if (!password || password.length < 6) {
    return { isValid: false, message: 'Password must be at least 6 characters long' };
  }
  
  if (password.length > 128) {
    return { isValid: false, message: 'Password must be less than 128 characters' };
  }
  
  return { isValid: true };
};

export const validateAmount = (amount: number): { isValid: boolean; message?: string } => {
  if (typeof amount !== 'number' || isNaN(amount)) {
    return { isValid: false, message: 'Amount must be a valid number' };
  }
  
  if (amount <= 0) {
    return { isValid: false, message: 'Amount must be greater than 0' };
  }
  
  if (amount > 1000000) {
    return { isValid: false, message: 'Amount cannot exceed 1,000,000' };
  }
  
  return { isValid: true };
};

export const sanitizeString = (str: string): string => {
  return str.trim().replace(/[<>]/g, '');
};

export const isValidUUID = (uuid: string): boolean => {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
};

export const validateUserId = (userId: any): { isValid: boolean; message?: string } => {
  const id = Number(userId);
  
  if (!userId || isNaN(id) || id <= 0) {
    return { isValid: false, message: 'User ID must be a positive number' };
  }
  
  return { isValid: true };
};

export const validateTransactionType = (type: string): { isValid: boolean; message?: string } => {
  const validTypes = ['deposit', 'withdrawal', 'transfer'];
  
  if (!type || !validTypes.includes(type)) {
    return { isValid: false, message: 'Transaction type must be one of: ' + validTypes.join(', ') };
  }
  
  return { isValid: true };
};