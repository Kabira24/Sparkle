import React from 'react';

const FEMALE_SAMPLES = ['1494790108377-be9c29b29330', '1524504388940-b1c1722653e1', '1531746020798-e6953c6e8e04', '1517841905240-472988babdf9'];
const MALE_SAMPLES = ['1500648767791-00dcc994a43e', '1539571696357-5a69c17a67c6', '1488161628813-f3023ced395c', '1506794778202-cad84cf45f1d'];

export default function ProfileCard({ profile, onLikeClick }) {
    if (!profile) return null;

    // Parse photo_urls or use hardcoded fallbacks
    let photos = [];
    try {
        photos = profile.photo_urls ? JSON.parse(profile.photo_urls) : [];
    } catch { photos = []; }

    const getPhoto = (index) => {
        // Core Logic: Prioritize the new profile_image column for the first photo
        if (index === 0 && profile.profile_image) return profile.profile_image;

        if (photos[index]) return photos[index];

        // Refined Fallbacks (using randomuser.me based on profile ID for uniqueness)
        const gender = profile.gender === 'female' ? 'women' : (profile.gender === 'male' ? 'men' : 'lego');
        const idSeed = (profile.id + index) % 99 + 1;
        return `https://randomuser.me/api/portraits/${gender}/${idSeed}.jpg`;
    };

    return (
        <div className="profile-feed" id={`profile-${profile.id}`}>
            {/* --- Section 1: Intro Photo & Name Overlay --- */}
            <section className="profile-section profile-section--photo first">
                <img src={getPhoto(0)} alt={profile.name} className="profile-section__image" />
                <div className="profile-section__overlay-info">
                    <h1 className="profile-section__name">{profile.name}</h1>
                    <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <div className="profile-section__location">📍 {profile.location_city || "Nearby"}</div>
                        {profile.lastActiveMinutes && (
                            <div className="demo-badge" style={{
                                background: profile.lastActiveMinutes < 10 ? '#dcfce7' : '#f3f4f6',
                                color: profile.lastActiveMinutes < 10 ? '#166534' : '#6b7280',
                                border: 'none',
                                margin: 0,
                                fontSize: '0.7rem'
                            }}>
                                {profile.lastActiveMinutes < 10 ? '● Active Now' : `Active ${profile.lastActiveMinutes}m ago`}
                            </div>
                        )}
                    </div>
                </div>
                <button
                    className="profile-section__like-btn"
                    onClick={(e) => onLikeClick(e, 'photo', null, 'their photo')}
                >
                    ❤️
                </button>
            </section>

            {/* --- Section 2: Vibe Tags --- */}
            <section className="profile-section profile-section--tags">
                <div className="tags-container">
                    <span className="pill pill--rose">🎂 {profile.age || "24"}</span>
                    {profile.favorite_food && <span className="pill pill--blue">🍕 {profile.favorite_food}</span>}
                    {profile.favorite_activity && <span className="pill pill--lavender">⚡ {profile.favorite_activity}</span>}
                </div>
            </section>

            {/* --- Alternating Prompts & Photos --- */}
            {(profile.prompts || []).map((p, i) => (
                <React.Fragment key={i}>
                    <section className="profile-section profile-section--prompt">
                        <p className="prompt-question">{p.prompt_text}</p>
                        <h2 className="prompt-answer">“{p.answer_text}”</h2>
                        <button
                            className="profile-section__like-btn"
                            onClick={(e) => onLikeClick(e, 'prompt', p.answer_id, p.answer_text)}
                        >
                            ❤️
                        </button>
                    </section>

                    <section className="profile-section profile-section--photo">
                        <img src={getPhoto(i + 1)} alt={`${profile.name} ${i + 2}`} className="profile-section__image" />
                        <button
                            className="profile-section__like-btn"
                            onClick={(e) => onLikeClick(e, 'photo', null, 'their photo')}
                        >
                            ❤️
                        </button>
                    </section>
                </React.Fragment>
            ))}

            {/* --- Final Section: Details --- */}
            <section className="profile-section profile-section--details">
                <p className="prompt-question">About me</p>
                <div className="details-grid">
                    <div className="detail-item">📏 5'8"</div>
                    <div className="detail-item">🍷 Sometimes</div>
                    <div className="detail-item">🚬 No</div>
                    {profile.ideal_first_date && (
                        <div className="detail-item detail-item--full">☕ Ideal date: {profile.ideal_first_date}</div>
                    )}
                </div>
                {profile.bio && (
                    <p className="profile-bio">"{profile.bio}"</p>
                )}
            </section>
        </div>
    );
}
