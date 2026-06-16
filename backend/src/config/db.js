const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host:            process.env.DB_HOST     || '127.0.0.1',
  user:            process.env.DB_USER     || 'root',
  password:        process.env.DB_PASSWORD || '',
  database:        process.env.DB_NAME     || 'ecommerce_db',
  port:            process.env.DB_PORT     || 3306,
  waitForConnections: true,
  connectionLimit:    10,
  queueLimit:         0,
  timezone:           'Z',
});

pool.getConnection()
  .then(conn => { console.log('✅  Database connected.'); conn.release(); })
  .catch(err => { console.error('❌  DB error:', err.message); process.exit(1); });

module.exports = pool;
