// ============================================================
// Toast Component — Success & Error Messages
// ============================================================

import { useEffect } from "react";

export default function Toast({ message, type = "error", onClose, duration = 3500 }) {
    useEffect(() => {
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [onClose, duration]);

    if (!message) return null;

    return (
        <div className={`toast toast--${type}`}>
            {type === "error" ? "⚠️" : "✅"} {message}
        </div>
    );
}
