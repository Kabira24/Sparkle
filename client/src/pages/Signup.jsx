// ============================================================
// Signup Page — With Hinge-style Prompt Picker
// ============================================================

import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

export default function Signup({ api, setToken }) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);
    const [form, setForm] = useState({
        name: "",
        email: "",
        password: "",
        gender: "",
        gender_preference: "",
        location_city: "",
        favorite_food: "",
        ideal_first_date: "",
        favorite_activity: "",
    });

    const update = (field) => (e) =>
        setForm((prev) => ({ ...prev, [field]: e.target.value }));

    const updatePrompt = (index, field) => (e) => {
        setSelectedPrompts((prev) => {
            const copy = [...prev];
            copy[index] = { ...copy[index], [field]: e.target.value };
            return copy;
        });
    };

    // Get prompts already selected (to avoid duplicates in other dropdowns)
    const getUsedPrompts = (currentIndex) =>
        selectedPrompts
            .filter((_, i) => i !== currentIndex)
            .map((p) => p.prompt)
            .filter(Boolean);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setToast(null);

        // No prompt validation needed here anymore

        try {
            // Step 1: Create account
            const res = await fetch(`${api}/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (!res.ok) {
                setToast({ message: data.error || "Signup failed.", type: "error" });
                return;
            }

            const token = data.token;

            // Redirect is handled below

            setToken(token);

            // --- Demo Mode: Intelligent Auto-Redirect ---
            if (data.demoMatchData) {
                navigate("/plan-date", {
                    state: {
                        ...data.demoMatchData
                    }
                });
            } else {
                navigate("/profile-prompts");
            }
        } catch {
            setToast({ message: "Network error. Is the server running?", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="page page--center">
            <div className="auth">
                <div className="card card--glass">
                    <div className="auth__header">
                        <span className="auth__emoji">💘</span>
                        <h1 className="auth__title">Create Account</h1>
                        <p className="auth__subtitle">Designed for real first dates.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        {/* --- Basic Info --- */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="signup-name">Your Name</label>
                            <input
                                id="signup-name"
                                className="form-input"
                                type="text"
                                placeholder="What should we call you?"
                                value={form.name}
                                onChange={update("name")}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="signup-email">Email</label>
                            <input
                                id="signup-email"
                                className="form-input"
                                type="email"
                                placeholder="you@example.com"
                                value={form.email}
                                onChange={update("email")}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="signup-password">Password</label>
                            <input
                                id="signup-password"
                                className="form-input"
                                type="password"
                                placeholder="At least 6 characters"
                                value={form.password}
                                onChange={update("password")}
                                required
                                minLength={6}
                            />
                        </div>

                        {/* --- Gender & Preference --- */}
                        <div className="form-row">
                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-gender">I am</label>
                                <select
                                    id="signup-gender"
                                    className="form-select"
                                    value={form.gender}
                                    onChange={update("gender")}
                                    required
                                >
                                    <option value="" disabled>Select…</option>
                                    <option value="male">Male</option>
                                    <option value="female">Female</option>
                                    <option value="other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label className="form-label" htmlFor="signup-preference">Looking for</label>
                                <select
                                    id="signup-preference"
                                    className="form-select"
                                    value={form.gender_preference}
                                    onChange={update("gender_preference")}
                                    required
                                >
                                    <option value="" disabled>Select…</option>
                                    <option value="male">Men</option>
                                    <option value="female">Women</option>
                                    <option value="other">Other</option>
                                    <option value="any">Everyone</option>
                                </select>
                            </div>
                        </div>

                        <div style={{ marginTop: 24 }}>
                            <p style={{ fontSize: '0.85rem', color: 'var(--gray-500)', textAlign: 'center', marginBottom: 20 }}>
                                Next: You'll set up your Hinge-style prompts! ✨
                            </p>
                        </div>

                        <button
                            type="submit"
                            className="btn btn--primary btn--full btn--large"
                            disabled={loading}
                            id="signup-submit"
                        >
                            {loading ? "Creating account…" : "Join Sparkle 💕"}
                        </button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: 20, color: "var(--gray-500)", fontSize: "0.9rem" }}>
                        Already have an account?{" "}
                        <Link to="/login" style={{ fontWeight: 600 }}>Log in</Link>
                    </p>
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
