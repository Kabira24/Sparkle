// ============================================================
// Discover Page — Swipe Through Profiles
// ============================================================

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";
import ProfileCard from "../components/ProfileCard";
import StandoutsSection from "../components/StandoutsSection";

export default function Discover({ api, token, user }) {
    const navigate = useNavigate();
    const [profiles, setProfiles] = useState([]);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [animClass, setAnimClass] = useState("card-enter");
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);

    // --- Like Dialog State ---
    const [likeItem, setLikeItem] = useState(null); // { type, id, text }
    const [comment, setComment] = useState("");

    // --- Stats State ---
    const [stats, setStats] = useState({ likesCount: 0, matchesCount: 0, suggestionsCount: 0 });
    const [invites, setInvites] = useState([]);

    // Fetch compatible users, stats and invites
    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch profiles
                const res = await fetch(`${api}/users/discover`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                setProfiles(data.users || []);

                // Fetch Stats
                const statsRes = await fetch(`${api}/users/stats`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const statsData = await statsRes.json();
                setStats(statsData);

                // Fetch Date Invitations (if we have a user)
                if (user?.id) {
                    const invitesRes = await fetch(`${api}/matches/date-invites/${user.id}`, {
                        headers: { Authorization: `Bearer ${token}` },
                    });
                    const invitesData = await invitesRes.json();
                    setInvites(invitesData.invites || []);
                }
            } catch {
                setToast({ message: "Failed to load dashboard data.", type: "error" });
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [api, token, user]);

    const handleInviteResponse = async (inviteId, response) => {
        try {
            const res = await fetch(`${api}/matches/date-invite/respond`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify({ invite_id: inviteId, response }),
            });

            if (!res.ok) throw new Error("Response failed");

            setToast({
                message: response === 'accepted' ? "✨ Date invitation accepted!" : "Invitation declined.",
                type: response === 'accepted' ? "success" : "info"
            });

            // Remove the invite from the local state
            setInvites(prev => prev.filter(inv => inv.invite_id !== inviteId));
        } catch (err) {
            console.error("Invite response error:", err);
            setToast({ message: "Failed to respond to invitation.", type: "error" });
        }
    };

    const currentProfile = profiles[currentIndex];

    const goToNext = (direction) => {
        setAnimClass(direction === "right" ? "card-exit-right" : "card-exit-left");
        setLikeItem(null);
        setComment("");

        setTimeout(() => {
            setCurrentIndex((prev) => prev + 1);
            setAnimClass("card-enter");
        }, 350);
    };

    const handleLike = async (e, customData = null, profileOverride = null) => {
        if (e) e.stopPropagation();
        const profile = profileOverride || currentProfile;
        if (!profile) return;

        const payload = customData || { prompt_answer_id: null, comment: null };

        try {
            const res = await fetch(`${api}/matches/like/${profile.id}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json();

            if (res.status === 409) {
                setToast({ message: "You already liked this user!", type: "error" });
                if (!profileOverride) goToNext("right");
                return;
            }

            if (data.matched) {
                navigate("/match-success", {
                    state: {
                        matchedUser: profile,
                        dateSuggestion: data.dateSuggestion,
                        compatibilityScore: data.compatibilityScore,
                        conversationStarters: data.conversationStarters,
                        matchId: data.matchId,
                    },
                });
                return;
            }

            setToast({ message: payload.comment ? "💖 Sent with your note!" : "💖 Like sent!", type: "success" });
        } catch {
            setToast({ message: "Failed to send like.", type: "error" });
        }

        if (!profileOverride) goToNext("right");
        if (likeItem) setLikeItem(null);
    };

    const handleSkip = () => {
        goToNext("left");
    };

    const openLikeDialog = (e, type, id, text, profileOverride = null) => {
        e.stopPropagation();
        setLikeItem({ type, id, text, profileOverride });
    };

    // Loading state
    if (loading) {
        return (
            <main className="page page--center skeleton-container">
                <div className="discover">
                    <div className="discover__header">
                        <div className="skeleton-text" style={{ width: 240, height: 40, margin: '0 auto 12px auto' }} />
                        <div className="skeleton-text" style={{ width: 140, height: 24, margin: '0 auto' }} />
                    </div>
                    <div className="discover__content skeleton-card-premium">
                        <div className="profile-section profile-section--photo skeleton-image" style={{ height: 400 }} />
                        <div className="profile-section profile-section--prompt">
                            <div className="skeleton-text" style={{ width: '30%', height: 20, marginBottom: 16 }} />
                            <div className="skeleton-text" style={{ width: '85%', height: 32, marginBottom: 8 }} />
                            <div className="skeleton-text" style={{ width: '60%', height: 32 }} />
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    // No more profiles
    if (!currentProfile || currentIndex >= profiles.length) {
        return (
            <main className="page page--center">
                <div className="discover__empty">
                    <div className="discover__empty-emoji">🌈</div>
                    <h2 className="discover__empty-title">No More Profiles</h2>
                    <p className="discover__empty-text">
                        You've seen everyone for now. Check back later for new people!
                    </p>
                    <button
                        className="btn btn--secondary"
                        style={{ marginTop: 24 }}
                        onClick={() => { setCurrentIndex(0); setLoading(true); window.location.reload(); }}
                    >
                        🔄 Refresh
                    </button>
                </div>
            </main>
        );
    }

    return (
        <main className="page discover-page" style={{ paddingBottom: 150 }}>
            {/* Stats floating at the top */}
            <div className="discover__stats-banner glass">
                <div className="demo-badge">❤️ {stats.likesCount}+ Likes</div>
                <div className="demo-badge">💕 {stats.matchesCount} Matches</div>
                <div className="demo-badge">🗓️ {stats.suggestionsCount} Dates</div>
                <div className="demo-badge" style={{ color: '#22c55e', borderColor: '#bcf2d1' }}>🟢 {stats.onlineCount} Online</div>
            </div>

            {/* --- NEW: Date Invitations Section --- */}
            {invites.length > 0 && (
                <section className="invites-section slide-up">
                    <h2 className="section-title">✨ Date Invitations</h2>
                    <div className="invites-scroll">
                        {invites.map((invite) => (
                            <div key={invite.invite_id} className="invite-card glass">
                                <img src={invite.image_url} alt={invite.place_name} className="invite-card__img" />
                                <div className="invite-card__body">
                                    <div className="invite-card__sender">
                                        <img src={invite.sender_profile_image} alt={invite.sender_name} className="invite-card__avatar" />
                                        <span><strong>{invite.sender_name}</strong> invited you to:</span>
                                    </div>
                                    <h3 className="invite-card__place">{invite.place_name}</h3>
                                    <p className="invite-card__addr">📍 {invite.address}</p>
                                    <div className="invite-card__actions">
                                        <button
                                            className="btn btn--primary btn--sm"
                                            style={{ padding: '8px 16px', fontSize: '0.8rem' }}
                                            onClick={() => handleInviteResponse(invite.invite_id, 'accepted')}
                                        >
                                            Accept
                                        </button>
                                        <button
                                            className="btn btn--ghost btn--sm"
                                            style={{ padding: '8px 16px', fontSize: '0.8rem', color: 'var(--gray-400)' }}
                                            onClick={() => handleInviteResponse(invite.invite_id, 'declined')}
                                        >
                                            Decline
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <StandoutsSection
                api={api}
                token={token}
                onLikeClick={openLikeDialog}
            />

            <div className={`discover__feed ${currentIndex % 2 === 0 ? 'slide-up' : 'slide-up-alt'}`} key={currentProfile.id}>
                <ProfileCard
                    profile={currentProfile}
                    onLikeClick={openLikeDialog}
                />

                {/* --- Like Dialog Overlay (Premium Glass) --- */}
                {likeItem && (
                    <div className="like-overlay glass">
                        <div className="like-dialog card--premium">
                            <div className="like-dialog__header">
                                <p className="like-dialog__label">Liking {likeItem.type === 'prompt' ? 'their answer:' : 'their photo'}</p>
                                {likeItem.type === 'prompt' && (
                                    <p className="like-dialog__quote">"{likeItem.text}"</p>
                                )}
                            </div>
                            <textarea
                                className="form-input like-dialog__input"
                                placeholder="Add an optional comment..."
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                maxLength={200}
                                autoFocus
                            />
                            <div className="like-dialog__actions">
                                <button className="btn btn--secondary" onClick={() => setLikeItem(null)}>Cancel</button>
                                <button
                                    className="btn btn--primary"
                                    onClick={(e) => handleLike(e, { prompt_answer_id: likeItem.id, comment }, likeItem.profileOverride)}
                                >
                                    Send Like 💖
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Floating Interaction Bar */}
            <div className="discover__footer">
                <button
                    className="btn--skip"
                    onClick={handleSkip}
                    title="Skip"
                    id="discover-skip"
                >
                    ✕
                </button>
                <button
                    className="btn--like"
                    onClick={(e) => handleLike(e)}
                    title="Like"
                    id="discover-like"
                >
                    ♥
                </button>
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
