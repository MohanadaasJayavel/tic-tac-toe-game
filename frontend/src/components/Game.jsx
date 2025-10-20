import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { socket } from "../utils/socket";

export default function Game() {
  const { gameId } = useParams();
  const [board, setBoard] = useState(Array(9).fill(null));
  const [turn, setTurn] = useState("X");
  const [symbol, setSymbol] = useState("");
  const [message, setMessage] = useState("");
  const [gameOver, setGameOver] = useState(false);

  useEffect(() => {
    const handlePlayerInfo = ({ symbol }) => {
      console.log("Received symbol:", symbol);
      setSymbol(symbol);
    };

    const handleGameState = ({ board, turn }) => {
      console.log("Received board:", board);
      setBoard(board);
      setTurn(turn);
    };

    const handleGameOver = ({ winner }) => {
      if (winner === "draw") setMessage("It's a Draw!");
      else setMessage(`${winner} Wins!`);
      setGameOver(true);
    };

    socket.on("playerInfo", handlePlayerInfo);
    socket.on("gameState", handleGameState);
    socket.on("gameOver", handleGameOver);

    console.log("Joining game:", gameId);
    socket.emit("joinGame", { gameId });

    return () => {
      socket.off("playerInfo", handlePlayerInfo);
      socket.off("gameState", handleGameState);
      socket.off("gameOver", handleGameOver);
    };
  }, [gameId]);

  const handleCellClick = (index) => {
    if (board[index] || turn !== symbol) return;
    socket.emit("makeMove", { gameId, index });
  };

  const handleReset = () => {
    setBoard(Array(9).fill(null));
    setTurn("X");
    setMessage("");
    setGameOver(false);
    socket.emit("resetGame", { gameId }); 
  };

  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h2>Your symbol: {symbol}</h2>
      <h3>Current turn: {turn}</h3>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 100px)",
          gap: "5px",
          justifyContent: "center",
          marginTop: "20px",
        }}
      >
        {board.map((cell, index) => (
          <div
            key={index}
            onClick={() => handleCellClick(index)}
            style={{
              width: "100px",
              height: "100px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "2rem",
              backgroundColor: "#f0f0f0",
              cursor: "pointer",
              border: "2px solid #333",
            }}
          >
            {cell}
          </div>
        ))}
      </div>

      {message && <h2 style={{ marginTop: "20px" }}>{message}</h2>}
      {gameOver && (
        <button
          onClick={handleReset}
          style={{ marginTop: "20px", padding: "10px 20px" }}
        >
          Reset Game
        </button>
      )}
    </div>
  );
}
