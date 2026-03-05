// ============================================================
// Navbar Component
// ============================================================

import { Link, useLocation } from "react-router-dom";

export default function Navbar({ isLoggedIn, user, onLogout }) {
    const location = useLocation();

    const isActive = (path) =>
        location.pathname === path ? "navbar__link--active" : "";

    return (
        <nav className="navbar">
            <Link to="/" className="navbar__logo" style={{ fontWeight: 800, fontSize: '1.5rem', letterSpacing: '-1px' }}>
                Sparkle<span style={{ color: 'var(--rose-500)' }}>.</span>
            </Link>

            <div className="navbar__links">
                {isLoggedIn ? (
                    <>
                        <Link
                            to="/discover"
                            className={`navbar__link ${isActive("/discover")}`}
                        >
                            ✨ Discover
                        </Link>
                        <Link
                            to="/standouts"
                            className={`navbar__link ${isActive("/standouts")}`}
                        >
                            🌟 Standouts
                        </Link>
                        <Link
                            to="/likes-you"
                            className={`navbar__link ${isActive("/likes-you")}`}
                        >
                            ❤️ Likes
                        </Link>
                        <Link
                            to="/matches"
                            className={`navbar__link ${isActive("/matches")}`}
                        >
                            💕 Matches
                        </Link>
                        <Link
                            to="/profile-prompts"
                            className={`navbar__link ${isActive("/profile-prompts")}`}
                        >
                            ✍️ Profile
                        </Link>
                        <button
                            onClick={onLogout}
                            className="navbar__link navbar__link--logout"
                        >
                            Sign Out
                        </button>
                    </>
                ) : (
                    <>
                        <Link
                            to="/login"
                            className={`navbar__link ${isActive("/login")}`}
                        >
                            Log In
                        </Link>
                        <Link to="/signup" className="btn btn--primary" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>
                            Sign Up
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}
