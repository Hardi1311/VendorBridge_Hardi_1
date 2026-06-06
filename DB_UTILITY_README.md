# PostgreSQL Database Utility for VendorBridge

A production-ready PostgreSQL database connection utility for VendorBridge with connection pooling, error handling, and comprehensive logging.

## 📋 Features

- **Connection Pooling**: Efficient client pooling with configurable limits
- **Type-Safe**: Full TypeScript support with proper typing
- **Error Handling**: Comprehensive error handling and logging with timestamps
- **Auto-Reconnect**: Automatic reconnection attempts on connection failures
- **Health Checks**: Built-in health check functionality to monitor database status
- **Transactions**: Support for database transactions with automatic rollback on errors
- **Query Timeouts**: Configurable per-query timeouts to prevent hanging requests
- **Pool Statistics**: Monitor connection pool usage and performance
- **Environment Variables**: Easy configuration through `.env.local`
- **Graceful Shutdown**: Proper cleanup and connection closure

## 📁 Files Created

```
src/lib/
├── db.ts                 # Main database utility (production-ready)
├── db.middleware.ts      # Next.js middleware integration
└── db.example.ts         # Comprehensive usage examples

.env.local.example        # Environment variable template
DB_CONFIG.md              # Configuration guide with database setup
```

## 🚀 Quick Start

### 1. Setup Environment Variables

Copy `.env.local.example` to `.env.local` and update with your database credentials:

```bash
cp .env.local.example .env.local
```

Update `.env.local`:

```env
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=kanak45
DB_NAME=Vendor Bridge
```

### 2. Initialize Database in Your Application

#### Option A: In API Routes

```typescript
// src/app/api/example/route.ts
import { initializeDatabase, getMany } from '@/lib/db';

export async function GET(request: Request) {
  try {
    await initializeDatabase();
    const users = await getMany('SELECT * FROM users');
    return Response.json({ success: true, data: users });
  } catch (error) {
    console.error('Error:', error);
    return Response.json({ error: 'Internal server error' }, { status: 500 });
  }
}
```

#### Option B: Using Middleware Wrapper

```typescript
// src/app/api/users/route.ts
import { withDatabaseInitialization } from '@/lib/db.middleware';
import { getMany } from '@/lib/db';

async function handler(request: Request) {
  const users = await getMany('SELECT * FROM users');
  return Response.json({ success: true, data: users });
}

export const GET = withDatabaseInitialization(handler);
```

#### Option C: Global Initialization (Next.js 15+)

```typescript
// src/app/layout.tsx
import { ensureDatabaseInitialized } from '@/lib/db.middleware';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Initialize database on first server component render
  await ensureDatabaseInitialized();

  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

## 📚 API Reference

### Functions

#### `initializeDatabase(): Promise<void>`

Initialize the database connection pool. Safe to call multiple times.

```typescript
import { initializeDatabase } from '@/lib/db';

await initializeDatabase();
```

#### `query<T>(sql: string, params?: any[], options?: QueryOptions): Promise<QueryResult<T>>`

Execute any SQL query and get the full result object.

```typescript
const result = await query('SELECT * FROM users WHERE id = $1', [1]);
console.log(result.rows);
console.log(result.rowCount);
```

#### `getOne<T>(sql: string, params?: any[], options?: QueryOptions): Promise<T | null>`

Get a single row from the database. Returns `null` if not found.

```typescript
interface User {
  id: number;
  name: string;
  email: string;
}

const user = await getOne<User>(
  'SELECT * FROM users WHERE id = $1',
  [1]
);

if (user) {
  console.log(user.name);
}
```

#### `getMany<T>(sql: string, params?: any[], options?: QueryOptions): Promise<T[]>`

Get multiple rows from the database.

```typescript
const users = await getMany<User>(
  'SELECT * FROM users WHERE active = $1 ORDER BY name',
  [true]
);

users.forEach(user => console.log(user.name));
```

#### `execute(sql: string, params?: any[], options?: QueryOptions): Promise<{ rowCount: number; lastInsertId?: any }>`

Execute INSERT, UPDATE, or DELETE queries.

```typescript
// Insert
const result = await execute(
  'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id',
  ['John', 'john@example.com']
);
console.log('New ID:', result.lastInsertId);

// Update
const updateResult = await execute(
  'UPDATE users SET name = $1 WHERE id = $2',
  ['Jane', 1]
);
console.log('Updated rows:', updateResult.rowCount);

// Delete
const deleteResult = await execute('DELETE FROM users WHERE id = $1', [1]);
console.log('Deleted rows:', deleteResult.rowCount);
```

#### `transaction<T>(callback: (client: PoolClient) => Promise<T>): Promise<T>`

Execute multiple queries within a transaction. Automatically commits on success or rolls back on error.

```typescript
const orderId = await transaction(async (client) => {
  // Create order
  const orderResult = await client.query(
    'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id',
    [userId, 100]
  );
  const id = orderResult.rows[0].id;

  // Create order items
  await client.query(
    'INSERT INTO order_items (order_id, product_id, quantity) VALUES ($1, $2, $3)',
    [id, productId, 5]
  );

  // Update inventory
  await client.query(
    'UPDATE products SET stock = stock - $1 WHERE id = $2',
    [5, productId]
  );

  return id;
});
```

#### `healthCheck(): Promise<HealthCheckResult>`

Check database connection health. Returns status and timestamp.

```typescript
const health = await healthCheck();

if (health.healthy) {
  console.log('✅ Database is healthy');
  console.log('Server time:', health.timestamp);
} else {
  console.error('❌ Database is unhealthy:', health.message);
}
```

#### `closeDatabase(): Promise<void>`

Gracefully close all database connections. Call during application shutdown.

```typescript
await closeDatabase();
```

#### `getPoolStats(): { size: number; available: number; waiting: number } | null`

Get current connection pool statistics.

```typescript
const stats = getPoolStats();
console.log(`Pool: ${stats?.available}/${stats?.size} connections available`);
```

### Middleware Functions

#### `withDatabaseInitialization<T>(handler: T): T`

Wrapper for API route handlers that ensures database is initialized.

```typescript
async function myHandler(request: Request) {
  // Database is automatically initialized
  return Response.json({ ok: true });
}

export const GET = withDatabaseInitialization(myHandler);
```

#### `ensureDatabaseInitialized(): Promise<void>`

Ensure database is initialized. Safe to call multiple times.

```typescript
await ensureDatabaseInitialized();
```

#### `setupDatabaseShutdownHandlers(): void`

Setup automatic cleanup on process termination (SIGTERM, SIGINT, uncaught exceptions).

```typescript
// In your main server file or _app.tsx
if (typeof window === 'undefined') {
  setupDatabaseShutdownHandlers();
}
```

## 🔧 Configuration

### Connection Pool Settings

Default pool configuration (in `src/lib/db.ts`):

```typescript
const pool = new Pool({
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432', 10),
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'kanak45',
  database: process.env.DB_NAME || 'Vendor Bridge',
  max: 20,                      // Max clients in pool
  idleTimeoutMillis: 30000,     // Close idle clients after 30s
  connectionTimeoutMillis: 2000, // Connection timeout
  statement_timeout: 30000,     // Query timeout (30s)
});
```

### Query Options

```typescript
interface QueryOptions {
  timeout?: number; // Custom timeout in milliseconds
}

// Example: 60 second timeout
await getMany('SELECT * FROM large_table', [], { timeout: 60000 });
```

## 📊 Examples

### Select a Single User

```typescript
interface User {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

const user = await getOne<User>(
  'SELECT id, name, email, created_at FROM users WHERE id = $1',
  [userId]
);
```

### Select Multiple Users with Pagination

```typescript
const limit = 10;
const offset = 0;

const users = await getMany<User>(
  'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
  [limit, offset]
);
```

### Insert with Returning

```typescript
const result = await execute(
  'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id, created_at',
  ['John Doe', 'john@example.com']
);

console.log(result.lastInsertId); // New user ID
```

### Update Multiple Records

```typescript
const result = await execute(
  'UPDATE orders SET status = $1 WHERE user_id = $2',
  ['shipped', userId]
);

console.log(`Updated ${result.rowCount} orders`);
```

### Complex Transaction

```typescript
try {
  const orderId = await transaction(async (client) => {
    // Create order
    const { rows: [order] } = await client.query(
      'INSERT INTO orders (user_id, total, status) VALUES ($1, $2, $3) RETURNING id',
      [userId, totalAmount, 'pending']
    );

    // Add order items
    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [order.id, item.productId, item.quantity, item.price]
      );

      // Reduce product stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    return order.id;
  });

  console.log('Order created:', orderId);
} catch (error) {
  console.error('Failed to create order:', error);
  // Transaction automatically rolled back
}
```

## 🛡️ Security Best Practices

1. **Always use parameterized queries** to prevent SQL injection:
   ```typescript
   // ✅ Good
   await getOne('SELECT * FROM users WHERE email = $1', [email]);

   // ❌ Bad - SQL injection risk
   await query(`SELECT * FROM users WHERE email = '${email}'`);
   ```

2. **Use environment variables** for sensitive credentials:
   ```typescript
   // ✅ Good
   user: process.env.DB_USER

   // ❌ Bad
   user: 'postgres'
   ```

3. **Validate input** before passing to queries:
   ```typescript
   if (typeof userId !== 'number' || userId < 1) {
     throw new Error('Invalid user ID');
   }
   await getOne('SELECT * FROM users WHERE id = $1', [userId]);
   ```

4. **Use transactions** for multi-step operations to ensure consistency

5. **Implement rate limiting** to prevent abuse

## 🐛 Troubleshooting

### Connection Refused

```
Error: connect ECONNREFUSED 127.0.0.1:5432
```

**Solutions:**
- Ensure PostgreSQL is running: `pg_isready`
- Verify DB_HOST and DB_PORT are correct
- Check firewall rules

### Authentication Failed

```
Error: password authentication failed
```

**Solutions:**
- Verify DB_USER and DB_PASSWORD in `.env.local`
- Ensure PostgreSQL user exists
- Try connecting manually: `psql -U postgres -h localhost`

### Database Does Not Exist

```
Error: database "Vendor Bridge" does not exist
```

**Solutions:**
- Create the database: `createdb "Vendor Bridge"`
- Verify DB_NAME matches exactly (case-sensitive)

### Pool Exhaustion

```
Error: Client was released but query is ongoing
```

**Solutions:**
- Check for query hangs with `getPoolStats()`
- Increase pool size if needed
- Ensure `client.release()` is called in transactions

## 📈 Performance Tips

1. **Add indexes** for frequently queried columns:
   ```sql
   CREATE INDEX idx_users_email ON users(email);
   CREATE INDEX idx_orders_user_id ON orders(user_id);
   ```

2. **Monitor slow queries**:
   ```sql
   SET log_min_duration_statement = 1000; -- Log queries > 1s
   ```

3. **Use prepared statements** (parameterized queries) for repeated operations

4. **Monitor pool statistics** regularly:
   ```typescript
   setInterval(() => {
     const stats = getPoolStats();
     console.log('Pool stats:', stats);
   }, 60000);
   ```

5. **Run health checks periodically**:
   ```typescript
   setInterval(async () => {
     const health = await healthCheck();
     if (!health.healthy) {
       // Alert monitoring system
     }
   }, 60000);
   ```

## 🚀 Production Deployment

For production deployments, also see `DB_CONFIG.md` for:
- SSL/TLS configuration
- Connection pooler setup (PgBouncer)
- Read replicas
- Backup strategies
- Monitoring and alerting
- Performance tuning

## 📝 License

Part of VendorBridge project.
