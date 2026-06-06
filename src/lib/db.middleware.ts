/**
 * Database Initialization Module
 * 
 * This module provides utilities for initializing the database connection
 * in Next.js server environments. It ensures the connection pool is properly
 * initialized before processing requests.
 */

import { db, initializeDatabase } from './db';

let initialized = false;

/**
 * Initialize the database connection pool
 * This should be called once when the server starts
 * 
 * @throws Error if initialization fails
 */
export async function ensureDatabaseInitialized(): Promise<void> {
  if (initialized) {
    return;
  }

  try {
    await initializeDatabase();
    initialized = true;
  } catch (error) {
    console.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Get the current initialization status
 */
export function isDatabaseInitialized(): boolean {
  return initialized;
}

/**
 * Reset initialization status (useful for testing)
 */
export function resetDatabaseStatus(): void {
  initialized = false;
}

/**
 * Middleware for API routes to ensure database is initialized
 * 
 * Usage in Next.js 15+ API route:
 * ```typescript
 * import { withDatabaseInitialization } from '@/lib/db.middleware';
 * 
 * async function handler(request: Request) {
 *   // Database is guaranteed to be initialized
 *   return Response.json({ success: true });
 * }
 * 
 * export const POST = withDatabaseInitialization(handler);
 * ```
 */
export function withDatabaseInitialization<T extends (...args: any[]) => Promise<Response>>(
  handler: T
): T {
  return (async (...args: any[]) => {
    try {
      await ensureDatabaseInitialized();
      return await handler(...args);
    } catch (error) {
      console.error('Database initialization error in middleware:', error);
      return new Response(
        JSON.stringify({
          success: false,
          error: 'Database connection failed',
        }),
        {
          status: 500,
          headers: { 'Content-Type': 'application/json' },
        }
      );
    }
  }) as T;
}

/**
 * Graceful shutdown function
 * Call this in your application shutdown handler
 */
export async function shutdownDatabase(): Promise<void> {
  try {
    if (initialized) {
      await db.close();
      initialized = false;
      console.log('Database connection pool closed gracefully');
    }
  } catch (error) {
    console.error('Error during database shutdown:', error);
  }
}

/**
 * Setup database shutdown handlers for various scenarios
 */
export function setupDatabaseShutdownHandlers(): void {
  // Handle process termination signals
  const signals = ['SIGTERM', 'SIGINT', 'SIGHUP'];

  signals.forEach((signal) => {
    process.on(signal, async () => {
      console.log(`Received ${signal}, closing database connections...`);
      await shutdownDatabase();
      process.exit(0);
    });
  });

  // Handle uncaught exceptions
  process.on('uncaughtException', async (error) => {
    console.error('Uncaught exception:', error);
    await shutdownDatabase();
    process.exit(1);
  });

  // Handle unhandled promise rejections
  process.on('unhandledRejection', async (reason, promise) => {
    console.error('Unhandled rejection at:', promise, 'reason:', reason);
    await shutdownDatabase();
    process.exit(1);
  });
}

export { db };
