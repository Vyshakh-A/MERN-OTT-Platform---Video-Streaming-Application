import { useEffect, useState } from "react";

const FloatingEmojiLayer = ({ emojis }) => {
    const [animatedEmojis, setAnimatedEmojis] = useState([]);

    useEffect(() => {
        if (emojis && emojis.length > 0) {
            const newEmoji = emojis[emojis.length - 1];
            const emojiWithPosition = {
                ...newEmoji,
                id: `${newEmoji.timestamp}-${Math.random()}`,
                x: Math.random() * 80 + 10, // Random position between 10% and 90%
                y: 0, // Start from bottom of container
            };

            console.log(
                "🎬 FloatingEmojiLayer: Adding emoji",
                emojiWithPosition,
            );
            setAnimatedEmojis((prev) => {
                const updated = [...prev, emojiWithPosition];
                console.log("📍 Animated emojis count:", updated.length);
                return updated;
            });

            // Remove emoji after animation
            const timeoutId = setTimeout(() => {
                console.log(
                    "🗑️ FloatingEmojiLayer: Removing emoji",
                    emojiWithPosition.id,
                );
                setAnimatedEmojis((prev) =>
                    prev.filter((emoji) => emoji.id !== emojiWithPosition.id),
                );
            }, 3000);

            return () => clearTimeout(timeoutId);
        }
    }, [emojis]);

    return (
        <div className="absolute inset-0 pointer-events-none overflow-hidden z-50">
            {animatedEmojis.map((emoji) => (
                <div
                    key={emoji.id}
                    className="absolute text-5xl animate-float-up will-change-transform font-bold"
                    style={{
                        left: `${emoji.x}%`,
                        bottom: "20%",
                        transform: "translateX(-50%)",
                        textShadow: "0 2px 4px rgba(0,0,0,0.5)",
                    }}
                >
                    {emoji.emoji}
                </div>
            ))}
        </div>
    );
};

export default FloatingEmojiLayer;
