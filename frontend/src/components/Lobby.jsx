import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { socket } from "../utils/socket";

export default function Lobby() {
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState("");
  const [joining, setJoining] = useState(false);

  const handleJoin = () => {
    if (!playerName.trim()) return alert("Enter your name");
    setJoining(true);
    console.log("Emitting findGame for", playerName);
    socket.emit("findGame", { name: playerName });
  };

  useEffect(() => {
    const handleMatchFound = ({ gameId }) => {
      console.log("Match found with gameId:", gameId);
      navigate(`/game/${gameId}`);
    };

    socket.on("matchFound", handleMatchFound);

    return () => {
      socket.off("matchFound", handleMatchFound);
    };
  }, [navigate]);

  return (
    <div className="flex flex-col items-center justify-start w-full mt-12">

      <h1 className="text-4xl font-extrabold mb-10 text-center text-blue-700">
        🎮 Multiplayer Tic-Tac-Toe
      </h1>


      <div className="bg-white shadow-lg p-8 rounded-lg text-center w-96">
        <input
          className="border rounded px-4 py-2 w-full mb-4"
          placeholder="Enter your name"
          value={playerName}
          onChange={(e) => setPlayerName(e.target.value)}
        />
        <button
          onClick={handleJoin}
          disabled={joining}
          className="bg-blue-500 text-white w-full py-2 rounded hover:bg-blue-600 transition"
        >
          {joining ? "Searching..." : "Find Match"}
        </button>
      </div>
    </div>
  );
}
