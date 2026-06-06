# PostgreSQL Database Utility Integration Guide

## ✅ What Was Created

A complete, production-ready PostgreSQL database connection utility for VendorBridge with the following components:

### Core Files

1. **`src/lib/db.ts`** (9.3 KB)
   - Main database utility with connection pooling
   - All required functions: `query()`, `getOne()`, `getMany()`, `execute()`
   - Transaction support with automatic rollback
   - Health checks and connection monitoring
   - Auto-reconnect with exponential backoff
   - Comprehensive error handling and logging
   - Full TypeScript typing

2. **`src/lib/db.middleware.ts`** (3.4 KB)
   - Next.js middleware integration
   - `withDatabaseInitialization()` wrapper for API routes
   - Graceful shutdown handlers
   - Database status management
   - Global initialization utilities

3. **`src/lib/db.example.ts`** (8.3 KB)
   - Comprehensive usage examples
   - 10+ real-world scenarios
   - Best practices for different operations
   - Error handling patterns

### Documentation Files

4. **`DB_UTILITY_README.md`** (13.1 KB)
   - Complete API reference
   - Feature overview
   - Quick start guide
   - Usage examples
   - Security best practices
   - Performance tips
   - Troubleshooting guide

5. **`DB_CONFIG.md`** (5.9 KB)
   - Environment variable configuration
   - Connection pool settings
   - Production recommendations
   - Database setup scripts
   - Health monitoring patterns

6. **`.env.local.example`** (201 bytes)
   - Template for environment variables
   - Default values

## 🎯 Key Features

✅ **Connection Pooling**
- Max 20 concurrent connections
- Automatic idle connection cleanup
- 2-second connection timeout
- 30-second query timeout

✅ **TypeScript Support**
- Full type safety with generic types
- Proper error typing
- Interface definitions

✅ **Error Handling**
- Timestamped console logging
- Automatic reconnection attempts
- Query timeout protection
- Transaction rollback on errors

✅ **Performance**
- Efficient connection reuse
- Pool statistics monitoring
- Query execution control

✅ **Security**
- Parameterized queries (SQL injection prevention)
- Environment variable configuration
- Sensitive credential protection

✅ **Reliability**
- Graceful shutdown handling
- Health check function
- Connection monitoring

## 🚀 Quick Integration Steps

### Step 1: Setup Environment Variables

```bash
# Copy the template
cp .env.local.example .env.local

# Update .env.local with your database credentials:
# DB_HOST=localhost
# DB_PORT=5432
# DB_USER=postgres
# DB_PASSWORD=kanak45
# DB_NAME=Vendor Bridge
```

### Step 2: Use in API Routes

```typescript
// src/app/api/users/route.ts
import { withDatabaseInitialization } from '@/lib/db.middleware';
import { getMany } from '@/lib/db';

async function handler(request: Request) {
  const users = await getMany('SELECT * FROM users LIMIT 10');
  return Response.json({ success: true, data: users });
}

export const GET = withDatabaseInitialization(handler);
```

### Step 3: Setup Global Initialization (Recommended)

```typescript
// src/app/layout.tsx
import { ensureDatabaseInitialized } from '@/lib/db.middleware';

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await ensureDatabaseInitialized();
  
  return (
    <html>
      <body>{children}</body>
    </html>
  );
}
```

### Step 4: Create Your Database Tables

Use the SQL examples in `DB_CONFIG.md` to create your tables:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

## 📖 API Quick Reference

### Selecting Data

```typescript
// Get one row
const user = await getOne('SELECT * FROM users WHERE id = $1', [1]);

// Get multiple rows
const users = await getMany('SELECT * FROM users ORDER BY name');

// Get with filters
const activeUsers = await getMany(
  'SELECT * FROM users WHERE active = $1',
  [true]
);
```

### Modifying Data

```typescript
// Insert
const result = await execute(
  'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id',
  ['John', 'john@example.com']
);
console.log(result.lastInsertId); // New ID

// Update
const updateResult = await execute(
  'UPDATE users SET name = $1 WHERE id = $2',
  ['Jane', 1]
);
console.log(updateResult.rowCount); // Number of affected rows

// Delete
await execute('DELETE FROM users WHERE id = $1', [1]);
```

### Transactions

```typescript
const orderId = await transaction(async (client) => {
  // All queries within this function are in one transaction
  const result = await client.query(
    'INSERT INTO orders (user_id, total) VALUES ($1, $2) RETURNING id',
    [userId, 99.99]
  );
  return result.rows[0].id;
  // Automatically commits on success, rolls back on error
});
```

### Monitoring

```typescript
// Health check
const health = await healthCheck();
if (health.healthy) {
  console.log('✅ Database is healthy');
}

// Pool statistics
const stats = getPoolStats();
console.log(`${stats.available}/${stats.size} connections available`);
```

## 🔒 Security Reminders

### ✅ DO: Use Parameterized Queries

```typescript
// Good - SQL injection safe
await getOne('SELECT * FROM users WHERE id = $1', [userId]);
```

### ❌ DON'T: Concatenate Query Strings

```typescript
// Bad - SQL injection risk
await query(`SELECT * FROM users WHERE id = ${userId}`);
```

### ✅ DO: Validate Input

```typescript
if (typeof userId !== 'number' || userId < 1) {
  throw new Error('Invalid user ID');
}
await getOne('SELECT * FROM users WHERE id = $1', [userId]);
```

## 📊 Configuration Summary

| Setting | Default | Purpose |
|---------|---------|---------|
| `DB_HOST` | `localhost` | Database server hostname |
| `DB_PORT` | `5432` | PostgreSQL port |
| `DB_USER` | `postgres` | Database user |
| `DB_PASSWORD` | `kanak45` | Database password |
| `DB_NAME` | `Vendor Bridge` | Database name |
| Pool Size | 20 | Max concurrent connections |
| Idle Timeout | 30s | Close idle connections |
| Connection Timeout | 2s | Max time to establish connection |
| Statement Timeout | 30s | Max query execution time |

## 📝 Example Usage Patterns

### Pattern 1: Simple CRUD Operations

```typescript
// Create
const userId = await execute(
  'INSERT INTO users (name, email) VALUES ($1, $2) RETURNING id',
  [name, email]
).then(r => r.lastInsertId);

// Read
const user = await getOne('SELECT * FROM users WHERE id = $1', [userId]);

// Update
await execute(
  'UPDATE users SET name = $1 WHERE id = $2',
  [newName, userId]
);

// Delete
await execute('DELETE FROM users WHERE id = $1', [userId]);
```

### Pattern 2: Filtered Lists with Pagination

```typescript
async function getUsers(page: number = 1, limit: number = 10) {
  const offset = (page - 1) * limit;
  return await getMany(
    'SELECT * FROM users ORDER BY created_at DESC LIMIT $1 OFFSET $2',
    [limit, offset]
  );
}
```

### Pattern 3: Complex Transaction

```typescript
async function createOrderWithItems(userId: number, items: any[]) {
  return await transaction(async (client) => {
    // Create order
    const orderRes = await client.query(
      'INSERT INTO orders (user_id, status) VALUES ($1, $2) RETURNING id',
      [userId, 'pending']
    );
    const orderId = orderRes.rows[0].id;

    // Add items and update inventory
    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, qty) VALUES ($1, $2, $3)',
        [orderId, item.productId, item.quantity]
      );
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.productId]
      );
    }

    return orderId;
  });
}
```

## 🆘 Troubleshooting

### Issue: "connect ECONNREFUSED"

**Cause:** PostgreSQL is not running or wrong host/port

**Fix:**
1. Start PostgreSQL: `pg_isready`
2. Check `DB_HOST` and `DB_PORT` in `.env.local`
3. Verify PostgreSQL is listening: `psql -U postgres`

### Issue: "password authentication failed"

**Cause:** Wrong credentials

**Fix:**
1. Verify `DB_USER` and `DB_PASSWORD` in `.env.local`
2. Test manually: `psql -U postgres -h localhost`
3. Reset password if needed in PostgreSQL

### Issue: "database does not exist"

**Cause:** Database not created

**Fix:**
1. Create database: `createdb "Vendor Bridge"`
2. Verify `DB_NAME` matches exactly in `.env.local`

### Issue: "pool exhaustion" or "client already released"

**Cause:** Connection leaks

**Fix:**
1. Check `getPoolStats()` to monitor connections
2. Ensure all queries complete properly
3. Increase pool size if needed (in `src/lib/db.ts`)

## 🎓 Next Steps

1. **Create your database tables** - Use the examples in `DB_CONFIG.md`
2. **Implement your API routes** - Start with the patterns above
3. **Add error handling** - Wrap database calls in try-catch
4. **Monitor in production** - Use health checks and pool stats
5. **Optimize queries** - Add indexes to frequently queried columns

## 📚 Additional Resources

- **DB_UTILITY_README.md** - Complete API documentation
- **DB_CONFIG.md** - Configuration and setup guide
- **src/lib/db.example.ts** - Real-world code examples
- **PostgreSQL Docs** - https://www.postgresql.org/docs/

## 🎉 Summary

Your VendorBridge project now has a production-ready PostgreSQL database utility with:

✅ Connection pooling for performance
✅ Type-safe TypeScript implementation
✅ Comprehensive error handling and logging
✅ Auto-reconnect on failures
✅ Health monitoring
✅ Transaction support
✅ Query timeout protection
✅ Graceful shutdown handling
✅ Full documentation and examples
✅ Security best practices

You're ready to build scalable database operations! 🚀
