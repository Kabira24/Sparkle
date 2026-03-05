// ============================================================
// My Matches Page — Modern Premium Redesign
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import Toast from "../components/Toast";

// Derive interest tags from a user's data
function getInterestTags(match) {
    const tags = [];
    if (match.favorite_food) tags.push({ emoji: "🍕", label: match.favorite_food });
    if (match.favorite_activity) tags.push({ emoji: "⚡", label: match.favorite_activity });
    if (match.location_city) tags.push({ emoji: "📍", label: match.location_city });
    return tags.slice(0, 3);
}

// Match percentage ring colour
function scoreColor(score) {
    if (score >= 75) return "linear-gradient(135deg, #22c55e, #16a34a)";
    if (score >= 50) return "linear-gradient(135deg, #FADADD, #e2a0ad)";
    return "linear-gradient(135deg, #E6E6FA, #a5b4fc)";
}

export default function MyMatches({ api, token }) {
    const navigate = useNavigate();
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const [selectedMatchForInvite, setSelectedMatchForInvite] = useState(null);

    const fetchMatches = async () => {
        try {
            const res = await fetch(`${api}/matches`, { headers: { Authorization: `Bearer ${token}` } });
            const data = await res.json();
            setMatches(data.matches || []);
        } catch {
            setToast({ message: "Failed to load matches.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMatches();
    }, [api, token]);

    const handleSendInvite = async () => {
        if (!selectedMatchForInvite) return;
        try {
            const res = await fetch(`${api}/matches/date-invite`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    match_id: selectedMatchForInvite.match_id,
                    suggestion_id: selectedMatchForInvite.suggested_id,
                    receiver_id: selectedMatchForInvite.user_id,
                }),
            });
            const data = await res.json();
            if (res.ok) {
                setToast({ message: "💌 Date invitation sent!", type: "success" });
                setSelectedMatchForInvite(null);
                fetchMatches(); // Refresh to show pending status if we implement that
            } else {
                setToast({ message: data.error || "Failed to send invite.", type: "error" });
            }
        } catch (err) {
            setToast({ message: "Network error sending invite.", type: "error" });
        }
    };

    const handleViewDateIdeas = async (match) => {
        try {
            const res = await fetch(`${api}/matches/date-suggestions/${match.match_id}`, {
                headers: { Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            navigate("/match-success", {
                state: {
                    matchedUser: { id: match.user_id, name: match.name, location_city: match.location_city },
                    suggestions: data.suggestions,
                    matchId: match.match_id,
                    compatibilityScore: match.compatibility_score,
                },
            });
        } catch {
            setToast({ message: "Failed to get date ideas.", type: "error" });
        }
    };

    // ── Skeleton ────────────────────────────────────────────────
    if (loading) {
        return (
            <main className="page" style={{ background: "radial-gradient(circle at top left, #FFF9FA 0%, #fff 100%)", paddingTop: 0 }}>
                <div className="matches-container">
                    <div className="matches-header">
                        <div className="skeleton-text" style={{ width: 280, height: 48, margin: "0 auto 16px" }} />
                        <div className="skeleton-text" style={{ width: 200, height: 24, margin: "0 auto" }} />
                    </div>
                    <div className="matches-grid">
                        {[1, 2, 3].map(i => (
                            <div key={i} className="skeleton-card-premium" style={{ height: 520, borderRadius: 32 }}>
                                <div style={{ display: "flex", justifyContent: "center", paddingTop: 32 }}>
                                    <div className="skeleton-image" style={{ width: 160, height: 160, borderRadius: "50%" }} />
                                </div>
                                <div style={{ padding: 32 }}>
                                    <div className="skeleton-text" style={{ width: "60%", height: 28, margin: "0 auto 12px" }} />
                                    <div className="skeleton-text" style={{ width: "40%", height: 20, margin: "0 auto 20px" }} />
                                    <div style={{ display: "flex", gap: 8, justifyContent: "center", marginBottom: 24 }}>
                                        {[1, 2, 3].map(j => <div key={j} className="skeleton-text" style={{ width: 80, height: 28, borderRadius: 999 }} />)}
                                    </div>
                                    <div className="skeleton-text" style={{ height: 52, borderRadius: 20 }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    // ── Page ────────────────────────────────────────────────────
    return (
        <main className="page" style={{ background: "radial-gradient(circle at top left, #FFF9FA 0%, #fff 100%)", paddingTop: 0, minHeight: "100vh" }}>
            {/* Background blobs */}
            <div className="bg-blob bg-blob--pink" />
            <div className="bg-blob bg-blob--blue" />

            <div className="matches-container">
                {/* Header */}
                <div className="matches-header">
                    <h1 className="matches-title">
                        {matches.length === 0 ? "No Matches Yet" : `${matches.length} Connection${matches.length !== 1 ? "s" : ""} 💕`}
                    </h1>
                    <p className="matches-subtitle">
                        {matches.length === 0
                            ? "Start discovering people near you"
                            : "Your perfect first date is just a click away"}
                    </p>
                </div>

                {/* Upcoming Date Banner */}
                {(() => {
                    const confirmed = matches.find(m => m.invite_status === "accepted");
                    if (!confirmed) return null;
                    return (
                        <div className="upcoming-date-banner slide-up" style={{ marginBottom: 60 }}>
                            <div className="upcoming-date-banner__badge">🗓️ YOUR UPCOMING DATE</div>
                            <h2 className="upcoming-date-banner__place">{confirmed.invite_place_name}</h2>
                            <p className="upcoming-date-banner__info">⭐ {confirmed.invite_rating} • 📍 {confirmed.invite_address}</p>
                            <p className="upcoming-date-banner__with">
                                With <strong>{confirmed.name}</strong> • Proposed by {confirmed.invite_sender_name}
                            </p>
                            <button
                                className="upcoming-date-banner__btn"
                                onClick={() => navigate(`/chat/${confirmed.user_id}`, { state: { matchedUser: confirmed } })}
                            >
                                💬 Message {confirmed.name}
                            </button>
                        </div>
                    );
                })()}

                {/* Empty State */}
                {matches.length === 0 ? (
                    <div className="discover__empty">
                        <div className="discover__empty-emoji">💫</div>
                        <h2 className="discover__empty-title">No Matches Yet</h2>
                        <p className="discover__empty-text">Start swiping to find your first match!</p>
                        <Link to="/discover" className="btn btn--primary" style={{ marginTop: 24 }}>
                            ✨ Start Discovering
                        </Link>
                    </div>
                ) : (
                    /* Match Cards Grid */
                    <div className="matches-grid">
                        {matches.map((match, idx) => {
                            const avatar = match.profile_image
                                || `https://randomuser.me/api/portraits/${match.gender === "female" ? "women" : "men"}/${(match.user_id * 17) % 99 + 1}.jpg`;
                            const score = match.compatibility_score || 0;
                            const tags = getInterestTags(match);
                            const hasDate = match.invite_status === "accepted";

                            return (
                                <div
                                    key={match.match_id}
                                    className="match-card-premium slide-up"
                                    style={{ animationDelay: `${idx * 0.1}s` }}
                                >
                                    {/* ── Avatar ──────────────────── */}
                                    <div className="match-card-premium__image-container">
                                        <img
                                            src={avatar}
                                            alt={match.name}
                                            className="match-card-premium__image"
                                        />
                                        {/* Match-% badge */}
                                        <div className="match-card-premium__score-badge" style={{ background: scoreColor(score) }}>
                                            {score}% Match
                                        </div>
                                    </div>

                                    {/* ── Content ─────────────────── */}
                                    <div className="match-card-premium__content">
                                        {/* Name + age */}
                                        <h2 className="match-card-premium__name">
                                            {match.name}
                                            {match.age && (
                                                <span className="match-card-premium__age">, {match.age}</span>
                                            )}
                                        </h2>

                                        {/* Interest tags */}
                                        {tags.length > 0 && (
                                            <div className="match-card-premium__tags">
                                                {tags.map((t, ti) => (
                                                    <span key={ti} className="interest-tag">
                                                        {t.emoji} {t.label}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        {/* Date CTA / Confirmed banner */}
                                        {hasDate ? (
                                            <div className="planned-date-banner">
                                                <p className="planned-date-banner__label">🗓️ DATE CONFIRMED</p>
                                                <h3 className="planned-date-banner__place">{match.invite_place_name}</h3>
                                                <p className="planned-date-banner__info">
                                                    ⭐ {match.invite_rating} · {match.invite_address}
                                                </p>
                                            </div>
                                        ) : match.suggested_place_name ? (
                                            <div className="perfect-first-date-section">
                                                <div className="perfect-date-badge">🌟 PERFECT FIRST DATE IDEA</div>
                                                <div className="perfect-date-suggestion">
                                                    <span className="perfect-date-suggestion__name">
                                                        {(() => {
                                                            const emojiMap = {
                                                                cafe: '☕', restaurant: '🍕', park: '🌳', museum: '🎨',
                                                                landmark: '🏛️', entertainment: '🎬', library: '📚',
                                                                bar: '🍷', arcade: '🎮', wellness: '🧘',
                                                            };
                                                            return emojiMap[match.suggested_place_type] || '✨';
                                                        })()} {match.suggested_place_name}
                                                    </span>
                                                    <p className="perfect-date-suggestion__reason">{match.suggested_reason}</p>
                                                </div>
                                                <button
                                                    className="btn-plan-date-suggestion"
                                                    onClick={() => setSelectedMatchForInvite(match)}
                                                >
                                                    🎯 Plan This Date
                                                </button>
                                            </div>
                                        ) : (
                                            <div className="date-ready-cta">
                                                <p className="date-ready-cta__text">✨ Your perfect first date is ready</p>
                                            </div>
                                        )}

                                        {/* Action buttons */}
                                        <div className="match-card-premium__actions-v2">
                                            <button
                                                className="btn-view-all-ideas"
                                                onClick={() => handleViewDateIdeas(match)}
                                            >
                                                🔍 View All Ideas
                                            </button>
                                            <button
                                                className="btn-chat-circle"
                                                title={`Chat with ${match.name}`}
                                                onClick={() => navigate(`/chat/${match.user_id}`, { state: { matchedUser: match } })}
                                            >
                                                💬
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── Date Invite Modal ─────────────────────── */}
            {selectedMatchForInvite && (
                <div className="modal-overlay" onClick={() => setSelectedMatchForInvite(null)}>
                    <div className="modal-content slide-up" onClick={e => e.stopPropagation()}>
                        <div className="modal-header">
                            <div className="modal-header__icon">🗓️</div>
                            <h2 className="modal-header__title">Plan Your First Date</h2>
                            <p className="modal-header__subtitle">Send a formal date invite to {selectedMatchForInvite.name}</p>
                            <button className="modal-close-btn" onClick={() => setSelectedMatchForInvite(null)}>×</button>
                        </div>

                        <div className="modal-body">
                            <div className="date-preview-card">
                                <div className="date-preview-card__venue">
                                    <span className="date-preview-card__emoji">
                                        {(() => {
                                            const emojiMap = {
                                                cafe: '☕', restaurant: '🍕', park: '🌳', museum: '🎨',
                                                landmark: '🏛️', entertainment: '🎬', library: '📚',
                                                bar: '🍷', arcade: '🎮', wellness: '🧘',
                                            };
                                            return emojiMap[selectedMatchForInvite.suggested_place_type] || '✨';
                                        })()}
                                    </span>
                                    <div>
                                        <h3 className="date-preview-card__name">{selectedMatchForInvite.suggested_place_name}</h3>
                                        <p className="date-preview-card__time">🕒 Suggested Time: <strong>{selectedMatchForInvite.suggested_time || 'Evening'}</strong></p>
                                    </div>
                                </div>
                                <p className="date-preview-card__desc">{selectedMatchForInvite.suggested_reason}</p>
                            </div>

                            <button className="btn btn--primary btn--full" onClick={handleSendInvite}>
                                💌 Send Date Invite
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {toast && (
                <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />
            )}
        </main>
    );
}
