// ============================================================
// Confetti Component — Celebration Effect
// ============================================================

import { useEffect, useState } from "react";

const COLORS = ["#FF6B9D", "#FF4081", "#64B5F6", "#42A5F5", "#FFD54F", "#FF8A80", "#B388FF", "#84FFFF"];

function randomBetween(a, b) {
    return Math.random() * (b - a) + a;
}

export default function Confetti({ count = 50 }) {
    const [pieces, setPieces] = useState([]);

    useEffect(() => {
        const generated = Array.from({ length: count }, (_, i) => ({
            id: i,
            left: `${randomBetween(0, 100)}%`,
            color: COLORS[Math.floor(Math.random() * COLORS.length)],
            duration: `${randomBetween(2, 4.5)}s`,
            delay: `${randomBetween(0, 1.5)}s`,
            size: `${randomBetween(6, 12)}px`,
            rotation: `${randomBetween(0, 360)}deg`,
        }));
        setPieces(generated);
    }, [count]);

    return (
        <div className="confetti-container">
            {pieces.map((p) => (
                <div
                    key={p.id}
                    className="confetti"
                    style={{
                        left: p.left,
                        backgroundColor: p.color,
                        width: p.size,
                        height: p.size,
                        animationDuration: p.duration,
                        animationDelay: p.delay,
                        transform: `rotate(${p.rotation})`,
                    }}
                />
            ))}
        </div>
    );
}
