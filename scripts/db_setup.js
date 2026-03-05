const mysql = require("mysql2/promise");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

async function setupDatabase() {
    const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
    });

    try {
        console.log("🛠️  Creating database...");
        await connection.query(`CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`);
        await connection.query(`USE ${process.env.DB_NAME}`);

        console.log("📜 Reading schema.sql...");
        const schemaSql = fs.readFileSync(path.join(__dirname, "../schema.sql"), "utf8");

        // Split by semicolon but ignore ones inside strings or comments if possible
        // Simple split for now since standard schema files usually follow this
        const statements = schemaSql
            .split(";")
            .map(s => s.trim())
            .filter(s => s.length > 0);

        console.log(`🚀 Executing ${statements.length} SQL statements...`);
        for (const statement of statements) {
            await connection.query(statement);
        }

        console.log("✅ Database and tables created successfully!");
    } catch (err) {
        if (err.code === 'ER_ACCESS_DENIED_ERROR') {
            console.error("\n❌ ACCESS DENIED: Please check your DB_PASSWORD in the .env file.");
        } else {
            console.error("❌ Setup failed:", err.message);
        }
        process.exit(1);
    } finally {
        await connection.end();
    }
}

setupDatabase();
