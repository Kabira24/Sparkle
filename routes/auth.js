// ============================================================
// Auth Routes — Signup & Login
// ============================================================

const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

const router = express.Router();

// --------------------------------------------------
// POST /api/auth/signup
// --------------------------------------------------
// Creates a new user account.
// Body: { name, email, password, gender, gender_preference,
//         location_city, latitude, longitude,
//         favorite_food, ideal_first_date, favorite_activity }
// --------------------------------------------------
router.post("/signup", async (req, res) => {
    try {
        const {
            name,
            email,
            password,
            gender,
            gender_preference,
            location_city,
            latitude,
            longitude,
            favorite_food,
            ideal_first_date,
            favorite_activity,
        } = req.body;

        // --- Validation ---
        if (!name || !email || !password || !gender || !gender_preference) {
            return res.status(400).json({
                error: "name, email, password, gender, and gender_preference are required.",
            });
        }

        // --- Check if email already exists ---
        const [existing] = await pool.query("SELECT id FROM users WHERE email = ?", [email]);

        if (existing.length > 0) {
            return res.status(409).json({ error: "Email already registered." });
        }

        // --- Hash the password ---
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // --- Assign a unique profile image based on gender ---
        const randomId = Math.floor(Math.random() * 99) + 1;
        const portraitUrl = gender === 'male'
            ? `https://randomuser.me/api/portraits/men/${randomId}.jpg`
            : `https://randomuser.me/api/portraits/women/${randomId}.jpg`;

        // --- Insert user into database ---
        const [result] = await pool.query(
            `INSERT INTO users
        (name, email, password, gender, gender_preference,
         location_city, latitude, longitude,
         favorite_food, ideal_first_date, favorite_activity, profile_image)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
                name,
                email,
                hashedPassword,
                gender,
                gender_preference,
                location_city || null,
                latitude || null,
                longitude || null,
                favorite_food || null,
                ideal_first_date || null,
                favorite_activity || null,
                portraitUrl
            ]
        );

        // --- Generate JWT token ---
        const token = jwt.sign(
            { id: result.insertId, email },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // --- Demo Mode: Auto-match with compatible dummy users ---
        let demoMatchData = null;
        if (process.env.DEMO_MODE === "true") {
            try {
                const newUserId = result.insertId;
                const matchRoutes = require("./matches");

                // Find 5 compatible dummy users
                const [compatible] = await pool.query(
                    `SELECT id, name, favorite_food, location_city, favorite_activity, gender FROM users 
                     WHERE id != ? 
                       AND is_dummy = 1
                       AND (gender = ? OR ? = 'any') 
                       AND (gender_preference = ? OR gender_preference = 'any')
                     ORDER BY RAND() LIMIT 5`,
                    [newUserId, gender_preference, gender_preference, gender]
                );

                for (const partner of compatible) {
                    await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [newUserId, partner.id]);
                    await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [partner.id, newUserId]);

                    const u1 = Math.min(newUserId, partner.id);
                    const u2 = Math.max(newUserId, partner.id);
                    const [mResult] = await pool.query("INSERT IGNORE INTO matches (user1_id, user2_id) VALUES (?, ?)", [u1, u2]);
                    const mId = mResult.insertId;

                    await matchRoutes.generateSampleChat(newUserId, partner.id, name, partner.name, partner.favorite_food);
                    if (mId) {
                        await matchRoutes.saveDateSuggestions(mId, newUserId, partner.id);
                    }
                }

                // Fetch the latest match for auto-redirect
                const [recentMatches] = await pool.query(
                    `SELECT m.id as match_id, u.id as user_id, u.name, u.location_city, u.favorite_activity, u.gender 
                     FROM matches m
                     JOIN users u ON (m.user1_id = u.id OR m.user2_id = u.id)
                     WHERE (m.user1_id = ? OR m.user2_id = ?) AND u.id != ?
                     ORDER BY m.id DESC LIMIT 1`,
                    [newUserId, newUserId, newUserId]
                );

                if (recentMatches.length > 0) {
                    const bestMatch = recentMatches[0];
                    const [suggestions] = await pool.query(
                        "SELECT * FROM date_suggestions WHERE match_id = ? LIMIT 1",
                        [bestMatch.match_id]
                    );

                    demoMatchData = {
                        matchId: bestMatch.match_id,
                        matchedUser: bestMatch,
                        dateSuggestion: suggestions[0] || null,
                        compatibilityScore: 90 + Math.floor(Math.random() * 8),
                        isAutoMatch: true
                    };
                }
            } catch (demoErr) {
                console.error("Demo mode error:", demoErr);
            }
        }

        res.status(201).json({
            message: "Account created successfully!",
            token,
            user: { id: result.insertId, name, email },
            demoMatchData
        });
    } catch (err) {
        console.error("Signup error:", err);
        res.status(500).json({ error: "Server error during signup." });
    }
});

// --------------------------------------------------
// POST /api/auth/login
// --------------------------------------------------
// Logs in an existing user.
// Body: { email, password }
// --------------------------------------------------
router.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        // --- Validation ---
        if (!email || !password) {
            return res.status(400).json({ error: "Email and password are required." });
        }

        // --- Find user by email ---
        const [rows] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);

        if (rows.length === 0) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        const user = rows[0];

        // --- Compare password ---
        const isMatch = await bcrypt.compare(password, user.password);

        if (!isMatch) {
            return res.status(401).json({ error: "Invalid email or password." });
        }

        // --- Generate JWT token ---
        const token = jwt.sign(
            { id: user.id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: "7d" }
        );

        // --- Demo Mode Booster: Ensure active state & return latest match ---
        let demoMatchData = null;
        if (process.env.DEMO_MODE === "true") {
            try {
                const matchRoutes = require("./matches");

                // 1. Check current counts
                const [[{ count: matchCount }]] = await pool.query("SELECT COUNT(*) as count FROM matches WHERE user1_id = ? OR user2_id = ?", [user.id, user.id]);
                const [[{ count: likeCount }]] = await pool.query("SELECT COUNT(*) as count FROM likes WHERE to_user_id = ?", [user.id]);

                // 2. Boost if below thresholds
                if (matchCount < 5 || likeCount < 10) {
                    const [compatible] = await pool.query(
                        `SELECT id, name, favorite_food, location_city, favorite_activity, gender FROM users 
                         WHERE id != ? AND is_dummy = 1
                           AND (gender = ? OR ? = 'any') 
                           AND (gender_preference = ? OR gender_preference = 'any')
                         ORDER BY RAND() LIMIT 20`,
                        [user.id, user.gender_preference, user.gender_preference, user.gender]
                    );

                    for (let i = 0; i < compatible.length; i++) {
                        const partner = compatible[i];

                        if (i < 10) {
                            await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [partner.id, user.id]);
                        }

                        if (i < 5 && (matchCount + i) < 5) {
                            await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [user.id, partner.id]);
                            const u1 = Math.min(user.id, partner.id);
                            const u2 = Math.max(user.id, partner.id);
                            const [mResult] = await pool.query("INSERT IGNORE INTO matches (user1_id, user2_id) VALUES (?, ?)", [u1, u2]);

                            const matchId = mResult.insertId || (await pool.query("SELECT id FROM matches WHERE (user1_id = ? AND user2_id = ?) OR (user1_id = ? AND user2_id = ?)", [user.id, partner.id, partner.id, user.id]))[0][0].id;

                            await matchRoutes.generateSampleChat(user.id, partner.id, user.name, partner.name, partner.favorite_food);
                            await matchRoutes.saveDateSuggestions(matchId, user.id, partner.id);
                        }
                    }
                }

                // 3. For the 'intelligent' feel, fetch the latest match to present immediately
                const [recentMatches] = await pool.query(
                    `SELECT m.id as match_id, u.id as user_id, u.name, u.location_city, u.favorite_activity, u.gender 
                     FROM matches m
                     JOIN users u ON (m.user1_id = u.id OR m.user2_id = u.id)
                     WHERE (m.user1_id = ? OR m.user2_id = ?) AND u.id != ?
                     ORDER BY m.id DESC LIMIT 1`,
                    [user.id, user.id, user.id]
                );

                if (recentMatches.length > 0) {
                    const bestMatch = recentMatches[0];
                    const [suggestions] = await pool.query(
                        "SELECT * FROM date_suggestions WHERE match_id = ? LIMIT 1",
                        [bestMatch.match_id]
                    );

                    demoMatchData = {
                        matchId: bestMatch.match_id,
                        matchedUser: bestMatch,
                        dateSuggestion: suggestions[0] || null,
                        compatibilityScore: 85 + Math.floor(Math.random() * 12),
                        isAutoMatch: true
                    };
                }
            } catch (demoErr) {
                console.error("Demo booster error:", demoErr);
            }
        }

        res.json({
            message: "Login successful!",
            token,
            user: { id: user.id, name: user.name, email: user.email },
            demoMatchData // Send this up so frontend can auto-redirect
        });
    } catch (err) {
        console.error("Login error:", err);
        res.status(500).json({ error: "Server error during login." });
    }
});

module.exports = router;
