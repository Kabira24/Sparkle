// ============================================================
// Prompt Routes — Hinge-style Profile Prompts
// ============================================================

const express = require("express");
const pool = require("../config/db");
const auth = require("../middleware/auth");
const PROMPTS = require("../data/prompts");

const router = express.Router();

// --------------------------------------------------
// GET /api/prompts/list
// --------------------------------------------------
router.get("/list", async (req, res) => {
    try {
        const [prompts] = await pool.query("SELECT id, question FROM prompts ORDER BY id");
        res.json({ prompts });
    } catch (err) {
        res.status(500).json({ error: "Failed to fetch prompts." });
    }
});

// --------------------------------------------------
// POST /api/prompts
// --------------------------------------------------
router.post("/", auth, async (req, res) => {
    try {
        const userId = req.user.id;
        const { prompts } = req.body; // Expects [{ prompt_id, answer }, ...]

        if (!prompts || !Array.isArray(prompts) || prompts.length === 0) {
            return res.status(400).json({ error: "Please provide at least 1 prompt." });
        }

        if (prompts.length > 3) {
            return res.status(400).json({ error: "Maximum 3 prompts allowed." });
        }

        // --- Delete old answers and insert new ones ---
        await pool.query("DELETE FROM user_prompt_answers WHERE user_id = ?", [userId]);

        for (const p of prompts) {
            if (!p.prompt_id || !p.answer) {
                return res.status(400).json({ error: "Each prompt must have a prompt_id and answer." });
            }
            if (p.answer.length > 500) {
                return res.status(400).json({ error: "Each answer must be under 500 characters." });
            }

            await pool.query(
                "INSERT INTO user_prompt_answers (user_id, prompt_id, answer) VALUES (?, ?, ?)",
                [userId, p.prompt_id, p.answer]
            );
        }

        res.status(201).json({ message: "Prompts saved!", count: prompts.length });
    } catch (err) {
        console.error("Save prompts error:", err);
        res.status(500).json({ error: "Server error saving prompts." });
    }
});

// --------------------------------------------------
// GET /api/prompts/user/:userId
// --------------------------------------------------
router.get("/user/:userId", auth, async (req, res) => {
    try {
        const userId = parseInt(req.params.userId);

        const [prompts] = await pool.query(
            `SELECT p.question as prompt_text, upa.answer as answer_text 
             FROM user_prompt_answers upa
             JOIN prompts p ON upa.prompt_id = p.id
             WHERE upa.user_id = ? 
             ORDER BY upa.created_at`,
            [userId]
        );

        res.json({ prompts });
    } catch (err) {
        console.error("Get prompts error:", err);
        res.status(500).json({ error: "Server error fetching prompts." });
    }
});

// --------------------------------------------------
// GET /api/prompts/me
// --------------------------------------------------
router.get("/me", auth, async (req, res) => {
    try {
        const [prompts] = await pool.query(
            `SELECT p.id as prompt_id, p.question as prompt_text, upa.answer as answer_text 
             FROM user_prompt_answers upa
             JOIN prompts p ON upa.prompt_id = p.id
             WHERE upa.user_id = ? 
             ORDER BY upa.created_at`,
            [req.user.id]
        );

        res.json({ prompts });
    } catch (err) {
        console.error("Get my prompts error:", err);
        res.status(500).json({ error: "Server error fetching prompts." });
    }
});

module.exports = router;
