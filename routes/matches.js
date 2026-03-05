// ============================================================
// Match Routes — Like, Match & Date Suggestions
// ============================================================

const express = require("express");
const pool = require("../config/db");
const auth = require("../middleware/auth");
const { searchPlaces, searchRestaurants, searchActivityVenues } = require("../services/googlePlaces");
const { findRestaurants, findActivityVenues } = require("../data/places");
const { getInstantSuggestions } = require("../data/interest_places");

const router = express.Router();

// --------------------------------------------------
// POST /api/matches/like/:targetId
// --------------------------------------------------
// Like a user. If they already liked you back,
// a match is automatically created!
// --------------------------------------------------
router.post("/like/:targetId", auth, async (req, res) => {
    try {
        const fromUserId = req.user.id;
        const toUserId = parseInt(req.params.targetId);
        const { prompt_answer_id = null, comment = null } = req.body;

        // --- Can't like yourself ---
        if (fromUserId === toUserId) {
            return res.status(400).json({ error: "You can't like yourself!" });
        }

        // --- Check if target user exists and get is_dummy status ---
        const [rows] = await pool.query("SELECT id, is_dummy FROM users WHERE id = ?", [toUserId]);

        if (rows.length === 0) {
            return res.status(404).json({ error: "User not found." });
        }

        const targetUser = rows[0];

        // --- Demo Mode: Auto-Reciprocate Like ---
        if (process.env.DEMO_MODE === "true" && targetUser.is_dummy) {
            await pool.query(
                "INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)",
                [toUserId, fromUserId]
            );
        }

        // --- Check if already liked ---
        const [existingLike] = await pool.query(
            "SELECT id FROM likes WHERE from_user_id = ? AND to_user_id = ?",
            [fromUserId, toUserId]
        );

        if (existingLike.length > 0) {
            return res.status(409).json({ error: "You already liked this user." });
        }

        // --- Insert the like ---
        await pool.query(
            "INSERT INTO likes (from_user_id, to_user_id, prompt_answer_id, comment) VALUES (?, ?, ?, ?)",
            [fromUserId, toUserId, prompt_answer_id, comment]
        );

        // --- Check if the other person already liked us (mutual like = match!) ---
        const [mutualLike] = await pool.query(
            "SELECT id FROM likes WHERE from_user_id = ? AND to_user_id = ?",
            [toUserId, fromUserId]
        );

        if (mutualLike.length > 0) {
            // It's a match! Insert into matches table
            const user1Id = Math.min(fromUserId, toUserId);
            const user2Id = Math.max(fromUserId, toUserId);

            // Fetch both users at once for all metadata
            const [userRows] = await pool.query(
                "SELECT id, name, gender, favorite_food, favorite_activity, ideal_first_date, location_city FROM users WHERE id IN (?, ?)",
                [fromUserId, toUserId]
            );
            const u1 = userRows.find(u => u.id === fromUserId);
            const u2 = userRows.find(u => u.id === toUserId);

            const [matchResult] = await pool.query(
                "INSERT IGNORE INTO matches (user1_id, user2_id) VALUES (?, ?)",
                [user1Id, user2Id]
            );

            const matchId = matchResult.insertId || (await pool.query("SELECT id FROM matches WHERE user1_id = ? AND user2_id = ?", [user1Id, user2Id]))[0][0].id;
            console.log(`[POST /like] 💖 Match created! Match ID: ${matchId}`);

            // --- In-Memory Metadata Generation (No APIs) ---
            const foodMatch = u1.favorite_food && u2.favorite_food && u1.favorite_food.toLowerCase() === u2.favorite_food.toLowerCase();
            const activityMatch = u1.favorite_activity && u2.favorite_activity && u1.favorite_activity.toLowerCase() === u2.favorite_activity.toLowerCase();

            const compatibilityScore = calculateCompatibilityScore(u1, u2);
            const conversationStarters = generateConversationStarters(u2);
            const suggestionSummary = {
                foodMatch,
                sharedFood: foodMatch ? u1.favorite_food : undefined,
                activityMatch,
                sharedActivity: activityMatch ? u1.favorite_activity : undefined,
                city: u1.location_city || u2.location_city
            };

            // --- PROACTIVE: Save 3 Detailed Suggestions in the Table ---
            // This does the heavy lifting (APIs/Hardcoded) only once
            await saveDateSuggestions(matchId, fromUserId, toUserId, u1, u2);

            // --- DEMO MODE: Auto-create an accepted date invite for realism ---
            if (process.env.DEMO_MODE === "true" && targetUser.is_dummy) {
                try {
                    const [suggestions] = await pool.query(
                        "SELECT id, place_name FROM date_suggestions WHERE match_id = ? LIMIT 1",
                        [matchId]
                    );
                    if (suggestions.length > 0) {
                        await pool.query(
                            `INSERT INTO date_invites (match_id, suggestion_id, sender_id, receiver_id, status) 
                             VALUES (?, ?, ?, ?, 'accepted')`,
                            [matchId, suggestions[0].id, toUserId, fromUserId]
                        );

                        // Auto-insert celebration message
                        await pool.query(
                            "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
                            [toUserId, fromUserId, `Looks like your first date is set at ${suggestions[0].place_name}! 🎉`]
                        );
                        console.log(`[DEMO] 🗓️ Auto-accepted date invite for match ${matchId} at ${suggestions[0].place_name}`);
                    }
                } catch (inviteErr) {
                    console.error("[DEMO] Auto-invite error:", inviteErr);
                }
            }

            // --- Send first message & return SUCCESS ---
            await generateSampleChat(fromUserId, toUserId, u1.name, u2.name, u1.favorite_food);

            return res.status(201).json({
                message: "🎉 It's a match!",
                matched: true,
                matchId,
                compatibilityScore,
                conversationStarters,
                dateSuggestion: suggestionSummary
            });
        }

        // Not a mutual like yet
        res.status(201).json({
            message: "Like sent!",
            matched: false,
        });
    } catch (err) {
        console.error("Like error:", err);
        res.status(500).json({ error: "Server error processing like." });
    }
});

// --------------------------------------------------
// POST /api/matches/date-invite
// --------------------------------------------------
// Send a formal date invite based on a suggestion.
// --------------------------------------------------
router.post("/date-invite", auth, async (req, res) => {
    try {
        const { match_id, suggestion_id, receiver_id } = req.body;
        const sender_id = req.user.id;

        if (!match_id || !suggestion_id || !receiver_id) {
            return res.status(400).json({ error: "Missing required invite data." });
        }

        // Insert the invite
        const [result] = await pool.query(
            `INSERT INTO date_invites (match_id, suggestion_id, sender_id, receiver_id, status)
             VALUES (?, ?, ?, ?, 'pending')`,
            [match_id, suggestion_id, sender_id, receiver_id]
        );

        res.status(201).json({
            message: "💌 Date invitation sent!",
            inviteId: result.insertId
        });
    } catch (err) {
        console.error("Invite error:", err);
        res.status(500).json({ error: "Failed to send date invitation." });
    }
});
// --------------------------------------------------
// POST /api/matches/date-invite/respond
// --------------------------------------------------
// Respond (Accept/Decline) to a formal date invite.
// --------------------------------------------------
router.post("/date-invite/respond", auth, async (req, res) => {
    try {
        const { invite_id, response } = req.body;
        const userId = req.user.id;

        if (!invite_id || !['accepted', 'declined'].includes(response)) {
            return res.status(400).json({ error: "Invalid response data." });
        }

        // Verify that the user is the receiver of the invite
        const [rows] = await pool.query(
            "SELECT receiver_id FROM date_invites WHERE id = ?",
            [invite_id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ error: "Invite not found." });
        }

        if (rows[0].receiver_id !== userId) {
            return res.status(403).json({ error: "You are not authorized to respond to this invite." });
        }

        // Update the status
        await pool.query(
            "UPDATE date_invites SET status = ? WHERE id = ?",
            [response, invite_id]
        );

        // --- NEW: Automated Chat Notification on Acceptance ---
        if (response === 'accepted') {
            const [[inviteData]] = await pool.query(
                `SELECT di.sender_id, di.receiver_id, ds.place_name 
                 FROM date_invites di
                 JOIN date_suggestions ds ON di.suggestion_id = ds.id
                 WHERE di.id = ?`,
                [invite_id]
            );

            if (inviteData) {
                const systemMessage = `Looks like your first date is set at ${inviteData.place_name}! 🎉`;

                // Insert message from receiver to sender to notify them
                await pool.query(
                    "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
                    [inviteData.receiver_id, inviteData.sender_id, systemMessage]
                );
            }
        }

        res.json({ message: `Invite successfully ${response}!` });
    } catch (err) {
        console.error("Invite response error:", err);
        res.status(500).json({ error: "Failed to process invite response." });
    }
});
// Returns all pending date invites for a specific user.
// --------------------------------------------------
router.get("/date-invites/:userId", auth, async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);

        const [invites] = await pool.query(
            `SELECT 
                di.id as invite_id,
                di.match_id,
                di.suggestion_id,
                di.sender_id,
                di.status,
                di.created_at,
                ds.place_name,
                ds.place_type,
                ds.address,
                ds.image_url,
                u.name as sender_name,
                u.profile_image as sender_profile_image
             FROM date_invites di
             JOIN date_suggestions ds ON di.suggestion_id = ds.id
             JOIN users u ON di.sender_id = u.id
             WHERE di.receiver_id = ? AND di.status = 'pending'
             ORDER BY di.created_at DESC`,
            [userId]
        );

        res.json({ count: invites.length, invites });
    } catch (err) {
        console.error("Fetch invites error:", err);
        res.status(500).json({ error: "Failed to fetch date invitations." });
    }
});
// --------------------------------------------------
// GET /api/matches
// --------------------------------------------------
router.get("/", auth, async (req, res) => {
    try {
        const userId = req.user.id;

        // Fetch logged-in user for compatibility calculation
        const [[currentUser]] = await pool.query(
            "SELECT favorite_food, favorite_activity, ideal_first_date, location_city FROM users WHERE id = ?",
            [userId]
        );

        const [matches] = await pool.query(
            `SELECT 
                m.id AS match_id,
                m.matched_at,
                u.id AS user_id,
                u.name,
                u.age,
                u.location_city,
                u.favorite_food,
                u.favorite_activity,
                u.ideal_first_date,
                u.profile_image,
                u.photo_urls,
                di.status as invite_status,
                ds.place_name as invite_place_name,
                ds.rating as invite_rating,
                ds.address as invite_address,
                us.name as invite_sender_name,
                (SELECT place_name FROM date_suggestions WHERE match_id = m.id ORDER BY id ASC LIMIT 1) as suggested_place_name,
                (SELECT place_type FROM date_suggestions WHERE match_id = m.id ORDER BY id ASC LIMIT 1) as suggested_place_type,
                (SELECT reason FROM date_suggestions WHERE match_id = m.id ORDER BY id ASC LIMIT 1) as suggested_reason,
                (SELECT id FROM date_suggestions WHERE match_id = m.id ORDER BY id ASC LIMIT 1) as suggested_id,
                (SELECT suggested_time FROM date_suggestions WHERE match_id = m.id ORDER BY id ASC LIMIT 1) as suggested_time
            FROM matches m
            JOIN users u 
                ON (u.id = m.user1_id AND m.user2_id = ?) 
                OR (u.id = m.user2_id AND m.user1_id = ?)
            LEFT JOIN date_invites di ON di.match_id = m.id AND di.status = 'accepted'
            LEFT JOIN date_suggestions ds ON di.suggestion_id = ds.id
            LEFT JOIN users us ON di.sender_id = us.id
            ORDER BY m.matched_at DESC`,
            [userId, userId]
        );

        // Add compatibility score to each match
        const enrichedMatches = matches.map(match => ({
            ...match,
            compatibility_score: calculateCompatibilityScore(currentUser, match)
        }));

        res.json({ count: enrichedMatches.length, matches: enrichedMatches });
    } catch (err) {
        console.error("Get matches error:", err);
        res.status(500).json({ error: "Server error fetching matches." });
    }
});

// --------------------------------------------------
// GET /api/matches/likes-you
// --------------------------------------------------
// Returns users who liked the logged-in user.
// --------------------------------------------------
router.get("/likes-you", auth, async (req, res) => {
    try {
        const userId = req.user.id;

        const [likes] = await pool.query(
            `SELECT 
                l.id as like_id,
                u.id as user_id,
                u.name,
                u.age,
                u.bio,
                u.location_city,
                u.profile_image,
                u.photo_urls,
                l.created_at
             FROM likes l
             JOIN users u ON l.from_user_id = u.id
             WHERE l.to_user_id = ?
               AND NOT EXISTS (
                   SELECT 1 FROM matches m 
                   WHERE (m.user1_id = l.from_user_id AND m.user2_id = l.to_user_id)
                      OR (m.user2_id = l.from_user_id AND m.user1_id = l.to_user_id)
               )
             ORDER BY l.created_at DESC`,
            [userId]
        );

        res.json({ count: likes.length, likes });
    } catch (err) {
        console.error("Get likes error:", err);
        res.status(500).json({ error: "Server error fetching likes." });
    }
});

// --------------------------------------------------
// --------------------------------------------------
// GET /api/matches/date-suggestions/:matchId
// --------------------------------------------------
// Fetches the 3 stored date suggestions from the DB.
// suggestions are generated immediately on match creation.
// --------------------------------------------------
const suggestionCache = new Map(); // Simple in-memory cache for ultra-speed

router.get("/date-suggestions/:matchId", auth, async (req, res) => {
    try {
        const matchId = parseInt(req.params.matchId);

        // --- Tier 1: Memory Cache (<1ms) ---
        if (suggestionCache.has(matchId)) {
            return res.json({
                matchId,
                count: suggestionCache.get(matchId).length,
                suggestions: suggestionCache.get(matchId),
                cached: true
            });
        }

        // --- Tier 2: High-Performance Indexed Fetch (<10ms) ---
        const [suggestions] = await pool.query(
            "SELECT * FROM date_suggestions WHERE match_id = ? ORDER BY created_at ASC LIMIT 3",
            [matchId]
        );

        if (suggestions.length > 0) {
            suggestionCache.set(matchId, suggestions);
        }

        res.json({
            matchId,
            count: suggestions.length,
            suggestions
        });
    } catch (err) {
        console.error("Fetch date suggestions error:", err);
        res.status(500).json({ error: "Server error fetching date suggestions." });
    }
});

// (Redundant endpoint removed in favor of /date-suggestions/:matchId)

// ============================================================
// HELPER: Generate a first date suggestion
// ============================================================
// 1. If both users like the same food → search Google Places
//    for top-rated restaurants (fallback to local data)
// 2. If both users like the same activity → search Google Places
//    for top-rated venues (fallback to local data)
// 3. Always include a text-based suggestion
// ============================================================
async function generateDateSuggestion(userId1, userId2) {
    const [users] = await pool.query(
        `SELECT name, favorite_food, favorite_activity, ideal_first_date, location_city
     FROM users WHERE id IN (?, ?)`,
        [userId1, userId2]
    );

    if (users.length < 2) return { suggestion: "Could not generate suggestion." };

    const [user1, user2] = users;

    // --- Determine the shared city ---
    const sharedCity =
        user1.location_city === user2.location_city
            ? user1.location_city
            : user1.location_city && user2.location_city
                ? `${user1.location_city} or ${user2.location_city}`
                : user1.location_city || user2.location_city || "your city";

    // The city to search places in (use first user's city as primary)
    const searchCity = user1.location_city || user2.location_city || "";

    // --- Check if both users like the same food ---
    let restaurantResults = [];
    let foodMatch = false;
    let sharedFood = "";

    if (user1.favorite_food && user2.favorite_food) {
        if (user1.favorite_food.toLowerCase() === user2.favorite_food.toLowerCase()) {
            foodMatch = true;
            sharedFood = user1.favorite_food;
        }
    }

    // --- Check if both users like the same activity ---
    let activityResults = [];
    let activityMatch = false;
    let sharedActivity = "";

    if (user1.favorite_activity && user2.favorite_activity) {
        if (user1.favorite_activity.toLowerCase() === user2.favorite_activity.toLowerCase()) {
            activityMatch = true;
            sharedActivity = user1.favorite_activity;
        }
    }

    // --- Search Google Places API (both searches run in parallel) ---
    const [googleRestaurants, googleVenues] = await Promise.all([
        foodMatch ? searchRestaurants(searchCity, sharedFood) : Promise.resolve([]),
        activityMatch ? searchActivityVenues(searchCity, sharedActivity) : Promise.resolve([]),
    ]);

    // --- Use Google results, or fallback to local curated data ---
    if (foodMatch) {
        restaurantResults = googleRestaurants.length > 0
            ? googleRestaurants
            : findRestaurants(searchCity, sharedFood);
    }

    if (activityMatch) {
        activityResults = googleVenues.length > 0
            ? googleVenues
            : findActivityVenues(searchCity, sharedActivity);
    }

    // --- Build text suggestion ---
    let foodPart = "";
    if (foodMatch) {
        foodPart = `You both love ${sharedFood}!`;
    } else if (user1.favorite_food && user2.favorite_food) {
        foodPart = `Try a place that serves both ${user1.favorite_food} and ${user2.favorite_food}`;
    } else {
        foodPart = `Enjoy some ${user1.favorite_food || user2.favorite_food || "great food"}`;
    }

    let activityPart = "";
    if (activityMatch) {
        activityPart = `You both enjoy ${sharedActivity}!`;
    } else if (user1.favorite_activity && user2.favorite_activity) {
        activityPart = `Try ${user1.favorite_activity} or ${user2.favorite_activity} together`;
    } else {
        activityPart = `Enjoy ${user1.favorite_activity || user2.favorite_activity || "a fun activity"}`;
    }

    const suggestion = `📍 Date Idea in ${sharedCity}: ${foodPart} ${activityPart} 💕`;

    // --- Ideal dates ---
    const idealDates = [];
    if (user1.ideal_first_date) idealDates.push(`${user1.name} dreams of: "${user1.ideal_first_date}"`);
    if (user2.ideal_first_date) idealDates.push(`${user2.name} dreams of: "${user2.ideal_first_date}"`);

    // --- Determine data source for UI display ---
    const restaurantSource = googleRestaurants.length > 0 ? "google" : "curated";
    const activitySource = googleVenues.length > 0 ? "google" : "curated";

    return {
        suggestion,
        sharedCity,
        u1: user1,
        u2: user2,
        idealDates: idealDates.length > 0 ? idealDates : undefined,

        // --- Place suggestions (only when preferences match) ---
        foodMatch,
        sharedFood: foodMatch ? sharedFood : undefined,
        restaurants: restaurantResults.length > 0 ? restaurantResults : undefined,
        restaurantSource: foodMatch ? restaurantSource : undefined,

        activityMatch,
        sharedActivity: activityMatch ? sharedActivity : undefined,
        activityVenues: activityResults.length > 0 ? activityResults : undefined,
        activitySource: activityMatch ? activitySource : undefined,
    };
}

// ============================================================
// HELPER: Calculate compatibility score — Interest token similarity
// ============================================================
// Algorithm:
//   1. Tokenise every interest field into keywords for both users
//   2. sharedInterests = intersection of both sets
//   3. totalInterests  = union of both sets
//   4. base score      = (shared / total) * 100
//   5. Bonus points for same city, similar date-style, similar food vibe
//   6. Floor at 45 so the display is always meaningful
//   7. Clamp to 0-99
// ============================================================
function calculateCompatibilityScore(user1, user2) {
    if (!user1 || !user2) return 0;

    // --- Tokenise a string into a set of lowercase keywords ---
    const tokenise = (val) => {
        if (!val) return new Set();
        return new Set(
            val.toLowerCase()
                .replace(/[&+\/\\#,()$~%.'"]/g, " ")   // strip punctuation
                .split(/\s+/)
                .filter(w => w.length > 2)               // skip tiny words like 'a', 'in'
        );
    };

    // Collect all interest tokens for each user
    const tokensA = new Set([
        ...tokenise(user1.favorite_food),
        ...tokenise(user1.favorite_activity),
        ...tokenise(user1.ideal_first_date),
    ]);

    const tokensB = new Set([
        ...tokenise(user2.favorite_food),
        ...tokenise(user2.favorite_activity),
        ...tokenise(user2.ideal_first_date),
    ]);

    // Intersection and union
    const shared = [...tokensA].filter(t => tokensB.has(t));
    const union = new Set([...tokensA, ...tokensB]);

    // Jaccard similarity → base score (0–100)
    let score = union.size > 0 ? Math.round((shared.length / union.size) * 100) : 0;

    // --- Bonus points (each capped to prevent runaway scores) ---
    const normalize = (v) => (v || "").toLowerCase().trim();

    // Same city → +15
    if (normalize(user1.location_city) === normalize(user2.location_city) && normalize(user1.location_city) !== "")
        score += 15;

    // Same food vibe (partial — first word matches) → +10
    const foodA = normalize(user1.favorite_food).split(" ")[0];
    const foodB = normalize(user2.favorite_food).split(" ")[0];
    if (foodA && foodB && foodA === foodB) score += 10;

    // Same activity keyword → +10
    const actA = normalize(user1.favorite_activity).split(" ")[0];
    const actB = normalize(user2.favorite_activity).split(" ")[0];
    if (actA && actB && actA === actB) score += 10;

    // Floor at 45 so the UI always shows something meaningful
    score = Math.max(score, 45);

    // Clamp to 99 (100 would look fake)
    return Math.min(score, 99);
}

// ============================================================
// HELPER: Generate playful conversation starters
// ============================================================
function generateConversationStarters(user) {
    const starters = [];

    // 1. Food-based
    if (user.favorite_food) {
        starters.push(`So, where's the best ${user.favorite_food} in town? 🍕`);
    }

    // 2. Date-based
    if (user.ideal_first_date) {
        const text = user.ideal_first_date.length > 50 ? user.ideal_first_date.substring(0, 47) + "..." : user.ideal_first_date;
        starters.push(`"${text}" sounds like the perfect first date! ✨`);
    }

    // 3. Activity-based
    if (user.favorite_activity) {
        starters.push(`I have to know, when are we going to do some ${user.favorite_activity}? 🗺️`);
    }

    // Fallbacks
    if (starters.length < 3) {
        starters.push("What's one thing I wouldn't guess about you? 🤔");
    }

    return starters.slice(0, 3);
}

// ============================================================
// HELPER: Generate a sample flirty chat history
// ============================================================
async function generateSampleChat(u1Id, u2Id, u1Name, u2Name, food) {
    const messages = [
        { s: u1Id, r: u2Id, m: `Hi ${u2Name}! Finally we matched. I was starting to think you were just a myth. 😉` },
        { s: u2Id, r: u1Id, m: `Haha, definitely real! Just took me a minute to find someone worth swiping right on.` },
        { s: u1Id, r: u2Id, m: `Smooth. So, I saw you like ${food || 'good food'}. Please tell me you have a strong opinion on where to find the best in town?` },
        { s: u2Id, r: u1Id, m: `Oh, absolutely. But it's a secret... you might have to take me there to find out.` },
        { s: u1Id, r: u2Id, m: `A secret, huh? Challenge accepted. 🥂` }
    ];

    for (const msg of messages) {
        await pool.query(
            "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
            [msg.s, msg.r, msg.m]
        );
    }
}

// ============================================================
// HELPER: Generate and Save 3 Date Suggestions to Table
// ============================================================
// ============================================================
// HELPER: Generate and Save 3 Date Suggestions to Table
// ============================================================
async function saveDateSuggestions(matchId, userId1, userId2, u1_in = null, u2_in = null) {
    const startTime = Date.now();
    console.log(`[saveDateSuggestions] ⚡ Instant Engine — Match ${matchId}`);
    try {
        // --- Cache Check: Do suggestions already exist? ---
        const [existing] = await pool.query("SELECT id FROM date_suggestions WHERE match_id = ? LIMIT 1", [matchId]);
        if (existing.length > 0) {
            console.log(`[saveDateSuggestions] ⚡ Cache Hit — skipping.`);
            return;
        }

        let u1 = u1_in;
        let u2 = u2_in;

        if (!u1 || !u2) {
            const [users] = await pool.query(
                `SELECT id, name, favorite_food, favorite_activity, ideal_first_date, location_city
                 FROM users WHERE id IN (?, ?)`,
                [userId1, userId2]
            );
            if (users.length < 2) return;
            u1 = users[0];
            u2 = users[1];
        }

        const city = u1.location_city || u2.location_city || "Mumbai";

        // --- Build shared interests from user profiles ---
        const interests = [];
        if (u1.favorite_food) interests.push(u1.favorite_food.toLowerCase());
        if (u2.favorite_food) interests.push(u2.favorite_food.toLowerCase());
        if (u1.favorite_activity) interests.push(u1.favorite_activity.toLowerCase());
        if (u2.favorite_activity) interests.push(u2.favorite_activity.toLowerCase());
        if (u1.ideal_first_date) interests.push(u1.ideal_first_date.toLowerCase());
        if (u2.ideal_first_date) interests.push(u2.ideal_first_date.toLowerCase());

        // --- INSTANT ENGINE: Pure in-memory, zero API calls ---
        const suggestions = getInstantSuggestions(
            city,
            interests,
            u1.favorite_food || u2.favorite_food,
            u1.favorite_activity || u2.favorite_activity
        );

        // Save to DB
        for (const s of suggestions.slice(0, 3)) {
            await pool.query(
                `INSERT INTO date_suggestions (match_id, place_name, place_type, rating, address, image_url, reason, maps_url)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
                [matchId, s.place_name, s.place_type, s.rating, s.address, s.image_url, s.reason, s.maps_url || null]
            );
        }

        const elapsed = Date.now() - startTime;
        console.log(`[saveDateSuggestions] ✅ ${suggestions.length} suggestions saved in ${elapsed}ms for match ${matchId}`);
    } catch (err) {
        console.error("[saveDateSuggestions] ❌ Failed:", err);
    }
}

router.generateSampleChat = generateSampleChat;
router.saveDateSuggestions = saveDateSuggestions;
module.exports = router;
