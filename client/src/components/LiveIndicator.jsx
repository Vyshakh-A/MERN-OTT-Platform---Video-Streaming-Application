const LiveIndicator = ({ currentTime, onJumpToLive }) => {
    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, "0")}`;
    };

    return (
        <div className="bg-gray-700 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-400">Live Time</span>
                <button
                    onClick={onJumpToLive}
                    className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm transition-colors"
                >
                    LIVE
                </button>
            </div>
            <div className="text-lg font-mono">{formatTime(currentTime)}</div>
        </div>
    );
};

export default LiveIndicator;
