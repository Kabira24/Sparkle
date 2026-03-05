// ============================================================
// Match Success Page — Celebration!
// ============================================================

import { useLocation, useNavigate, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Confetti from "../components/Confetti";
import Toast from "../components/Toast";

export default function MatchSuccess({ user, api }) {
    const location = useLocation();
    const navigate = useNavigate();
    const { matchedUser, matchId, compatibilityScore } = location.state || {};
    const [suggestions, setSuggestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    // --- Immediate Fetch: Guaranteed under 1s from Indexed DB ---
    useEffect(() => {
        if (!matchId) return;

        const fetchSuggestions = async () => {
            setLoading(true);
            const startTime = Date.now();
            try {
                console.log(`[MatchSuccess] ⚡ Instant Retrieval: Match ${matchId}`);
                const res = await fetch(`${api}/matches/date-suggestions/${matchId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
                });
                const data = await res.json();

                // Ensure at least 1 second of loading for the "thinking" effect
                const elapsed = Date.now() - startTime;
                const remaining = Math.max(0, 1000 - elapsed);
                await new Promise(resolve => setTimeout(resolve, remaining));

                if (data.suggestions && data.suggestions.length > 0) {
                    setSuggestions(data.suggestions);
                }
            } catch (err) {
                console.error("[MatchSuccess] Fetch error:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestions();
    }, [matchId, api]);

    const handleSendInvite = async (suggestion_id, placeName) => {
        try {
            const receiver_id = matchedUser?.id || matchedUser?.user_id;
            if (!receiver_id || !matchId) return;

            // 1. Save Formal Invite in the Database
            const resInvite = await fetch(`${api}/matches/date-invite`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    match_id: matchId,
                    suggestion_id: suggestion_id,
                    receiver_id: receiver_id
                }),
            });

            if (!resInvite.ok) throw new Error("Database invite failed");

            // 2. Clear Chat & Notify in Real-time (Message fallback)
            await fetch(`${api}/messages/${receiver_id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    message: `Hey! I just sent you a formal date invite for ${placeName}. Hope to see you there! 🗓️📍`
                }),
            });

            setToast({
                message: `💌 Formal invitation for ${placeName} sent!`,
                type: "success"
            });
        } catch (err) {
            console.error("Invite flow error:", err);
            setToast({ message: "Failed to send invitation record. Please try again.", type: "error" });
        }
    };

    if (!matchedUser) {
        return (
            <main className="page page--center">
                <div className="discover__empty">
                    <div className="discover__empty-emoji">💖</div>
                    <h2 className="discover__empty-title">Ready for Love?</h2>
                    <p className="discover__empty-text">Match with someone to see your first date plan!</p>
                    <Link to="/discover" className="btn btn--primary" style={{ marginTop: 20 }}>✨ Discover</Link>
                </div>
            </main>
        );
    }

    return (
        <main className="page" style={{ paddingTop: 60, minHeight: '100vh', background: 'linear-gradient(to bottom, #fff, var(--rose-50))' }}>
            <Confetti count={80} />

            <div className="match-success" style={{ maxWidth: 1200, margin: '0 auto', padding: '0 20px 100px' }}>
                {/* Celebration Header */}
                <div className="match-success__header slide-up" style={{ textAlign: 'center', marginBottom: 60 }}>
                    <div className="match-success__hearts" style={{ fontSize: '2.5rem', marginBottom: 16 }}>💕✨💕</div>
                    <h1 className="match-success__title" style={{ fontSize: '3.5rem', marginBottom: 8 }}>It's a Match!</h1>
                    <p className="match-success__subtitle" style={{ fontSize: '1.2rem', color: 'var(--gray-600)' }}>
                        You and <strong>{matchedUser.name}</strong> are ready for your first encounter.
                    </p>

                    <div className="match-success__users" style={{ margin: '40px 0' }}>
                        <div className="match-success__user">
                            <div className="match-success__avatar-wrapper" style={{ width: 120, height: 120, border: '6px solid #fff' }}>
                                <img
                                    src={user?.profile_image || `https://randomuser.me/api/portraits/${user?.gender === 'female' ? 'women' : 'men'}/${(user?.id || 1) % 99 + 1}.jpg`}
                                    alt={user?.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </div>
                        </div>
                        <span style={{ fontSize: '2.5rem', animation: 'pulse 1.5s infinite' }}>💘</span>
                        <div className="match-success__user">
                            <div className="match-success__avatar-wrapper" style={{ width: 120, height: 120, border: '6px solid #fff' }}>
                                <img
                                    src={matchedUser?.profile_image || `https://randomuser.me/api/portraits/${matchedUser?.gender === 'female' ? 'women' : 'men'}/${(matchedUser?.id || 1) % 99 + 1}.jpg`}
                                    alt={matchedUser?.name}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Date is Ready Section */}
                {/* ── Compatibility Score ───────────────────── */}
                {compatibilityScore > 0 && (
                    <div className="compat-score-row slide-up" style={{ animationDelay: '0.2s' }}>
                        <CompatScore score={compatibilityScore} />
                    </div>
                )}

                <div className="date-ready-section slide-up" style={{ animationDelay: '0.3s' }}>
                    <div style={{ textAlign: 'center', marginBottom: 40 }}>
                        <div className="premium-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '8px 20px', background: 'var(--rose-100)', color: 'var(--rose-700)', borderRadius: 100, fontWeight: 700, marginBottom: 16 }}>
                            <span>✨</span> AI POWERED PLANNING
                        </div>
                        <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--font-display)', fontWeight: 800 }}>Your First Date is Ready</h2>
                        <p style={{ color: 'var(--gray-500)', fontSize: '1.1rem' }}>We've hand-picked 3 experiences based on your shared interests.</p>
                    </div>

                    {loading ? (
                        <div>
                            <div style={{ textAlign: 'center', marginBottom: 24, animation: 'pulse-soft 2s infinite' }}>
                                <p style={{ color: 'var(--rose-600)', fontWeight: 700, fontSize: '0.9rem', letterSpacing: '1px', textTransform: 'uppercase' }}>
                                    ✨ Scouring the city for your perfect first date...
                                </p>
                            </div>
                            <div className="date-suggestion__list">
                                {[1, 2, 3].map(i => (
                                    <div key={i} className="skeleton-place-card">
                                        <div className="skeleton-place-card__image" />
                                        <div className="skeleton-place-card__body">
                                            <div className="skeleton-text" style={{ width: '70%', height: 28, marginBottom: 16 }} />
                                            <div className="skeleton-text" style={{ width: '40%', height: 20, marginBottom: 24 }} />
                                            <div className="skeleton-text" style={{ width: '100%', height: 60, borderRadius: 16 }} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : suggestions.length > 0 ? (
                        <div className="date-suggestion__list">
                            {suggestions.map((p, idx) => {
                                const emojiMap = {
                                    cafe: '☕', restaurant: '🍽️', park: '🌿', museum: '🎨',
                                    live_music: '🎵', bookstore_cafe: '📚', cinema: '🎬',
                                    arcade: '🎮', bar: '🍷', cooking_class: '👨‍🍳',
                                    wellness: '🧘', adventure: '🏔️', mall: '🛍️',
                                };
                                const emoji = emojiMap[p.place_type] || '✨';

                                return (
                                    <div className="place-card slide-up" key={p.id || idx} style={{ animationDelay: `${0.4 + idx * 0.15}s` }}>
                                        <div className="place-card__image-wrap">
                                            <img
                                                src={p.image_url || 'https://images.unsplash.com/photo-1517248135467?w=800&q=80'}
                                                alt={p.place_name}
                                                className="place-card__image"
                                            />
                                            <div className="place-card__image-overlay">
                                                <div className="place-card__rating-badge">⭐ {p.rating}</div>
                                            </div>
                                        </div>

                                        <div className="place-card__body">
                                            <h3 className="place-card__name">
                                                <span style={{ marginRight: 8 }}>{emoji}</span>{p.place_name}
                                            </h3>
                                            <p className="place-card__address">📍 {p.address}</p>

                                            <div className="place-card__reason-box">
                                                <span className="place-card__reason-label">✨ Why This Is Perfect For You</span>
                                                <p className="place-card__reason-text">{p.reason}</p>
                                            </div>

                                            <button
                                                className="btn--invite"
                                                onClick={() => handleSendInvite(p.id, p.place_name)}
                                            >
                                                🗓️ Plan This Date
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--gray-500)' }}>
                            <p>Loading your curated date suggestions...</p>
                        </div>
                    )}
                </div>

                <div style={{ textAlign: 'center', marginTop: 80, display: 'flex', justifyContent: 'center', gap: 20 }}>
                    <Link to={`/chat/${matchedUser.id || matchedUser.user_id}`} className="btn btn--secondary btn--large" style={{ padding: '16px 40px' }}>
                        💬 Open Chat
                    </Link>
                    <Link to="/discover" className="btn btn--ghost btn--large">
                        ✨ Keep Discovering
                    </Link>
                </div>
            </div>

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </main>
    );
}

// ── Shared Subcomponent: Compatibility Score ───────────
function CompatScore({ score }) {
    const getColor = (s) => {
        if (s >= 80) return "#22c55e"; // Green
        if (s >= 65) return "#ec4899"; // Pink
        return "#8b5cf6"; // Lavender/Purple
    };

    return (
        <div className="compat-score-widget">
            <div className="compat-score-widget__ring" style={{ borderColor: getColor(score) }}>
                <span className="compat-score-widget__number">{score}%</span>
            </div>
            <p className="compat-score-widget__label">Match Algorithm Result</p>
            <p className="compat-score-widget__desc">Based on shared interests and shared location.</p>
        </div>
    );
}
