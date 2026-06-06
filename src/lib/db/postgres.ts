import { Pool, QueryResult } from 'pg';

// Create connection pool for PostgreSQL
const pool = new Pool({
  user: process.env.DB_USER || 'postgres',
  password: process.env.DB_PASSWORD || 'kanak45',
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT || '5432'),
  database: process.env.DB_NAME || 'Vendor Bridge',
});

// Test connection
pool.on('error', (err) => {
  console.error('Unexpected error on idle client', err);
});

// Export pool for use in API routes
export default pool;

// Helper function to execute queries
export async function executeQuery(query: string, values?: any[]): Promise<QueryResult> {
  const client = await pool.connect();
  try {
    const result = await client.query(query, values);
    return result;
  } finally {
    client.release();
  }
}

// Test the connection
export async function testConnection(): Promise<boolean> {
  try {
    const result = await pool.query('SELECT NOW()');
    console.log('✅ PostgreSQL Connected:', result.rows[0]);
    return true;
  } catch (error) {
    console.error('❌ PostgreSQL Connection Error:', error);
    return false;
  }
}
