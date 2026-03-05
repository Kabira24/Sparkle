// ============================================================
// Likes You Page — People Who Liked You (Redesigned)
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

function getInterestTags(user) {
    const tags = [];
    if (user.favorite_food) tags.push({ emoji: "🍕", label: user.favorite_food });
    if (user.favorite_activity) tags.push({ emoji: "⚡", label: user.favorite_activity });
    if (user.location_city) tags.push({ emoji: "📍", label: user.location_city });
    return tags.slice(0, 3);
}

function PersonCard({ person, idx, onLikeBack }) {
    const avatar = person.profile_image
        || `https://randomuser.me/api/portraits/${person.gender === "female" ? "women" : "men"}/${(person.user_id * 17) % 99 + 1}.jpg`;
    const tags = getInterestTags(person);

    return (
        <div className="pcard slide-up" style={{ animationDelay: `${idx * 0.08}s` }}>
            {/* Avatar */}
            <div className="pcard__avatar-wrap">
                <img src={avatar} alt={person.name} className="pcard__avatar" />
                <div className="pcard__avatar-ring" />
            </div>

            {/* Content */}
            <div className="pcard__body">
                <h3 className="pcard__name">
                    {person.name}
                    {person.age && <span className="pcard__age">, {person.age}</span>}
                </h3>

                {tags.length > 0 && (
                    <div className="pcard__tags">
                        {tags.map((t, i) => (
                            <span key={i} className="pcard__tag">{t.emoji} {t.label}</span>
                        ))}
                    </div>
                )}

                {person.bio && (
                    <p className="pcard__bio">"{person.bio}"</p>
                )}

                <div className="pcard__actions">
                    <button
                        className="pcard__btn pcard__btn--like"
                        onClick={() => onLikeBack(person.user_id)}
                    >
                        💖 Like Back
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function LikesYou({ api, token }) {
    const navigate = useNavigate();
    const [likes, setLikes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    useEffect(() => {
        fetch(`${api}/matches/likes-you`, { headers: { Authorization: `Bearer ${token}` } })
            .then(r => r.json())
            .then(d => setLikes(d.likes || []))
            .catch(() => setToast({ message: "Failed to load likes.", type: "error" }))
            .finally(() => setLoading(false));
    }, [api, token]);

    const handleLikeBack = async (targetId) => {
        try {
            const res = await fetch(`${api}/matches/like/${targetId}`, {
                method: "POST",
                headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
            });
            const data = await res.json();
            if (data.matched) {
                setToast({ message: "🎉 It's a match! Check your matches.", type: "success" });
                setLikes(prev => prev.filter(l => l.user_id !== targetId));
            } else {
                setToast({ message: "💖 Liked!", type: "success" });
                setLikes(prev => prev.filter(l => l.user_id !== targetId));
            }
        } catch {
            setToast({ message: "Action failed.", type: "error" });
        }
    };

    return (
        <main className="ppage">
            {/* Blobs */}
            <div className="bg-blob bg-blob--pink" />
            <div className="bg-blob bg-blob--blue" />

            {/* Header */}
            <div className="ppage__header slide-up">
                <div className="ppage__badge">💌 New Admirers</div>
                <h1 className="ppage__title">
                    {loading ? "Loading…" : likes.length > 0
                        ? `${likes.length} People Like You`
                        : "No Likes Yet"}
                </h1>
                <p className="ppage__subtitle">
                    {likes.length > 0
                        ? "Like them back to start a conversation!"
                        : "Keep discovering — someone is about to find you."}
                </p>
            </div>

            {/* Grid */}
            {loading ? (
                <div className="ppage__grid">
                    {[1, 2, 3, 4, 5, 6].map(i => (
                        <div key={i} className="skeleton-card-premium pcard-skeleton">
                            <div className="skeleton-image" style={{ width: 120, height: 120, borderRadius: "50%", margin: "0 auto 20px" }} />
                            <div className="skeleton-text" style={{ width: "60%", height: 24, margin: "0 auto 12px" }} />
                            <div className="skeleton-text" style={{ width: "80%", height: 16, margin: "0 auto 20px" }} />
                            <div className="skeleton-text" style={{ height: 48, borderRadius: 14 }} />
                        </div>
                    ))}
                </div>
            ) : likes.length === 0 ? (
                <div className="discover__empty slide-up" style={{ marginTop: 60 }}>
                    <div className="discover__empty-emoji">✨</div>
                    <h2 className="discover__empty-title">Ready for Sparks?</h2>
                    <p className="discover__empty-text">The more you discover, the more chances you have to be found.</p>
                    <button onClick={() => navigate("/discover")} className="btn btn--primary" style={{ marginTop: 32 }}>
                        Start Exploring
                    </button>
                </div>
            ) : (
                <div className="ppage__grid">
                    {likes.map((like, idx) => (
                        <PersonCard key={like.user_id} person={like} idx={idx} onLikeBack={handleLikeBack} />
                    ))}
                </div>
            )}

            {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
        </main>
    );
}
