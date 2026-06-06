/**
 * Database Utility Usage Examples
 * 
 * This file demonstrates how to use the production-ready PostgreSQL
 * database connection utility for VendorBridge.
 */

import {
  db,
  initializeDatabase,
  query,
  getOne,
  getMany,
  execute,
  transaction,
  healthCheck,
  closeDatabase,
  getPoolStats,
} from './db';

// ============================================================================
// 1. INITIALIZATION
// ============================================================================

async function initDB(): Promise<void> {
  try {
    await initializeDatabase();
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Failed to initialize database:', error);
  }
}

// ============================================================================
// 2. HEALTH CHECK
// ============================================================================

async function checkDatabaseHealth(): Promise<void> {
  const health = await healthCheck();
  console.log('Database Health:', health);
  // Output: { healthy: true, message: '...', timestamp: '...' }
}

// ============================================================================
// 3. SELECT QUERIES
// ============================================================================

interface User {
  id: number;
  name: string;
  email: string;
  created_at: Date;
}

// Get a single row
async function getUserById(userId: number): Promise<User | null> {
  const user = await getOne<User>(
    'SELECT id, name, email, created_at FROM users WHERE id = $1',
    [userId]
  );
  return user;
}

// Get multiple rows
async function getAllUsers(): Promise<User[]> {
  const users = await getMany<User>(
    'SELECT id, name, email, created_at FROM users ORDER BY created_at DESC'
  );
  return users;
}

// Get with filters
async function getUsersByDomain(domain: string): Promise<User[]> {
  const users = await getMany<User>(
    'SELECT id, name, email, created_at FROM users WHERE email LIKE $1 ORDER BY name',
    [`%@${domain}`]
  );
  return users;
}

// Query with timeout
async function getLargeDataset(): Promise<User[]> {
  const users = await getMany<User>(
    'SELECT * FROM users LIMIT 10000',
    [],
    { timeout: 60000 } // 60 second timeout
  );
  return users;
}

// ============================================================================
// 4. INSERT/UPDATE/DELETE OPERATIONS
// ============================================================================

// Insert a single user
async function createUser(name: string, email: string): Promise<number> {
  const result = await execute(
    'INSERT INTO users (name, email, created_at) VALUES ($1, $2, NOW()) RETURNING id',
    [name, email]
  );
  return result.lastInsertId;
}

// Update a user
async function updateUser(userId: number, name: string, email: string): Promise<number> {
  const result = await execute(
    'UPDATE users SET name = $1, email = $2, updated_at = NOW() WHERE id = $3',
    [name, email, userId]
  );
  return result.rowCount;
}

// Delete a user
async function deleteUser(userId: number): Promise<number> {
  const result = await execute(
    'DELETE FROM users WHERE id = $1',
    [userId]
  );
  return result.rowCount;
}

// ============================================================================
// 5. BATCH OPERATIONS
// ============================================================================

async function batchInsertUsers(users: Array<{ name: string; email: string }>): Promise<void> {
  for (const user of users) {
    await execute(
      'INSERT INTO users (name, email, created_at) VALUES ($1, $2, NOW())',
      [user.name, user.email]
    );
  }
}

// ============================================================================
// 6. TRANSACTIONS
// ============================================================================

interface Order {
  id: number;
  user_id: number;
  total: number;
  status: string;
}

async function createOrderWithItems(
  userId: number,
  items: Array<{ product_id: number; quantity: number; price: number }>
): Promise<number> {
  return await transaction(async (client) => {
    // Create order
    const orderResult = await client.query(
      'INSERT INTO orders (user_id, total, status, created_at) VALUES ($1, $2, $3, NOW()) RETURNING id',
      [userId, items.reduce((sum, i) => sum + i.price * i.quantity, 0), 'pending']
    );
    const orderId = orderResult.rows[0].id;

    // Insert order items
    for (const item of items) {
      await client.query(
        'INSERT INTO order_items (order_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [orderId, item.product_id, item.quantity, item.price]
      );
    }

    // Update inventory
    for (const item of items) {
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [item.quantity, item.product_id]
      );
    }

    return orderId;
  });
}

// ============================================================================
// 7. POOL STATISTICS
// ============================================================================

async function getConnectionPoolInfo(): Promise<void> {
  const stats = getPoolStats();
  console.log('Pool Statistics:', stats);
  // Output: { size: 20, available: 15, waiting: 0 }
}

// ============================================================================
// 8. ERROR HANDLING
// ============================================================================

async function safeQuery(userId: number): Promise<User | null> {
  try {
    const user = await getOne<User>(
      'SELECT * FROM users WHERE id = $1',
      [userId]
    );
    return user;
  } catch (error) {
    if (error instanceof Error) {
      if (error.message.includes('timeout')) {
        console.error('Query took too long to execute');
      } else if (error.message.includes('Connection refused')) {
        console.error('Database connection failed');
      } else {
        console.error('Database error:', error.message);
      }
    }
    // Return null or throw depending on your error handling strategy
    return null;
  }
}

// ============================================================================
// 9. CLEANUP
// ============================================================================

async function cleanupDatabase(): Promise<void> {
  try {
    await closeDatabase();
    console.log('Database connection pool closed');
  } catch (error) {
    console.error('Error closing database:', error);
  }
}

// ============================================================================
// 10. COMPLETE EXAMPLE
// ============================================================================

async function completeExample(): Promise<void> {
  try {
    // Initialize database
    await initDB();

    // Check health
    await checkDatabaseHealth();

    // Create a user
    const userId = await createUser('John Doe', 'john@example.com');
    console.log('Created user with ID:', userId);

    // Get user
    const user = await getUserById(userId);
    console.log('Retrieved user:', user);

    // Get all users
    const allUsers = await getAllUsers();
    console.log('All users:', allUsers.length);

    // Create an order with items (transaction)
    const orderId = await createOrderWithItems(userId, [
      { product_id: 1, quantity: 2, price: 19.99 },
      { product_id: 2, quantity: 1, price: 49.99 },
    ]);
    console.log('Created order with ID:', orderId);

    // Check pool stats
    await getConnectionPoolInfo();

    // Cleanup
    await cleanupDatabase();
  } catch (error) {
    console.error('Example failed:', error);
  }
}

// Export examples for testing
export {
  initDB,
  checkDatabaseHealth,
  getUserById,
  getAllUsers,
  getUsersByDomain,
  getLargeDataset,
  createUser,
  updateUser,
  deleteUser,
  batchInsertUsers,
  createOrderWithItems,
  getConnectionPoolInfo,
  safeQuery,
  cleanupDatabase,
  completeExample,
};
