/**
 * Standardized response utilities for consistent API responses
 */

import { ApiResponse, PaginatedResponse } from '../types';

export const successResponse = <T>(data: T, message?: string): ApiResponse<T> => ({
  success: true,
  data,
  message
});

export const errorResponse = (error: string, statusCode?: number): ApiResponse => ({
  success: false,
  error,
  statusCode
});

export const paginatedResponse = <T>(
  data: T[],
  page: number,
  limit: number,
  total: number
): PaginatedResponse<T> => ({
  success: true,
  data,
  pagination: {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit)
  }
});

export const createdResponse = <T>(data: T, message = 'Resource created successfully'): ApiResponse<T> => ({
  success: true,
  data,
  message
});

export const noContentResponse = (): { statusCode: 204 } => ({
  statusCode: 204
});

export const notFoundResponse = (resource: string = 'Resource'): ApiResponse => ({
  success: false,
  error: `${resource} not found`
});

export const unauthorizedResponse = (message: string = 'Unauthorized'): ApiResponse => ({
  success: false,
  error: message
});

export const forbiddenResponse = (message: string = 'Forbidden'): ApiResponse => ({
  success: false,
  error: message
});

export const badRequestResponse = (message: string = 'Bad Request'): ApiResponse => ({
  success: false,
  error: message
});

export const validationErrorResponse = (errors: string[]): ApiResponse => ({
  success: false,
  error: 'Validation failed',
  data: errors
});

export const serverErrorResponse = (message: string = 'Internal Server Error'): ApiResponse => ({
  success: false,
  error: message
});