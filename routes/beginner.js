// ============================================================
// 🚀 Beginner Routes — Simplified API
// ============================================================

const express = require("express");
const pool = require("../config/db");
const bcrypt = require("bcryptjs");

const router = express.Router();

// --- GET /test ---
router.get("/test", (req, res) => {
    res.json({ message: "Server is working! 🚀", timestamp: new Date() });
});

// --- GET /users ---
router.get("/users", async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT id, name, gender, location_city, bio FROM users LIMIT 50");
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch users" });
    }
});

// --- GET /matches/:userId ---
router.get("/matches/:userId", async (req, res) => {
    const userId = req.params.userId;
    try {
        const [matches] = await pool.query(
            `SELECT u.id, u.name, m.matched_at 
             FROM matches m 
             JOIN users u ON (u.id = m.user1_id AND m.user2_id = ?) OR (u.id = m.user2_id AND m.user1_id = ?)`,
            [userId, userId]
        );
        res.json({ count: matches.length, matches });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch matches" });
    }
});

// --- GET /messages/:matchId ---
router.get("/messages/:matchId", async (req, res) => {
    const matchId = req.params.matchId;
    try {
        const [matchRows] = await pool.query("SELECT user1_id, user2_id FROM matches WHERE id = ?", [matchId]);
        if (matchRows.length === 0) return res.status(404).json({ error: "Match not found" });

        const { user1_id, user2_id } = matchRows[0];
        const [messages] = await pool.query(
            `SELECT sender_id, receiver_id, message, sent_at 
             FROM messages 
             WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
             ORDER BY sent_at ASC`,
            [user1_id, user2_id, user2_id, user1_id]
        );
        res.json({ count: messages.length, messages });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch messages" });
    }
});

// --- GET /date-suggestions/:matchId ---
router.get("/date-suggestions/:matchId", async (req, res) => {
    const matchId = req.params.matchId;
    try {
        const [suggestions] = await pool.query(
            "SELECT id, place_name, place_type, rating, address, reason FROM date_suggestions WHERE match_id = ? LIMIT 3",
            [matchId]
        );
        res.json({ matchId, suggestions });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch date suggestions" });
    }
});

// --- POST /signup ---
router.post("/signup", async (req, res) => {
    const { name, email, password, gender } = req.body;
    try {
        if (!name || !email || !password || !gender) {
            return res.status(400).json({ error: "Missing required fields" });
        }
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

// --- POST /login ---
router.post("/login", async (req, res) => {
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

module.exports = router;
