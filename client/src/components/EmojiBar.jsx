const EmojiBar = ({ onEmojiClick }) => {
    const emojis = ["😂", "❤️", "🔥", "😮", "👏", "👍"];

    return (
        <div className="flex justify-around items-center p-4 bg-gray-700 rounded-lg">
            {emojis.map((emoji) => (
                <button
                    key={emoji}
                    onClick={() => onEmojiClick(emoji)}
                    className="text-2xl hover:scale-125 transition-transform duration-200 p-2 rounded-full hover:bg-gray-600"
                    title={`Send ${emoji}`}
                >
                    {emoji}
                </button>
            ))}
        </div>
    );
};

export default EmojiBar;
