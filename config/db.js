// ============================================================
// Database Connection (MySQL)
// ============================================================
// Creates a reusable connection pool so we don't open/close
// connections for every single query.
// ============================================================

const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10, // max 10 simultaneous connections
});

module.exports = pool;
