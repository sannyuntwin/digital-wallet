/**
 * Authentication middleware patterns for JWT token validation
 * Note: This file provides middleware patterns. Actual implementation
 * should be done in each service with proper dependencies.
 */

import { JWTPayload } from '../types';
import { ERROR_MESSAGES } from '../constants';

export interface AuthenticatedRequest extends Request {
  user?: JWTPayload;
}

// Placeholder for JWT verification - implement in each service
export const verifyToken = (token: string): JWTPayload => {
  // This should be implemented in each service with jsonwebtoken
  // For now, it's a placeholder
  throw new Error('JWT verification should be implemented in each service');
};

export const extractTokenFromHeader = (authHeader: string | undefined): string | null => {
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7); // Remove 'Bearer ' prefix
};

// Middleware pattern for authentication
export const authMiddleware = (request: any, reply: any, done: any) => {
  const authHeader = request.headers.authorization;
  const token = extractTokenFromHeader(authHeader);

  if (!token) {
    reply.code(401).send({
      success: false,
      error: ERROR_MESSAGES.UNAUTHORIZED
    });
    return;
  }

  try {
    // This should call the actual verifyToken implementation
    // For now, it will throw an error
    const decoded = verifyToken(token);
    request.user = decoded;
    done();
  } catch (error) {
    reply.code(401).send({
      success: false,
      error: ERROR_MESSAGES.UNAUTHORIZED
    });
  }
};

export const optionalAuthMiddleware = (request: any, reply: any, done: any) => {
  const authHeader = request.headers.authorization;
  const token = extractTokenFromHeader(authHeader);

  if (token) {
    try {
      const decoded = verifyToken(token);
      request.user = decoded;
    } catch (error) {
      // Ignore auth errors for optional middleware
    }
  }
  
  done();
};