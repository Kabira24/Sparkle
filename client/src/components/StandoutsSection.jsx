import { useState, useEffect } from "react";

export default function StandoutsSection({ api, token, onLikeClick }) {
    const [standouts, setStandouts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStandouts = async () => {
            try {
                const res = await fetch(`${api}/users/standouts`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                setStandouts(data.users || []);
            } catch (err) {
                console.error("Failed to load standouts", err);
            } finally {
                setLoading(false);
            }
        };
        fetchStandouts();
    }, [api, token]);

    if (loading) {
        return (
            <section className="standouts-section skeleton-container">
                <div className="standouts-section__header">
                    <div className="skeleton-text" style={{ width: 180, height: 32 }} />
                    <div className="skeleton-text" style={{ width: 100, height: 28, borderRadius: 20 }} />
                </div>
                <div className="standouts-section__scroll">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="standout-card-premium skeleton-card-premium" style={{ width: 280, flexShrink: 0 }}>
                            <div className="skeleton-image" style={{ height: 380 }} />
                            <div className="skeleton-text" style={{ margin: '16px 16px 0 16px', height: 48 }} />
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (standouts.length === 0) return null;

    return (
        <section className="standouts-section slide-up">
            <div className="standouts-section__header">
                <h2 className="standouts-section__title">Today's Standouts</h2>
                <div className="standouts-section__badge">Daily Refresh ✨</div>
            </div>

            <div className="standouts-section__scroll">
                {standouts.map((user) => (
                    <div key={user.id} className="standout-card-wrapper">
                        <div className="standout-card-premium">
                            <div className="standout-card-premium__image-container">
                                <img
                                    src={user.profile_image || "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=400"}
                                    className="standout-card-premium__image"
                                    alt={user.name}
                                />
                                <div className="standout-card-premium__overlay">
                                    <h3 className="standout-card-premium__name">{user.name}</h3>
                                    {user.prompts?.[0] && (
                                        <p className="standout-card-premium__prompt">“{user.prompts[0].answer_text}”</p>
                                    )}
                                </div>
                            </div>
                            <button
                                className="standout-card-premium__btn"
                                onClick={(e) => onLikeClick(e, 'photo', null, 'their photo', user)}
                            >
                                🌹 Send Like
                            </button>
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}
