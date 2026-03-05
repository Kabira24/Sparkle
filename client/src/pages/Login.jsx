// ============================================================
// Login Page
// ============================================================

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

export default function Login({ api, setToken }) {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [toast, setToast] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setToast(null);

        try {
            const res = await fetch(`${api}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();

            if (!res.ok) {
                setToast({ message: data.error || "Login failed.", type: "error" });
                return;
            }

            setToken(data.token);

            // --- Demo Mode: Intelligent Auto-Redirect ---
            if (data.demoMatchData) {
                navigate("/plan-date", {
                    state: {
                        ...data.demoMatchData
                    }
                });
            } else {
                navigate("/discover");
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
                        <span className="auth__emoji">💕</span>
                        <h1 className="auth__title">Welcome Back</h1>
                        <p className="auth__subtitle">Designed for real first dates.</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-email">Email</label>
                            <input
                                id="login-email"
                                className="form-input"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label className="form-label" htmlFor="login-password">Password</label>
                            <input
                                id="login-password"
                                className="form-input"
                                type="password"
                                placeholder="Enter your password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn--primary btn--full btn--large"
                            disabled={loading}
                            id="login-submit"
                        >
                            {loading ? "Logging in…" : "Log In ✨"}
                        </button>
                    </form>

                    <p style={{ textAlign: "center", marginTop: 20, color: "var(--gray-500)", fontSize: "0.9rem" }}>
                        New to Sparkle?{" "}
                        <Link to="/signup" style={{ fontWeight: 600 }}>Create an account</Link>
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
