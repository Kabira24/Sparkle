// ============================================================
// Plan Your First Date — Ultra Premium Experience
// ============================================================

import { useLocation, Link } from "react-router-dom";
import { useState, useEffect } from "react";
import Toast from "../components/Toast";

export default function PlanDate({ api, cache, setCache }) {
    const location = useLocation();
    const { matchedUser, matchId, compatibilityScore, dateSuggestion } = location.state || {};
    const [suggestions, setSuggestions] = useState(cache?.[matchId] || []);
    const [loading, setLoading] = useState(!cache?.[matchId]);
    const [error, setError] = useState(null);
    const [toast, setToast] = useState(null);

    // Dynamic reason based on commonalities
    const getPlanningReason = () => {
        if (!dateSuggestion) return "Curated specifically for your unique shared energy.";

        const food = dateSuggestion.foodMatch ? dateSuggestion.sharedFood : null;
        const activity = dateSuggestion.activityMatch ? dateSuggestion.sharedActivity : null;

        if (food && activity) {
            return `Designed for your mutual love of ${food.toLowerCase()} and ${activity.toLowerCase()}.`;
        } else if (food) {
            return `Inspired by your shared passion for ${food.toLowerCase()} cuisine.`;
        } else if (activity) {
            return `Crafted around your joint interest in ${activity.toLowerCase()}.`;
        }
        return "Balanced perfectly with your individual vibes.";
    };

    // Intelligent Welcome for Auto-Match
    useEffect(() => {
        if (location.state?.isAutoMatch) {
            setToast({
                message: `✨ Match found! We've already picked out the best spots for you and ${matchedUser?.name || 'your match'}.`,
                type: "success"
            });
        }
    }, [location.state, matchedUser]);

    // Fetch the 3 stored date suggestions
    useEffect(() => {
        if (!matchId) return;

        // --- High-Performance Logic: Return cached results instantly ---
        if (cache && cache[matchId]) {
            console.log(`[PlanDate] ⚡ Cache Hit: Match ${matchId} suggestions loading from memory.`);
            setSuggestions(cache[matchId]);
            setLoading(false);
            return;
        }

        const fetchSuggestions = async () => {
            setLoading(true);
            setError(null);
            try {
                console.log(`[PlanDate] 📡 Network Fetch: Loading suggestions for Match ID: ${matchId}`);
                const res = await fetch(`${api}/matches/date-suggestions/${matchId}`, {
                    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
                });

                if (!res.ok) {
                    throw new Error(`Server returned ${res.status}: ${res.statusText}`);
                }

                const data = await res.json();

                if (data.suggestions && data.suggestions.length > 0) {
                    console.log(`[PlanDate] ✅ Proposals Loaded: ${data.suggestions.length} items`);
                    setSuggestions(data.suggestions);

                    // --- Update Global Cache ---
                    if (setCache) {
                        setCache(prev => ({ ...prev, [matchId]: data.suggestions }));
                    }
                } else {
                    console.warn(`[PlanDate] ⚠️ Empty suggested results for match ${matchId}`);
                }
            } catch (err) {
                console.error("Fetch plans error:", err);
                setError(err.message || "Failed to load date plans.");
                setToast({ message: "Failed to load date plans.", type: "error" });
            } finally {
                setLoading(false);
            }
        };

        fetchSuggestions();
    }, [matchId, api, cache, setCache]);

    const handleSendInvite = async (suggestion_id, placeName) => {
        try {
            const receiver_id = matchedUser?.id || matchedUser?.user_id;
            if (!receiver_id || !matchId) return;

            // 1. Save Formal Invite Record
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

            if (!resInvite.ok) throw new Error("Invite record failed");

            // 2. Chat Notification
            const resMsg = await fetch(`${api}/messages/${receiver_id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${localStorage.getItem("token")}`,
                },
                body: JSON.stringify({
                    message: `Hey! I just sent you a formal date invite for ${placeName}. Check it out! 🗓️📍`
                }),
            });

            if (!resMsg.ok) throw new Error("Message failed");

            setToast({
                message: `💌 Formal invite for ${placeName} sent!`,
                type: "success"
            });
        } catch (err) {
            console.error("PlanDate invite error:", err);
            setToast({ message: "Failed to send invitation record.", type: "error" });
        }
    };

    if (!matchId) {
        return (
            <main className="page page--center">
                <div className="discover__empty">
                    <div className="discover__empty-emoji">🗓️</div>
                    <h2 className="discover__empty-title">Ready for something special?</h2>
                    <p className="discover__empty-text">Connect with a match to start planning your first encounter.</p>
                    <Link to="/discover" className="btn btn--primary" style={{ marginTop: 24 }}>
                        ✨ Discover People
                    </Link>
                </div>
            </main>
        );
    }

    if (loading || (suggestions.length === 0 && !error)) {
        return (
            <main className="page skeleton-container" style={{ paddingTop: 80, background: 'var(--rose-50)' }}>
                <div className="date-suggestion">
                    <div className="date-suggestion__header">
                        <div className="skeleton-text" style={{ width: 400, height: 48, margin: '0 auto 16px auto' }} />
                        <div className="skeleton-text" style={{ width: 500, height: 24, margin: '0 auto' }} />
                    </div>

                    <div className="date-suggestion__list">
                        {[1, 2, 3].map((i) => (
                            <div className="place-card skeleton-card-premium" key={i}>
                                <div className="skeleton-image" style={{ height: 300 }} />
                                <div className="place-card__body">
                                    <div className="skeleton-text" style={{ height: 32, width: '70%', marginBottom: 16 }} />
                                    <div className="skeleton-text" style={{ height: 20, width: '40%', marginBottom: 24 }} />
                                    <div className="skeleton-text" style={{ height: 100, width: '100%', borderRadius: 12, marginBottom: 24 }} />
                                    <div className="skeleton-text" style={{ height: 48, width: '100%', borderRadius: 12 }} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </main>
        );
    }

    if (error) {
        return (
            <main className="page page--center">
                <div className="discover__empty">
                    <div className="discover__empty-emoji">⚠️</div>
                    <h2 className="discover__empty-title">Something went wrong</h2>
                    <p className="discover__empty-text">{error}</p>
                    <button onClick={() => window.location.reload()} className="btn btn--primary" style={{ marginTop: 24 }}>
                        🔄 Try Again
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="page" style={{ paddingTop: 80, background: 'var(--rose-50)' }}>
            <div className="date-suggestion">
                <div className="date-suggestion__header">
                    <span className="date-suggestion__emoji">🥂</span>
                    <h1 className="date-suggestion__title">The Perfect First Encounter</h1>

                    {compatibilityScore && (
                        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 20 }}>
                            <div className="score-badge" style={{ transform: 'scale(1.1)' }}>
                                <span className="score-label">Compatibility</span>
                                <span className="score-value">{compatibilityScore}%</span>
                            </div>
                        </div>
                    )}

                    <div className="planning-highlight slide-up">
                        <div style={{ fontSize: '2rem' }}>✨</div>
                        <p className="planning-highlight__text">
                            {getPlanningReason()}
                        </p>
                    </div>

                    <p className="date-suggestion__subtitle">
                        We've analyzed both your profiles to curate the top 3 experiences in {location.state?.city || matchedUser?.location_city || "your area"}.
                    </p>
                </div>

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
                            <div className="place-card slide-up" key={p.id || idx} style={{ animationDelay: `${idx * 0.15}s` }}>
                                {/* Large Hero Image */}
                                <div className="place-card__image-wrap">
                                    <img
                                        src={p.image_url || `https://images.unsplash.com/photo-1517248135467?auto=format&fit=crop&w=1200&q=80`}
                                        alt={p.place_name}
                                        className="place-card__image"
                                    />
                                    <div className="place-card__image-overlay">
                                        <div className="place-card__rating-badge">
                                            ⭐ {p.rating}
                                        </div>
                                    </div>
                                </div>

                                <div className="place-card__body">
                                    {/* Place Name */}
                                    <h2 className="place-card__name">
                                        <span style={{ marginRight: 8 }}>{emoji}</span>{p.place_name}
                                    </h2>

                                    {/* Address */}
                                    <p className="place-card__address">
                                        📍 {p.address}
                                    </p>

                                    {/* Why This Is Perfect Section */}
                                    <div className="place-card__reason-box">
                                        <span className="place-card__reason-label">✨ Why This Is Perfect For You</span>
                                        <p className="place-card__reason-text">
                                            {p.reason}
                                        </p>
                                    </div>

                                    {/* Send Date Invite CTA */}
                                    <div className="place-card__footer">
                                        <button
                                            className="btn--invite"
                                            onClick={() => handleSendInvite(p.id, p.place_name)}
                                        >
                                            💌 Send Date Invite
                                        </button>

                                        {p.maps_url && (
                                            <a
                                                href={p.maps_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="btn--maps"
                                            >
                                                🗺️ View on Google Maps
                                            </a>
                                        )}
                                    </div>
                                </div>
                            </div>
                        );
                    })}

                </div>

                <div style={{ marginTop: 80, textAlign: 'center' }}>
                    <Link to="/matches" className="btn btn--secondary btn--large">
                        💖 Back to My Matches
                    </Link>
                </div>
            </div>

            {toast && (
                <Toast
                    message={toast.message}
                    type={toast.type}
                    onClose={() => setToast(null)}
                />
            )}
        </main>
    );
}
