import mysql from 'mysql2/promise';

// MySQL Connection Pool Configuration
const poolConfig = {
  host: process.env.MYSQL_HOST || 'localhost',
  port: parseInt(process.env.MYSQL_PORT || '3306'),
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'wholesale_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  enableKeepAlive: true,
  keepAliveInitialDelay: 0,
};

// Create connection pool
let pool: mysql.Pool | null = null;

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool(poolConfig);
  }
  return pool;
}

// Helper function to execute queries
export async function query<T = any>(
  sql: string,
  params?: any[]
): Promise<T[]> {
  console.log('🔍 Executing query:', sql.substring(0, 100) + '...');

  // Create a new connection for each query instead of using pool
  const connection = await mysql.createConnection({
    host: process.env.MYSQL_HOST || 'localhost',
    port: parseInt(process.env.MYSQL_PORT || '3306'),
    user: process.env.MYSQL_USER || 'root',
    password: process.env.MYSQL_PASSWORD || '',
    database: process.env.MYSQL_DATABASE || 'wholesale_db',
  });

  try {
    console.log('✅ Created database connection');
    const [rows] = await connection.execute(sql, params);
    console.log('✅ Query executed successfully, rows:', Array.isArray(rows) ? rows.length : 'N/A');
    return rows as T[];
  } catch (error) {
    console.error('❌ Database query error:', error);
    throw error;
  } finally {
    await connection.end();
    console.log('🔄 Database connection closed');
  }
}

// Helper function for single row queries
export async function queryOne<T = any>(
  sql: string,
  params?: any[]
): Promise<T | null> {
  const rows = await query<T>(sql, params);
  return rows.length > 0 ? rows[0] : null;
}

// Helper function for inserts
export async function insert(
  table: string,
  data: Record<string, any>
): Promise<number> {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const placeholders = keys.map(() => '?').join(', ');
  const sql = `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${placeholders})`;
  
  const connection = await getPool().getConnection();
  try {
    const [result] = await connection.execute(sql, values);
    return (result as any).insertId;
  } finally {
    connection.release();
  }
}

// Helper function for updates
export async function update(
  table: string,
  data: Record<string, any>,
  where: string,
  whereParams: any[]
): Promise<number> {
  const keys = Object.keys(data);
  const values = Object.values(data);
  const setClause = keys.map(key => `${key} = ?`).join(', ');
  const sql = `UPDATE ${table} SET ${setClause} WHERE ${where}`;
  
  const connection = await getPool().getConnection();
  try {
    const [result] = await connection.execute(sql, [...values, ...whereParams]);
    return (result as any).affectedRows;
  } finally {
    connection.release();
  }
}

// Helper function for deletes
export async function deleteFrom(
  table: string,
  where: string,
  whereParams: any[]
): Promise<number> {
  const sql = `DELETE FROM ${table} WHERE ${where}`;
  
  const connection = await getPool().getConnection();
  try {
    const [result] = await connection.execute(sql, whereParams);
    return (result as any).affectedRows;
  } finally {
    connection.release();
  }
}

// Transaction helper
export async function transaction<T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await getPool().getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// Test database connection
export async function testConnection(): Promise<boolean> {
  try {
    const connection = await getPool().getConnection();
    await connection.ping();
    connection.release();
    console.log('✅ MySQL database connected successfully');
    return true;
  } catch (error) {
    console.error('❌ MySQL connection failed:', error);
    return false;
  }
}

// Close all connections (for graceful shutdown)
export async function closePool(): Promise<void> {
  if (pool) {
    await pool.end();
    pool = null;
  }
}
