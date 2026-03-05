// ============================================================
// Message Routes — Chat Between Matched Users
// ============================================================

const express = require("express");
const pool = require("../config/db");
const auth = require("../middleware/auth");

const router = express.Router();

// --------------------------------------------------
// POST /api/messages/:receiverId
// --------------------------------------------------
// Send a message to a matched user.
// Body: { message }
// --------------------------------------------------
router.post("/:receiverId", auth, async (req, res) => {
    try {
        const senderId = req.user.id;
        const receiverId = parseInt(req.params.receiverId);
        const { message } = req.body;

        // --- Can't message yourself ---
        if (senderId === receiverId) {
            return res.status(400).json({ error: "You can't message yourself!" });
        }

        // --- Validate message ---
        if (!message || message.trim() === "") {
            return res.status(400).json({ error: "Message cannot be empty." });
        }

        // --- Check that users are matched before allowing messages ---
        const user1 = Math.min(senderId, receiverId);
        const user2 = Math.max(senderId, receiverId);

        const [match] = await pool.query(
            "SELECT id FROM matches WHERE user1_id = ? AND user2_id = ?",
            [user1, user2]
        );

        if (match.length === 0) {
            return res.status(403).json({
                error: "You can only message users you've matched with.",
            });
        }

        // --- Insert the message ---
        const [result] = await pool.query(
            "INSERT INTO messages (sender_id, receiver_id, message) VALUES (?, ?, ?)",
            [senderId, receiverId, message]
        );

        // --- Fetch sender info for UI response ---
        const [[sender]] = await pool.query("SELECT name, profile_image FROM users WHERE id = ?", [senderId]);

        res.status(201).json({
            message: "Message sent!",
            data: {
                id: result.insertId,
                sender_id: senderId,
                receiver_id: receiverId,
                message,
                sent_at: new Date(),
                sender_avatar: sender.profile_image,
                sender_name: sender.name
            },
        });
    } catch (err) {
        console.error("Send message error:", err);
        res.status(500).json({ error: "Server error sending message." });
    }
});

// --------------------------------------------------
// GET /api/messages/:userId
// --------------------------------------------------
// Get the conversation between you and another user.
// Query params: ?page=1&limit=50
// --------------------------------------------------
router.get("/:userId", auth, async (req, res) => {
    try {
        const myId = req.user.id;
        const otherId = parseInt(req.params.userId);
        const { page = 1, limit = 50 } = req.query;

        const offset = (parseInt(page) - 1) * parseInt(limit);

        // --- Fetch messages between the two users (both directions) ---
        const [messages] = await pool.query(
            `SELECT 
                m.id, 
                m.sender_id, 
                m.receiver_id, 
                m.message, 
                m.sent_at,
                u.profile_image as sender_avatar,
                u.name as sender_name
             FROM messages m
             JOIN users u ON m.sender_id = u.id
             WHERE (m.sender_id = ? AND m.receiver_id = ?)
                OR (m.sender_id = ? AND m.receiver_id = ?)
             ORDER BY m.sent_at ASC
             LIMIT ? OFFSET ?`,
            [myId, otherId, otherId, myId, parseInt(limit), offset]
        );

        res.json({
            page: parseInt(page),
            limit: parseInt(limit),
            count: messages.length,
            messages,
        });
    } catch (err) {
        console.error("Get messages error:", err);
        res.status(500).json({ error: "Server error fetching messages." });
    }
});

module.exports = router;
