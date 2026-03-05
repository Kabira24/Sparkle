// ============================================================
// 🚀 Beginner Friendly Express Backend
// ============================================================

const express = require("express");
const mysql = require("mysql2/promise");
const bcrypt = require("bcryptjs");
const cors = require("cors");
require("dotenv").config();

const app = express();
app.use(cors());
app.use(express.json());

// --- Database Connection ---
const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
});

// --- 1. GET /test ---
app.get("/test", (req, res) => {
    res.json({ message: "Server is working! 🚀", timestamp: new Date() });
});

// --- 2. GET /users ---
app.get("/users", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT id, name, gender, location_city, bio FROM users LIMIT 50");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// --- 3. GET /matches/:userId ---
app.get("/matches/:userId", async (req, res) => {
    const userId = req.params.userId;
    try {
        const [matches] = await pool.query(
            `SELECT u.id, u.name, m.matched_at 
             FROM matches m 
             JOIN users u ON (u.id = m.user1_id AND m.user2_id = ?) OR (u.id = m.user2_id AND m.user1_id = ?)`,
            [userId, userId]
        );
        res.json(matches);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch matches" });
    }
});

// --- 4. GET /messages/:matchId ---
app.get("/messages/:matchId", async (req, res) => {
    const matchId = req.params.matchId;
    try {
        // Find the users in this match first
        const [matchRows] = await pool.query("SELECT user1_id, user2_id FROM matches WHERE id = ?", [matchId]);
        if (matchRows.length === 0) return res.status(404).json({ error: "Match not found" });

        const { user1_id, user2_id } = matchRows[0];
        const [messages] = await pool.query(
            `SELECT sender_id, message, sent_at 
             FROM messages 
             WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
             ORDER BY sent_at ASC`,
            [user1_id, user2_id, user2_id, user1_id]
        );
        res.json(messages);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

// --- 5. POST /signup ---
app.post("/signup", async (req, res) => {
    const { name, email, password, gender } = req.body;
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        const [result] = await pool.query(
            "INSERT INTO users (name, email, password, gender, gender_preference) VALUES (?, ?, ?, ?, 'any')",
            [name, email, hashedPassword, gender]
        );
        res.status(201).json({ message: "User created!", userId: result.insertId });
    } catch (err) {
        res.status(500).json({ error: "Signup failed. Email might already exist." });
    }
});

// --- 6. POST /login ---
app.post("/login", async (req, res) => {
    const { email, password } = req.body;
    try {
        const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
        if (users.length === 0) return res.status(401).json({ error: "Invalid credentials" });

        const user = users[0];
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(401).json({ error: "Invalid credentials" });

        res.json({ message: "Login successful!", user: { id: user.id, name: user.name } });
    } catch (err) {
        res.status(500).json({ error: "Login failed" });
    }
});

const PORT = 4000;
app.listen(PORT, () => {
    console.log(`\n✅ Beginner Backend running on http://localhost:${PORT}`);
    console.log("Ready to receive requests!\n");
});
