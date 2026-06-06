# PostgreSQL Database Configuration

## Environment Variables

Create a `.env.local` file in the root directory with the following configuration:

```env
# Database Configuration
DB_HOST=localhost
DB_PORT=5432
DB_USER=postgres
DB_PASSWORD=kanak45
DB_NAME=Vendor Bridge
```

## Configuration Details

- **DB_HOST**: PostgreSQL server hostname (default: `localhost`)
- **DB_PORT**: PostgreSQL server port (default: `5432`)
- **DB_USER**: PostgreSQL username (default: `postgres`)
- **DB_PASSWORD**: PostgreSQL password (default: `kanak45`)
- **DB_NAME**: Database name (default: `Vendor Bridge`)

## Connection Pool Settings

The database utility is configured with the following pool settings:

- **Max Connections**: 20 clients
- **Idle Timeout**: 30 seconds (idle clients are closed)
- **Connection Timeout**: 2 seconds
- **Statement Timeout**: 30 seconds

These can be adjusted in `src/lib/db.ts` if needed for your use case.

## Production Recommendations

For production deployments:

1. **Use environment variables** from your deployment platform (AWS RDS, DigitalOcean, etc.)
2. **Enable SSL**: Update the pool configuration to require SSL:
   ```typescript
   ssl: {
     rejectUnauthorized: false // Set to true in production
   }
   ```
3. **Use a connection pooler**: Consider using PgBouncer or similar for better resource management
4. **Monitor pool stats**: Use `getPoolStats()` to monitor connection usage
5. **Implement health checks**: Call `healthCheck()` periodically to ensure database connectivity
6. **Set appropriate timeouts**: Adjust statement and connection timeouts based on your query patterns
7. **Use read replicas**: For read-heavy workloads, configure separate read replicas
8. **Backup strategy**: Implement automated backups of your PostgreSQL database
9. **Logging**: Monitor the logs for connection errors and performance issues

## Database Setup

If using PostgreSQL locally, create the database:

```sql
CREATE DATABASE "Vendor Bridge";
```

For the example tables in the documentation, you might create:

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id),
  total DECIMAL(10, 2) NOT NULL,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE order_items (
  id SERIAL PRIMARY KEY,
  order_id INTEGER NOT NULL REFERENCES orders(id),
  product_id INTEGER NOT NULL,
  quantity INTEGER NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  stock INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_orders_user_id ON orders(user_id);
CREATE INDEX idx_order_items_order_id ON order_items(order_id);
```

## Usage Example

In your Next.js API routes or server components:

```typescript
import { initializeDatabase, getMany, execute } from '@/lib/db';

export async function GET(request: Request) {
  try {
    // Initialize on first request (can also do this in a middleware)
    await initializeDatabase();

    // Get data
    const users = await getMany('SELECT * FROM users LIMIT 10');

    return Response.json({ success: true, data: users });
  } catch (error) {
    console.error('API error:', error);
    return Response.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

## Error Handling

The database utility includes comprehensive error handling:

1. **Connection errors**: Automatically logged with timestamps
2. **Query timeouts**: Configurable per query
3. **Pool errors**: Automatically trigger reconnection attempts
4. **Transaction rollback**: Automatic rollback on transaction errors

Monitor the console logs for `[DB]` prefixed messages to track database issues.

## Health Monitoring

Use the health check function in your monitoring setup:

```typescript
import { healthCheck } from '@/lib/db';

setInterval(async () => {
  const health = await healthCheck();
  if (!health.healthy) {
    console.warn('Database is unhealthy:', health.message);
    // Send alert to monitoring system
  }
}, 60000); // Check every minute
```

## Performance Tips

1. **Use prepared statements**: Always use parameterized queries (`$1`, `$2`, etc.) to prevent SQL injection
2. **Index frequently queried columns**: Create indexes for WHERE clauses, JOINs, and ORDER BY
3. **Use transactions**: Group related operations for consistency and performance
4. **Monitor pool stats**: Check available connections to avoid bottlenecks
5. **Batch operations carefully**: Large batch operations should be within transactions
6. **Use EXPLAIN ANALYZE**: Analyze slow queries to optimize them

## Troubleshooting

### Connection Refused
- Ensure PostgreSQL is running
- Verify DB_HOST and DB_PORT are correct
- Check firewall rules

### Authentication Failed
- Verify DB_USER and DB_PASSWORD
- Check PostgreSQL user exists and has correct permissions
- Ensure database exists (DB_NAME)

### Pool Exhaustion
- Check getPoolStats() to monitor connection usage
- Increase pool size if needed
- Ensure connections are properly released (use `client.release()`)

### Slow Queries
- Use EXPLAIN ANALYZE to identify bottlenecks
- Add appropriate indexes
- Consider query optimization
- Check database load and server resources
