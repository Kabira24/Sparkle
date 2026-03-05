// ============================================================
// JWT Authentication Middleware
// ============================================================
// Protects routes by verifying the JWT token sent in the
// "Authorization" header. Format: "Bearer <token>"
// ============================================================

const jwt = require("jsonwebtoken");

function auth(req, res, next) {
    // 1. Get the token from the header
    const authHeader = req.headers["authorization"];

    if (!authHeader) {
        return res.status(401).json({ error: "No token provided. Please log in." });
    }

    // 2. Extract the token (remove "Bearer " prefix)
    const token = authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({ error: "Token format invalid." });
    }

    // 3. Verify the token
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; // { id, email } — available in route handlers
        next(); // token is valid, continue to the route
    } catch (err) {
        return res.status(401).json({ error: "Invalid or expired token." });
    }
}

module.exports = auth;
