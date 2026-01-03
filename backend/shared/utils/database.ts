/**
 * Shared database utilities for consistent connection handling
 */

interface DatabaseConfig {
  host: string;
  port: number;
  database: string;
  user: string;
  password: string;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

// This file provides shared database utility patterns
// Actual implementation should be done in each service
// to avoid shared dependencies

export const buildConnectionString = (config: DatabaseConfig): string => {
  return `postgresql://${config.user}:${config.password}@${config.host}:${config.port}/${config.database}`;
};

export const getDefaultConfig = (): DatabaseConfig => ({
  host: 'localhost',
  port: 5432,
  database: 'digital_wallet',
  user: 'wallet_user',
  password: 'wallet_password_123',
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});