const mysql = require("mysql2/promise");
require("dotenv").config();

const pool = mysql.createPool({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    waitForConnections: true,
    connectionLimit: 10,
});

const flirtyMessages = [
    "I've been staring at your profile for 5 minutes trying to think of something clever to say...",
    "Your photo at the beach is amazing! Where was that taken?",
    "If we were at a party right now, I'd definitely be the one trying to talk to you by the snacks.",
    "Do you believe in love at first swipe, or do I need to unmatch and match you again? 😉",
    "I'm usually better at this, but you're actually even cuter than your photos.",
    "Okay, important question: coffee or cocktails for a first meeting?",
    "You had me at your prompt about sushi. It's a deal breaker if you don't like spicy mayo.",
    "I hope your week is going as well as your profile aesthetic.",
    "If you could travel anywhere tomorrow, where are we going?",
    "I have a feeling we're going to get along famously."
];

async function seedInteractions() {
    try {
        console.log("🚀 Starting Dummy Interactions Seeder...");

        // 1. Get all dummy users
        const [dummies] = await pool.query("SELECT id, name, gender, gender_preference, favorite_food, favorite_activity, location_city FROM users WHERE is_dummy = 1");

        if (dummies.length < 2) {
            console.error("❌ Not enough dummy users to create interactions. Run seed_dummy_users.js first.");
            process.exit(1);
        }

        console.log(`📡 Found ${dummies.length} dummy users. Generating interactions...`);

        // Load place data for date generation
        const { findRestaurants, findActivityVenues } = require("../data/places");

        let matchCount = 0;
        let messageCount = 0;
        let suggestionCount = 0;

        // 2. Create Match Loop
        for (let i = 0; i < dummies.length; i++) {
            const user = dummies[i];

            // Each dummy user should match with ~3-5 other compatible dummies
            const targetCount = Math.floor(Math.random() * 3) + 3;
            let currentMatches = 0;

            for (let j = 0; j < dummies.length && currentMatches < targetCount; j++) {
                const partner = dummies[j];
                if (user.id === partner.id) continue;

                // Check compatibility
                const compatible = (user.gender_preference === 'any' || user.gender_preference === partner.gender) &&
                    (partner.gender_preference === 'any' || partner.gender_preference === user.gender);

                if (compatible) {
                    // Create Match
                    const u1Id = Math.min(user.id, partner.id);
                    const u2Id = Math.max(user.id, partner.id);

                    const [res] = await pool.query("INSERT IGNORE INTO matches (user1_id, user2_id) VALUES (?, ?)", [u1Id, u2Id]);

                    if (res.affectedRows > 0) {
                        const matchId = res.insertId;
                        matchCount++;
                        currentMatches++;

                        // 3. Generate 3 Date Suggestions
                        const city = (user.location_city || partner.location_city || "Mumbai").toLowerCase();
                        const suggestions = [];

                        // Suggestion 1: Food
                        const foodItems = findRestaurants(city, user.favorite_food || partner.favorite_food || "Pizza");
                        if (foodItems.length > 0) suggestions.push(foodItems[0]);

                        // Suggestion 2: Activity
                        const actItems = findActivityVenues(city, user.favorite_activity || partner.favorite_activity || "Gaming");
                        if (actItems.length > 0) suggestions.push(actItems[0]);

                        // Suggestion 3: General Romantic spot
                        const backup = findRestaurants(city, "Sushi");
                        if (backup.length > 1) suggestions.push(backup[1]);

                        for (const s of suggestions.slice(0, 3)) {
                            await pool.query(
                                `INSERT INTO date_suggestions (match_id, place_name, place_type, rating, address, image_url, reason) 
                                 VALUES (?, ?, ?, ?, ?, ?, ?)`,
                                [matchId, s.name, s.name.toLowerCase().includes('bar') ? 'activity' : 'restaurant', s.rating, s.address, `https://images.unsplash.com/photo-${1517248135467 + matchId}?auto=format&fit=crop&w=800&q=80`, `Perfect for a ${user.name} and ${partner.name} date!`]
                            );
                            suggestionCount++;
                        }

                        // Also create likes for consistency
                        await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [user.id, partner.id]);
                        await pool.query("INSERT IGNORE INTO likes (from_user_id, to_user_id) VALUES (?, ?)", [partner.id, user.id]);

                        // 3. Create Sample Conversation (3-6 messages per match)
                        const chatLength = Math.floor(Math.random() * 4) + 3;
                        for (let k = 0; k < chatLength; k++) {
                            const senderId = k % 2 === 0 ? user.id : partner.id;
                            const receiverId = k % 2 === 0 ? partner.id : user.id;
                            const msgText = flirtyMessages[Math.floor(Math.random() * flirtyMessages.length)];

                            await pool.query(
                                "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
                                [senderId, receiverId, msgText]
                            );
                            messageCount++;
                        }
                    }
                }
            }
        }

        console.log(`✅ Success! Created ${matchCount} matches, ${messageCount} messages, and ${suggestionCount} date suggestions between dummy users.`);
        process.exit(0);
    } catch (err) {
        console.error("❌ Seeding failed:", err);
        process.exit(1);
    }
}

seedInteractions();
