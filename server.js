// ============================================================
// 💕 Dating App — Main Server
// ============================================================
// Entry point for the application. Sets up Express, connects
// all routes, and starts listening for requests.
// ============================================================

const express = require("express");
const cors = require("cors");
require("dotenv").config();

const pool = require("./config/db");

// --- Route imports ---
const authRoutes = require("./routes/auth");
const userRoutes = require("./routes/users");
const matchRoutes = require("./routes/matches");
const messageRoutes = require("./routes/messages");
const promptRoutes = require("./routes/prompts");
const beginnerRoutes = require("./routes/beginner");

// --- Create Express app ---
const app = express();

// --- Middleware ---
app.use(cors()); // Allow cross-origin requests
app.use(express.json()); // Parse JSON request bodies

// --- Routes ---
app.use("/api/auth", authRoutes); // POST /api/auth/signup, /api/auth/login
app.use("/api/users", userRoutes); // GET  /api/users/discover, /api/users/profile
app.use("/api/matches", matchRoutes); // POST /api/matches/like/:id, GET /api/matches
app.use("/api/messages", messageRoutes); // POST /api/messages/:id, GET /api/messages/:id
app.use("/api/prompts", promptRoutes);  // GET  /api/prompts/list, POST /api/prompts
app.use("/", beginnerRoutes);           // Beginner friendly: /test, /users, /matches, /messages

// --- Health check endpoint ---
app.get("/", (req, res) => {
    res.json({
        app: "💕 Dating App API",
        status: "running",
        endpoints: {
            auth: {
                signup: "POST /api/auth/signup",
                login: "POST /api/auth/login",
            },
            users: {
                discover: "GET /api/users/discover?city=Mumbai",
                profile: "GET /api/users/profile",
            },
            matches: {
                like: "POST /api/matches/like/:userId",
                list: "GET /api/matches",
                dateSuggestion: "GET /api/matches/:matchId/date-suggestion",
            },
            messages: {
                send: "POST /api/messages/:receiverId",
                conversation: "GET /api/messages/:userId",
            },
            prompts: {
                list: "GET /api/prompts/list",
                save: "POST /api/prompts",
                me: "GET /api/prompts/me",
                user: "GET /api/prompts/user/:userId",
            },
        },
    });
});

// --- Start the server ---
const PORT = process.env.PORT || 3000;

app.listen(PORT, async () => {
    console.log(`\n💕 Dating App API running on http://localhost:${PORT}\n`);

    // Test database connection and run simple migrations
    try {
        await pool.query("SELECT 1");
        console.log("✅ Database connected successfully!");

        // Update likes table schema for new column names
        try {
            // Rename liker_id -> from_user_id
            try { await pool.query("ALTER TABLE likes CHANGE COLUMN liker_id from_user_id INT NOT NULL"); } catch (e) { }
            // Rename liked_id -> to_user_id
            try { await pool.query("ALTER TABLE likes CHANGE COLUMN liked_id to_user_id INT NOT NULL"); } catch (e) { }
            // Rename item_id -> prompt_answer_id
            try { await pool.query("ALTER TABLE likes CHANGE COLUMN item_id prompt_answer_id INT DEFAULT NULL"); } catch (e) { }
            // Remove item_type
            try { await pool.query("ALTER TABLE likes DROP COLUMN item_type"); } catch (e) { }

            console.log("✅ Likes table schema synchronized.");
        } catch (err) {
            console.warn("⚠️ Meta-data update for likes table:", err.message);
        }

        // Auto-create prompts and user_prompt_answers tables
        await pool.query(`
            CREATE TABLE IF NOT EXISTS prompts (
                id       INT AUTO_INCREMENT PRIMARY KEY,
                question VARCHAR(255) NOT NULL
            )
        `);

        await pool.query(`
            CREATE TABLE IF NOT EXISTS user_prompt_answers (
                id         INT AUTO_INCREMENT PRIMARY KEY,
                user_id    INT NOT NULL,
                prompt_id  INT NOT NULL,
                answer     VARCHAR(500) NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id)   REFERENCES users(id)   ON DELETE CASCADE,
                FOREIGN KEY (prompt_id) REFERENCES prompts(id) ON DELETE CASCADE,
                UNIQUE (user_id, prompt_id)
            )
        `);

        // Seed prompts if empty
        const [existing] = await pool.query("SELECT COUNT(*) as count FROM prompts");
        if (existing[0].count === 0) {
            const PROMPTS = require("./data/prompts");
            for (const p of PROMPTS) {
                await pool.query("INSERT INTO prompts (question) VALUES (?)", [p]);
            }
            console.log(`✅ Seeded ${PROMPTS.length} prompts.`);
        }

        // Create date_suggestions table if not exists
        await pool.query(`
            CREATE TABLE IF NOT EXISTS date_suggestions (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                match_id    INT NOT NULL,
                place_name  VARCHAR(255) NOT NULL,
                place_type  VARCHAR(100) NOT NULL,
                rating      DECIMAL(3,1),
                address     VARCHAR(500),
                image_url   TEXT,
                reason      TEXT,
                maps_url    TEXT,
                created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (match_id),
                FOREIGN KEY (match_id) REFERENCES matches(id) ON DELETE CASCADE
            )
        `);

        // Migrate: if place_type is still ENUM, alter to VARCHAR
        try {
            await pool.query(`ALTER TABLE date_suggestions MODIFY COLUMN place_type VARCHAR(100) NOT NULL`);
        } catch (e) { /* already VARCHAR or no change needed */ }

        // Create date_invites table if not exists
        await pool.query(`
            CREATE TABLE IF NOT EXISTS date_invites (
                id             INT AUTO_INCREMENT PRIMARY KEY,
                match_id       INT NOT NULL,
                suggestion_id  INT NOT NULL,
                sender_id      INT NOT NULL,
                receiver_id    INT NOT NULL,
                status         ENUM('pending', 'accepted', 'declined') DEFAULT 'pending',
                created_at     TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (match_id)      REFERENCES matches(id) ON DELETE CASCADE,
                FOREIGN KEY (suggestion_id) REFERENCES date_suggestions(id) ON DELETE CASCADE,
                FOREIGN KEY (sender_id)      REFERENCES users(id) ON DELETE CASCADE,
                FOREIGN KEY (receiver_id)    REFERENCES users(id) ON DELETE CASCADE
            )
        `);

        // Create places table if not exists
        await pool.query(`
            CREATE TABLE IF NOT EXISTS places (
                id          INT AUTO_INCREMENT PRIMARY KEY,
                city        VARCHAR(100) NOT NULL,
                place_name  VARCHAR(255) NOT NULL,
                place_type  ENUM('restaurant','activity') NOT NULL,
                rating      DECIMAL(3,1),
                address     VARCHAR(500),
                image_url   TEXT,
                tags        TEXT,
                created_at  TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                INDEX (city),
                INDEX (place_type)
            )
        `);

        // Seed places if empty
        const [placesCount] = await pool.query("SELECT COUNT(*) as count FROM places");
        if (placesCount[0].count === 0) {
            console.log("🏙️ Seeding places database...");
            const { restaurants, activityVenues } = require("./data/places_data"); // We'll create this simplified data file

            // Insert Restaurants
            for (const [city, categories] of Object.entries(restaurants)) {
                for (const [category, venues] of Object.entries(categories)) {
                    for (const v of venues) {
                        await pool.query(
                            "INSERT INTO places (city, place_name, place_type, rating, address, image_url, tags) VALUES (?, ?, ?, ?, ?, ?, ?)",
                            [city, v.name, 'restaurant', v.rating, v.address, v.image_url || null, `${category}, food, restaurant`]
                        );
                    }
                }
            }

            // Insert Activities
            for (const [city, categories] of Object.entries(activityVenues)) {
                for (const [category, venues] of Object.entries(categories)) {
                    for (const v of venues) {
                        await pool.query(
                            "INSERT INTO places (city, place_name, place_type, rating, address, image_url, tags) VALUES (?, ?, ?, ?, ?, ?, ?)",
                            [city, v.name, 'activity', v.rating, v.address, v.image_url || null, `${category}, activity`]
                        );
                    }
                }
            }
            console.log("✅ Seeded places database.");
        }

        console.log("✅ Database tables verified.\n");
    } catch (err) {
        console.error("❌ Database initialization failed:", err.message);
        console.error("   Make sure MySQL is running and .env is configured.\n");
    }
});
