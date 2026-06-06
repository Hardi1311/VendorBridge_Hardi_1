import { Pool, QueryResult, PoolClient } from 'pg';

interface ConnectionConfig {
  host: string;
  port: number;
  user: string;
  password: string;
  database: string;
}

interface QueryOptions {
  timeout?: number;
}

interface HealthCheckResult {
  healthy: boolean;
  message: string;
  timestamp: string;
}

class DatabaseConnection {
  private pool: Pool | null = null;
  private config: ConnectionConfig;
  private isInitialized = false;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 3;
  private reconnectDelay = 1000; // ms

  constructor() {
    this.config = {
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432', 10),
      user: process.env.DB_USER || 'postgres',
      password: process.env.DB_PASSWORD || 'kanak45',
      database: process.env.DB_NAME || 'Vendor Bridge',
    };
  }

  private getPool(): Pool {
    if (!this.pool) {
      this.pool = new Pool({
        host: this.config.host,
        port: this.config.port,
        user: this.config.user,
        password: this.config.password,
        database: this.config.database,
        max: 20, // Maximum number of clients in the pool
        idleTimeoutMillis: 30000, // Close idle clients after 30s
        connectionTimeoutMillis: 2000, // Connection timeout
        statement_timeout: 30000, // Statement timeout (30s)
      });

      this.setupPoolErrorHandlers();
    }
    return this.pool;
  }

  private setupPoolErrorHandlers(): void {
    if (!this.pool) return;

    this.pool.on('error', (err) => {
      this.logError('Unexpected error on idle client', err);
      this.attemptReconnect();
    });

    this.pool.on('connect', () => {
      this.logInfo('New client connected to the pool');
      this.reconnectAttempts = 0; // Reset reconnect attempts on successful connection
    });
  }

  private async attemptReconnect(): Promise<void> {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.logError(
        `Max reconnection attempts (${this.maxReconnectAttempts}) reached`
      );
      return;
    }

    this.reconnectAttempts++;
    const delay = this.reconnectDelay * this.reconnectAttempts;

    this.logInfo(
      `Attempting to reconnect (${this.reconnectAttempts}/${this.maxReconnectAttempts}) in ${delay}ms`
    );

    await new Promise((resolve) => setTimeout(resolve, delay));

    try {
      await this.healthCheck();
      this.logInfo('Reconnection successful');
    } catch (error) {
      this.logError('Reconnection failed', error);
      await this.attemptReconnect();
    }
  }

  private logInfo(message: string): void {
    const timestamp = new Date().toISOString();
    console.log(`[${timestamp}] [DB] [INFO] ${message}`);
  }

  private logError(message: string, error?: unknown): void {
    const timestamp = new Date().toISOString();
    const errorMsg = error instanceof Error ? error.message : String(error);
    console.error(`[${timestamp}] [DB] [ERROR] ${message}${errorMsg ? `: ${errorMsg}` : ''}`);
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) {
      this.logInfo('Database already initialized');
      return;
    }

    try {
      const pool = this.getPool();
      
      // Test the connection
      const client = await pool.connect();
      await client.query('SELECT NOW()');
      client.release();

      this.isInitialized = true;
      this.logInfo('Database connection pool initialized successfully');
    } catch (error) {
      this.logError('Failed to initialize database connection pool', error);
      throw error;
    }
  }

  async healthCheck(): Promise<HealthCheckResult> {
    try {
      const pool = this.getPool();
      const client = await pool.connect();

      try {
        const result = await client.query('SELECT NOW() as current_time');
        const timestamp = result.rows[0]?.current_time || new Date().toISOString();

        return {
          healthy: true,
          message: 'Database connection is healthy',
          timestamp,
        };
      } finally {
        client.release();
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      this.logError('Health check failed', error);

      return {
        healthy: false,
        message: `Database health check failed: ${message}`,
        timestamp: new Date().toISOString(),
      };
    }
  }

  async query<T = any>(
    sql: string,
    params: any[] = [],
    options?: QueryOptions
  ): Promise<QueryResult<T>> {
    try {
      const pool = this.getPool();
      const timeoutMs = options?.timeout || 30000;

      // Create a timeout promise
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(
          () => reject(new Error(`Query timeout after ${timeoutMs}ms`)),
          timeoutMs
        )
      );

      const result = await Promise.race([
        pool.query<T>(sql, params),
        timeoutPromise,
      ]);

      return result;
    } catch (error) {
      this.logError(`Query failed: ${sql}`, error);
      throw error;
    }
  }

  async getOne<T = any>(
    sql: string,
    params: any[] = [],
    options?: QueryOptions
  ): Promise<T | null> {
    try {
      const result = await this.query<T>(sql, params, options);
      return result.rows.length > 0 ? result.rows[0] : null;
    } catch (error) {
      this.logError(`getOne failed: ${sql}`, error);
      throw error;
    }
  }

  async getMany<T = any>(
    sql: string,
    params: any[] = [],
    options?: QueryOptions
  ): Promise<T[]> {
    try {
      const result = await this.query<T>(sql, params, options);
      return result.rows;
    } catch (error) {
      this.logError(`getMany failed: ${sql}`, error);
      throw error;
    }
  }

  async execute(
    sql: string,
    params: any[] = [],
    options?: QueryOptions
  ): Promise<{ rowCount: number; lastInsertId?: any }> {
    try {
      const result = await this.query(sql, params, options);

      return {
        rowCount: result.rowCount || 0,
        lastInsertId: result.rows[0]?.id,
      };
    } catch (error) {
      this.logError(`execute failed: ${sql}`, error);
      throw error;
    }
  }

  async transaction<T>(
    callback: (client: PoolClient) => Promise<T>
  ): Promise<T> {
    const pool = this.getPool();
    const client = await pool.connect();

    try {
      await client.query('BEGIN');
      const result = await callback(client);
      await client.query('COMMIT');
      return result;
    } catch (error) {
      await client.query('ROLLBACK');
      this.logError('Transaction failed', error);
      throw error;
    } finally {
      client.release();
    }
  }

  async close(): Promise<void> {
    try {
      if (this.pool) {
        await this.pool.end();
        this.pool = null;
        this.isInitialized = false;
        this.logInfo('Database connection pool closed');
      }
    } catch (error) {
      this.logError('Error closing database connection pool', error);
      throw error;
    }
  }

  getPoolStats(): {
    size: number;
    available: number;
    waiting: number;
  } | null {
    if (!this.pool) {
      return null;
    }

    return {
      size: this.pool.totalCount,
      available: this.pool.idleCount,
      waiting: this.pool.waitingCount,
    };
  }
}

// Singleton instance
let dbInstance: DatabaseConnection | null = null;

function getDatabase(): DatabaseConnection {
  if (!dbInstance) {
    dbInstance = new DatabaseConnection();
  }
  return dbInstance;
}

// Export singleton instance and functions
export const db = getDatabase();

export async function initializeDatabase(): Promise<void> {
  await db.initialize();
}

export async function query<T = any>(
  sql: string,
  params?: any[],
  options?: { timeout?: number }
): Promise<QueryResult<T>> {
  return db.query<T>(sql, params, options);
}

export async function getOne<T = any>(
  sql: string,
  params?: any[],
  options?: { timeout?: number }
): Promise<T | null> {
  return db.getOne<T>(sql, params, options);
}

export async function getMany<T = any>(
  sql: string,
  params?: any[],
  options?: { timeout?: number }
): Promise<T[]> {
  return db.getMany<T>(sql, params, options);
}

export async function execute(
  sql: string,
  params?: any[],
  options?: { timeout?: number }
): Promise<{ rowCount: number; lastInsertId?: any }> {
  return db.execute(sql, params, options);
}

export async function transaction<T>(
  callback: (client: PoolClient) => Promise<T>
): Promise<T> {
  return db.transaction(callback);
}

export async function healthCheck(): Promise<HealthCheckResult> {
  return db.healthCheck();
}

export async function closeDatabase(): Promise<void> {
  return db.close();
}

export function getPoolStats(): {
  size: number;
  available: number;
  waiting: number;
} | null {
  return db.getPoolStats();
}

export type { HealthCheckResult, ConnectionConfig, QueryOptions };
