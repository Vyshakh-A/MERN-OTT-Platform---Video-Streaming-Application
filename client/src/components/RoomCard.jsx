import { Link } from "react-router-dom";

const RoomCard = ({ room }) => {
    return (
        <div className="bg-gray-800 rounded-lg p-6 hover:bg-gray-700 transition-colors">
            <h3 className="text-xl font-semibold mb-2">{room.roomTitle}</h3>
            <p className="text-gray-400 mb-1">Host: {room.hostId.name}</p>
            <p className="text-gray-400 mb-1">Video: {room.videoId.title}</p>
            <p className="text-gray-400 mb-4">Users: 0</p>{" "}
            {/* Will be updated with socket data */}
            <Link
                to={`/watch2gether/room/${room._id}`}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors inline-block"
            >
                Join Room
            </Link>
        </div>
    );
};

export default RoomCard;
