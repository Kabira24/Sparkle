import { useNavigate } from "react-router-dom";

export default function Home() {
    const navigate = useNavigate();

    return (
        <main className="page home-page">
            {/* --- Hero Section: Side-by-side high impact --- */}
            <section className="hero-split">
                <div className="hero-split__content">
                    <div className="hero__badge">✨ Designed for real first dates</div>
                    <h1 className="hero__title hero__title--bold">
                        Stop Swiping. <br />
                        <span>Start Dating.</span>
                    </h1>
                    <p className="hero__tagline">
                        We match you based on your vibe and plan the perfect outing. No more endless small talk—just meaningful meetings.
                    </p>
                    <div className="hero__actions">
                        <button
                            className="btn btn--primary btn--large"
                            onClick={() => navigate("/signup")}
                        >
                            Find My First Date →
                        </button>
                    </div>
                </div>

                <div className="hero-split__visual">
                    <div className="visual-stack">
                        {/* Floating elements for depth */}
                        <div className="floating-card glass card-1">
                            <span>💖</span>
                            <div>
                                <p className="floating-card__title">New Match!</p>
                                <p className="floating-card__text">You and Sarah both love Sushi.</p>
                            </div>
                        </div>
                        <div className="floating-card glass card-2">
                            <span>🥂</span>
                            <div>
                                <p className="floating-card__title">Date Planned</p>
                                <p className="floating-card__text">7:00 PM @ Sake Central</p>
                            </div>
                        </div>
                        <img
                            src="https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&q=80&w=800"
                            alt="Modern App Experience"
                            className="hero-image"
                        />
                    </div>
                </div>
            </section>

            {/* --- How It Works: Clean & Purposeful --- */}
            <section className="how-section">
                <div className="container">
                    <h2 className="section-title">How It Works</h2>
                    <div className="how-grid">
                        <div className="how-card card--premium">
                            <div className="how-card__icon">✍️</div>
                            <h3>Tell us your vibe</h3>
                            <p>Pick your favorite foods and ideal activities. We use this to find real compatibility.</p>
                        </div>
                        <div className="how-card card--premium">
                            <div className="how-card__icon">💖</div>
                            <h3>Get matched</h3>
                            <p>Connect with people who share your interests and location in your city.</p>
                        </div>
                        <div className="how-card card--premium">
                            <div className="how-card__icon">🥂</div>
                            <h3>We plan the date</h3>
                            <p>We handle the venue and provide top-rated choices. No more "where should we go?"</p>
                        </div>
                    </div>
                </div>
            </section>
        </main>
    );
}
