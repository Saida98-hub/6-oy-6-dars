const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST || 'localhost',
  port: parseInt(process.env.DB_PORT) || 5432,
});

pool.connect()
  .then(() => console.log('Connected to DB'))
  .catch(err => console.error('Connection error:', err.message));

module.exports = pool;
