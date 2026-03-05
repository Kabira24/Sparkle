import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Toast from "../components/Toast";

export default function ProfilePrompts({ api, token }) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [fetching, setFetching] = useState(true);
    const [toast, setToast] = useState(null);
    const [allPrompts, setAllPrompts] = useState([]);
    const [selectedPrompts, setSelectedPrompts] = useState([
        { prompt_id: "", answer: "" },
        { prompt_id: "", answer: "" },
        { prompt_id: "", answer: "" },
    ]);

    // Fetch available prompts
    useEffect(() => {
        fetch(`${api}/prompts/list`)
            .then((r) => r.json())
            .then((data) => {
                setAllPrompts(data.prompts || []);
                setFetching(false);
            })
            .catch(() => setFetching(false));

        // Load existing prompts if any
        if (token) {
            fetch(`${api}/prompts/me`, {
                headers: { Authorization: `Bearer ${token}` }
            })
                .then(res => res.json())
                .then(data => {
                    if (data.prompts && data.prompts.length > 0) {
                        const formatted = [
                            { prompt_id: "", answer: "" },
                            { prompt_id: "", answer: "" },
                            { prompt_id: "", answer: "" }
                        ];
                        data.prompts.forEach((p, i) => {
                            if (i < 3) {
                                formatted[i] = { prompt_id: p.prompt_id.toString(), answer: p.answer_text };
                            }
                        });
                        setSelectedPrompts(formatted);
                    }
                })
                .catch(() => { });
        }
    }, [api, token]);

    const updatePrompt = (index, field) => (e) => {
        setSelectedPrompts((prev) => {
            const copy = [...prev];
            copy[index] = { ...copy[index], [field]: e.target.value };
            return copy;
        });
    };

    const getUsedPrompts = (currentIndex) =>
        selectedPrompts
            .filter((_, i) => i !== currentIndex)
            .map((p) => p.prompt_id)
            .filter(Boolean);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const filledPrompts = selectedPrompts.filter(
            (p) => p.prompt_id && p.answer.trim()
        );

        if (filledPrompts.length !== 3) {
            setToast({ message: "Please complete all 3 prompts!", type: "error" });
            return;
        }

        setLoading(true);
        try {
            const res = await fetch(`${api}/prompts`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ prompts: filledPrompts.map(p => ({ prompt_id: parseInt(p.prompt_id), answer: p.answer })) }),
            });

            if (!res.ok) {
                const data = await res.json();
                setToast({ message: data.error || "Failed to save prompts.", type: "error" });
                return;
            }

            setToast({ message: "Profile prompts updated! ✨", type: "success" });
            setTimeout(() => navigate("/discover"), 1500);
        } catch {
            setToast({ message: "Network error.", type: "error" });
        } finally {
            setLoading(false);
        }
    };

    if (fetching) return <div className="page page--center">Loading...</div>;

    return (
        <main className="page page--center">
            <div className="auth" style={{ maxWidth: 600 }}>
                <div className="card card--glass">
                    <div className="auth__header">
                        <span className="auth__emoji">✍️</span>
                        <h1 className="auth__title">Your Story</h1>
                        <p className="auth__subtitle">Answer 3 prompts to show off your personality</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <div className="form-section">
                            <p className="form-section__subtitle" style={{ textAlign: 'center', marginBottom: 24 }}>
                                Choose prompts that making starting a conversation easy and fun!
                            </p>
                        </div>

                        {selectedPrompts.map((sp, index) => {
                            const usedPrompts = getUsedPrompts(index);
                            return (
                                <div className="prompt-picker" key={index} style={{ marginBottom: 32 }}>
                                    <div className="prompt-picker__number">{index + 1}</div>
                                    <div className="prompt-picker__fields">
                                        <select
                                            className="form-select prompt-picker__select"
                                            value={sp.prompt_id}
                                            onChange={updatePrompt(index, "prompt_id")}
                                            required
                                        >
                                            <option value="">Select a flirty prompt…</option>
                                            {allPrompts
                                                .filter((p) => !usedPrompts.includes(p.id.toString()))
                                                .map((p) => (
                                                    <option key={p.id} value={p.id}>{p.question}</option>
                                                ))}
                                        </select>

                                        <textarea
                                            className="form-input prompt-picker__answer"
                                            placeholder="Write your answer here..."
                                            value={sp.answer}
                                            onChange={updatePrompt(index, "answer")}
                                            required
                                            maxLength={500}
                                            rows={2}
                                            style={{
                                                border: sp.answer.trim() ? '2px solid var(--pink-200)' : '2px solid var(--gray-200)',
                                                opacity: sp.prompt_id ? 1 : 0.5,
                                                pointerEvents: sp.prompt_id ? 'auto' : 'none'
                                            }}
                                        />
                                        {sp.answer.trim() && (
                                            <div style={{ fontSize: '0.75rem', color: 'var(--pink-500)', marginTop: 4, textAlign: 'right', fontWeight: 600 }}>
                                                Looking good! ✨
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}

                        <button
                            type="submit"
                            className="btn btn--primary btn--full btn--large"
                            disabled={loading}
                        >
                            {loading ? "Saving..." : "Save & Explore 💖"}
                        </button>
                    </form>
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
