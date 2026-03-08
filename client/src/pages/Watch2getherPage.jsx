import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import RoomCard from "../components/RoomCard";

const Watch2getherPage = () => {
    const [rooms, setRooms] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        fetchRooms();
    }, []);

    const fetchRooms = async () => {
        try {
            const response = await fetch(
                "http://localhost:5000/api/watch2gether/rooms",
            );
            if (!response.ok) {
                throw new Error("Failed to fetch rooms");
            }
            const data = await response.json();
            setRooms(data.rooms);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="text-xl">Loading rooms...</div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-900 text-white flex items-center justify-center">
                <div className="text-xl text-red-500">Error: {error}</div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <div className="max-w-6xl mx-auto">
                <h1 className="text-4xl font-bold mb-8 text-center">
                    Watch2Gether Rooms
                </h1>

                {rooms.length === 0 ? (
                    <div className="text-center text-gray-400">
                        <p className="text-xl mb-4">No active rooms found</p>
                        <p>Be the first to create a room!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <RoomCard key={room._id} room={room} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Watch2getherPage;
