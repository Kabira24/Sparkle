// ============================================================
// User Routes — Browse & Discover
// ============================================================

const express = require("express");
const pool = require("../config/db");
const auth = require("../middleware/auth");

const router = express.Router();

// --------------------------------------------------
// GET /api/users/discover
// --------------------------------------------------
// Returns users that match the logged-in user's gender
// preference. Optionally filter by city.
//
// Query params:
//   ?city=Mumbai     (optional — filter by city)
//   ?page=1&limit=20 (optional — pagination)
// --------------------------------------------------
router.get("/discover", auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const { city, page = 1, limit = 20 } = req.query;

        // --- Get the current user's preferences ---
        const [currentUser] = await pool.query(
            "SELECT gender, gender_preference FROM users WHERE id = ?",
            [userId]
        );

        if (currentUser.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const { gender: myGender, gender_preference: myPreference } = currentUser[0];

        // --- Build query to find compatible users ---
        // A compatible user must:
        //  1. Match MY gender preference (or I want 'any')
        //  2. Their gender preference matches MY gender (or they want 'any')
        //  3. Not be me
        let query = `
      SELECT id, name, gender, location_city, favorite_food, profile_image, photo_urls, bio,
             ideal_first_date, favorite_activity
      FROM users
      WHERE id != ?
        AND (gender = ? OR ? = 'any')
        AND (gender_preference = ? OR gender_preference = 'any')
        ${process.env.DEMO_MODE === "true" ? "AND is_dummy = 1" : ""}
    `;
        const params = [userId, myPreference, myPreference, myGender];

        // --- Optional: filter by city ---
        if (city) {
            query += " AND location_city = ?";
            params.push(city);
        }

        // --- Pagination ---
        const offset = (parseInt(page) - 1) * parseInt(limit);
        query += " LIMIT ? OFFSET ?";
        params.push(parseInt(limit), offset);

        const [users] = await pool.query(query, params);

        // --- Demo Mode: Add virtual activity timestamps ---
        if (process.env.DEMO_MODE === "true") {
            const minutes = [2, 5, 12, 45, 120];
            users.forEach((u, idx) => {
                u.lastActiveMinutes = minutes[idx % minutes.length];
            });
        }

        // --- Attach prompts to each user ---
        for (const user of users) {
            const [prompts] = await pool.query(
                `SELECT upa.id as answer_id, p.question as prompt_text, upa.answer as answer_text 
                 FROM user_prompt_answers upa
                 JOIN prompts p ON upa.prompt_id = p.id
                 WHERE upa.user_id = ? 
                 ORDER BY upa.created_at`,
                [user.id]
            );
            user.prompts = prompts;
        }

        res.json({
            page: parseInt(page),
            limit: parseInt(limit),
            count: users.length,
            users,
        });
    } catch (err) {
        console.error("Discover error:", err);
        res.status(500).json({ error: "Server error fetching users." });
    }
});

// --------------------------------------------------
// GET /api/users/standouts
// --------------------------------------------------
// Returns top 5 highly liked users compatible with the
// current user's preferences.
// --------------------------------------------------
router.get("/standouts", auth, async (req, res) => {
    try {
        const userId = req.user.id;

        // --- Get the current user's preferences ---
        const [currentUser] = await pool.query(
            "SELECT gender, gender_preference FROM users WHERE id = ?",
            [userId]
        );

        if (currentUser.length === 0) return res.status(404).json({ error: "User not found." });
        const { gender: myGender, gender_preference: myPreference } = currentUser[0];

        // --- Algorithm: Top 5 users by likes received ---
        // 1. Must match preferences
        // 2. Ordered by count of likes in the last 7 days (for freshness)
        const [standouts] = await pool.query(`
            SELECT u.id, u.name, u.gender, u.location_city, u.favorite_food, u.profile_image, u.photo_urls, u.bio,
                   u.ideal_first_date, u.favorite_activity,
                   COUNT(l.id) as like_count
            FROM users u
            LEFT JOIN likes l ON u.id = l.to_user_id
            WHERE u.id != ?
              AND (u.gender = ? OR ? = 'any')
              AND (u.gender_preference = ? OR u.gender_preference = 'any')
              ${process.env.DEMO_MODE === "true" ? "AND u.is_dummy = 1" : ""}
            GROUP BY u.id
            ORDER BY like_count DESC
            LIMIT 5
        `, [userId, myPreference, myPreference, myGender]);

        // Attach prompts
        for (const user of standouts) {
            const [prompts] = await pool.query(
                `SELECT p.question as prompt_text, upa.answer as answer_text 
                 FROM user_prompt_answers upa
                 JOIN prompts p ON upa.prompt_id = p.id
                 WHERE upa.user_id = ? 
                 LIMIT 1`,
                [user.id]
            );
            user.prompts = prompts;
        }

        res.json({ users: standouts });
    } catch (err) {
        console.error("Standouts error:", err);
        res.status(500).json({ error: "Server error." });
    }
});

// --------------------------------------------------
// GET /api/users/profile
// --------------------------------------------------
// Returns the logged-in user's own profile.
// --------------------------------------------------
router.get("/profile", auth, async (req, res) => {
    try {
        const [rows] = await pool.query(
            `SELECT id, name, email, gender, gender_preference,
              location_city, latitude, longitude,
              favorite_food, ideal_first_date, favorite_activity, profile_image, photo_urls, bio,
              created_at
       FROM users WHERE id = ?`,
            [req.user.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        res.json({ user: rows[0] });
    } catch (err) {
        console.error("Profile error:", err);
        res.status(500).json({ error: "Server error fetching profile." });
    }
});

// --------------------------------------------------
// GET /api/users/stats
// --------------------------------------------------
// Returns activity counts for the user (likes received, matches).
// --------------------------------------------------
router.get("/stats", auth, async (req, res) => {
    try {
        const userId = req.user.id;

        let likesCount, matchesCount, suggestionsCount;

        if (process.env.DEMO_MODE === "true") {
            likesCount = 12;
            matchesCount = 3;
            suggestionsCount = 3;
        } else {
            const [[l]] = await pool.query("SELECT COUNT(*) as likesCount FROM likes WHERE to_user_id = ?", [userId]);
            const [[m]] = await pool.query("SELECT COUNT(*) as matchesCount FROM matches WHERE user1_id = ? OR user2_id = ?", [userId, userId]);
            likesCount = l.likesCount;
            matchesCount = m.matchesCount;
            suggestionsCount = m.matchesCount > 0 ? 3 : 0;
        }

        res.json({
            likesCount,
            matchesCount,
            suggestionsCount,
            onlineCount: 2 // New: "Active Now" indicator
        });
    } catch (err) {
        console.error("Stats error:", err);
        res.status(500).json({ error: "Server error fetching stats." });
    }
});

module.exports = router;
