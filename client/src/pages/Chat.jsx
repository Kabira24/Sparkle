// ============================================================
// Chat Page — Real-time Conversation
// ============================================================

import { useState, useEffect, useRef } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import Toast from "../components/Toast";

export default function Chat({ api, token, user }) {
    const { userId } = useParams();
    const location = useLocation();
    const { matchedUser } = location.state || {};

    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [loading, setLoading] = useState(true);
    const [toast, setToast] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const fetchMessages = async () => {
            try {
                const res = await fetch(`${api}/messages/${userId}`, {
                    headers: { Authorization: `Bearer ${token}` },
                });
                const data = await res.json();
                setMessages(data.messages || []);
                scrollToBottom();
            } catch (err) {
                console.error("Fetch messages error:", err);
                setToast({ message: "Failed to load conversation.", type: "error" });
            } finally {
                setLoading(false);
            }
        };

        if (userId) fetchMessages();

        // Poll for new messages every 3 seconds for a "real-time" feel without WebSockets
        const interval = setInterval(fetchMessages, 3000);
        return () => clearInterval(interval);
    }, [api, token, userId]);

    useEffect(scrollToBottom, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            const res = await fetch(`${api}/messages/${userId}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({ message: newMessage }),
            });

            if (!res.ok) throw new Error("Failed to send");

            const data = await res.json();
            setMessages([...messages, data.data]);
            setNewMessage("");
            scrollToBottom();
        } catch (err) {
            setToast({ message: "Failed to send message.", type: "error" });
        }
    };

    return (
        <main className="page chat-page" style={{ background: 'var(--white)' }}>
            <div className="chat-container">
                <header className="chat-header slide-up">
                    <Link to="/matches" className="chat-back">✕</Link>
                    <div className="chat-user-info">
                        <img
                            src={matchedUser?.profile_image || "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=80&q=80"}
                            className="chat-avatar-mini"
                            alt={matchedUser?.name}
                        />
                        <h2 className="chat-user-name">{matchedUser?.name || "Your Match"}</h2>
                    </div>
                </header>

                <div className="chat-messages">
                    {loading && messages.length === 0 ? (
                        <p className="chat-status shimmer" style={{ height: 40, width: 200, borderRadius: 20, alignSelf: 'center' }}></p>
                    ) : messages.length === 0 ? (
                        <div className="chat-empty slide-up">
                            <div className="chat-empty-emoji">👋</div>
                            <p>Say hello to {matchedUser?.name || "your match"}!</p>
                            <p className="chat-empty-hint">Start with their favorite {matchedUser?.favorite_food || "food"}!</p>
                        </div>
                    ) : (
                        messages.map((msg, idx) => {
                            const isMe = msg.sender_id === user?.id;
                            const fallbackMe = "https://images.unsplash.com/photo-1599566150163-29194dcaad36?auto=format&fit=crop&w=80&q=80";
                            const fallbackOther = "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=80&q=80";
                            const senderAvatar = msg.sender_avatar || (isMe ? (user?.profile_image || fallbackMe) : (matchedUser?.profile_image || fallbackOther));

                            return (
                                <div
                                    key={msg.id || idx}
                                    className={`message-row ${isMe ? "message-row--sent" : "message-row--received"} slide-up`}
                                    style={{ animationDelay: `${idx * 0.05}s` }}
                                >
                                    <div className="message-avatar-container">
                                        <img src={senderAvatar} alt={msg.sender_name} className="message-avatar" />
                                    </div>
                                    <div className={`message-bubble ${isMe ? "message-bubble--sent" : "message-bubble--received"}`}>
                                        <p className="message-text">{msg.message}</p>
                                        <span className="message-time">
                                            {new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                    <div ref={messagesEndRef} />
                </div>

                <form className="chat-input-area" onSubmit={handleSendMessage}>
                    <div className="chat-input-wrapper">
                        <input
                            type="text"
                            placeholder="Type a message..."
                            className="chat-input"
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            disabled={loading}
                        />
                    </div>
                    <button type="submit" className="chat-send-btn" disabled={!newMessage.trim() || loading}>
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M2.01 21L23 12L2.01 3L2 10L17 12L2 14L2.01 21Z" fill="currentColor" />
                        </svg>
                    </button>
                </form>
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
