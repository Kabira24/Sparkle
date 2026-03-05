// ============================================================
// Standouts Page — Premium Profiles (Redesigned)
// ============================================================

import { useState, useEffect } from "react";
import Toast from "../components/Toast";

function getInterestTags(user) {
    const tags = [];
    if (user.favorite_food) tags.push({ emoji: "🍕", label: user.favorite_food });
    if (user.favorite_activity) tags.push({ emoji: "⚡", label: user.favorite_activity });
    if (user.location_city) tags.push({ emoji: "📍", label: user.location_city });
    return tags.slice(0, 3);
}

function StandoutCard({ profile, idx, onLike }) {
    const avatar = profile.profile_image
        || `https://randomuser.me/api/portraits/${profile.gender === "female" ? "women" : "men"}/${(profile.id * 17) % 99 + 1}.jpg`;
    const tags = getInterestTags(profile);

    return (
        <div className="scard slide-up" style={{ animationDelay: `${idx * 0.1}s` }}>
            {/* ⭐ Star badge */}
            <div className="scard__star-badge">⭐ Standout</div>

            {/* Full-bleed hero image */}
            <div className="scard__image-wrap">
                <img src={avatar} alt={profile.name} className="scard__image" />
                <div className="scard__gradient-overlay" />
                {/* Name overlay on photo */}
                <div className="scard__photo-label">
                    <span className="scard__name">
                        {profile.name}{profile.age && <span className="scard__age">, {profile.age}</span>}
                    </span>
                    {profile.location_city && (
                        <span className="scard__city">📍 {profile.location_city}</span>
                    )}
                </div>
            </div>

            {/* Body */}
            <div className="scard__body">
                {/* Interest tags */}
                {tags.length > 0 && (
                    <div className="scard__tags">
                        {tags.map((t, i) => (
                            <span key={i} className="scard__tag">{t.emoji} {t.label}</span>
                        ))}
                    </div>
                )}

                {/* Prompt snippet */}
                {profile.prompts?.[0] && (
                    <div className="scard__prompt-box">
                        <span className="scard__prompt-q">{profile.prompts[0].prompt_text}</span>
                        <p className="scard__prompt-a">"{profile.prompts[0].answer_text}"</p>
                    </div>
                )}

                {/* Actions */}
                <div className="scard__actions">
                    <button className="scard__btn scard__btn--like" onClick={() => onLike(profile.id)}>
                        🌹 Send Rose
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function Standouts({ api, token }) {
    const [profiles, setProfiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        fetch(`${api}/users/standouts`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(d => setProfiles(d.users || []))
            .catch(() => setToast({ message: "Failed to load Standouts.", type: "error" }))
            .finally(() => setLoading(false));
    }, [api, token]);

    const handleLike = async (targetId) => {
        try {
            const res = await fetch(`${api}/matches/like/${targetId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.matched) {
                setToast({ message: "🎉 It's a match!", type: "success" });
            } else {
                setToast({ message: "🌹 Rose sent!", type: "success" });
            }
        } catch {
            setToast({ message: "Action failed.", type: "error" });
        }
    };

    return (
        <main className="spage">
            {/* Blobs */}
            <div className="bg-blob bg-blob--pink" />
            <div className="bg-blob bg-blob--blue" />

            {/* Header */}
            <div className="spage__header slide-up">
                <div className="spage__badge">⭐ Daily Picks</div>
                <h1 className="spage__title">Standouts</h1>
                <p className="spage__subtitle">
                    Most liked & active profiles in your area — refreshed every 24 hrs
                </p>
            </div>

            {/* Cards */}
            {loading ? (
                <div className="spage__grid">
                    {[1, 2, 3, 4, 5].map(i => (
                        <div key={i} className="skeleton-card-premium" style={{ borderRadius: 28, overflow: "hidden" }}>
                            <div className="skeleton-image" style={{ height: 280 }} />
                            <div style={{ padding: 24 }}>
                                <div className="skeleton-text" style={{ width: "70%", height: 26, marginBottom: 12 }} />
                                <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
                                    {[1, 2, 3].map(j => <div key={j} className="skeleton-text" style={{ width: 80, height: 28, borderRadius: 999 }} />)}
                                </div>
                                <div className="skeleton-text" style={{ height: 52, borderRadius: 14 }} />
                            </div>
                        </div>
                    ))}
                </div>
            ) : profiles.length === 0 ? (
                <div className="discover__empty slide-up" style={{ marginTop: 60 }}>
                    <div className="discover__empty-emoji">🌟</div>
                    <h2 className="discover__empty-title">Check Back Later</h2>
                    <p className="discover__empty-text">Standouts refresh every 24 hours.</p>
                </div>
            ) : (
                <div className="spage__grid">
                    {profiles.map((profile, idx) => (
                        <StandoutCard
                            key={profile.id}
                            profile={profile}
                            idx={idx}
                            onLike={handleLike}
                        />
                    ))}
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </main>
    );
}
