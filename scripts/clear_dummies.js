const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

async function clear() {
    try {
        console.log("🧹 Clearing dummy users...");
        await pool.query("DELETE FROM users WHERE is_dummy = 1");
        console.log("✅ Cleared!");
        process.exit(0);
    } catch (err) {
        console.error("❌ Failed:", err);
        process.exit(1);
    }
}

clear();
