import express from "express";
import http from "http";
import { Server } from "socket.io";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();
const app = express();
const server = http.createServer(app);
app.use(cors());
app.use(express.json());

const MONGO_URI = process.env.MONGODB_URI;
mongoose
  .connect(MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("Mongo connection error", err));

const io = new Server(server, {
  cors: { origin: "*", methods: ["GET", "POST"] },
});

let waitingPlayer = null;
const games = new Map();

const checkWinner = (board) => {
  const combos = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of combos) {
    if (board[a] && board[a] === board[b] && board[a] === board[c])
      return board[a];
  }
  return board.includes(null) ? null : "draw";
};

const createGame = (player1, player2) => {
  const gameId = Math.random().toString(36).substr(2, 9);
  const game = {
    id: gameId,
    board: Array(9).fill(null),
    players: [
      { id: player1.id, symbol: "X" },
      { id: player2.id, symbol: "O" },
    ],
    turn: "X",
    winner: null,
  };
  games.set(gameId, game);
  return game;
};

const makeMove = (gameId, playerId, index) => {
  const game = games.get(gameId);
  if (!game || game.winner) return game;

  const player = game.players.find((p) => p.id === playerId);
  if (!player) return game;

  const symbol = player.symbol;

  if (game.board[index] || game.turn !== symbol) return game;

  game.board[index] = symbol;
  game.turn = symbol === "X" ? "O" : "X";

  const winner = checkWinner(game.board);
  if (winner) game.winner = winner;

  games.set(gameId, game);
  console.log(`Board after move by ${symbol}:`, game.board);
  return game;
};

io.on("connection", (socket) => {
  console.log("🟢 Socket connected:", socket.id);

  socket.on("findGame", ({ name }) => {
    socket.data.name = name;

    if (
      waitingPlayer &&
      waitingPlayer.connected &&
      waitingPlayer.id !== socket.id
    ) {
      const player1 = waitingPlayer;
      const player2 = socket;
      const game = createGame(player1, player2);

      player1.join(game.id);
      player2.join(game.id);

      player1.emit("matchFound", { gameId: game.id });
      player2.emit("matchFound", { gameId: game.id });

      player1.emit("playerInfo", { symbol: "X" });
      player2.emit("playerInfo", { symbol: "O" });

      io.to(game.id).emit("gameState", { board: game.board, turn: game.turn });

      console.log(
        `Game created: ${game.id} between ${player1.id} and ${player2.id}`
      );
      waitingPlayer = null;
    } else {
      waitingPlayer = socket;
      socket.emit("searching", { message: "Waiting for another player..." });
      console.log(`Player ${socket.id} is waiting for match...`);
    }
  });

  socket.on("joinGame", ({ gameId }) => {
    const game = games.get(gameId);
    if (!game) return;

    socket.join(gameId);

    const player = game.players.find((p) => p.id === socket.id);
    if (player) socket.emit("playerInfo", { symbol: player.symbol });

    socket.emit("gameState", { board: game.board, turn: game.turn });

    console.log(
      `Player ${socket.id} joined game ${gameId} as ${player?.symbol}`
    );
  });

  socket.on("makeMove", ({ gameId, index }) => {
    const game = games.get(gameId);
    if (!game) return;

    const updatedGame = makeMove(gameId, socket.id, index);

    io.to(gameId).emit("gameState", {
      board: updatedGame.board,
      turn: updatedGame.turn,
    });

    if (updatedGame.winner)
      io.to(gameId).emit("gameOver", { winner: updatedGame.winner });
  });

  socket.on("disconnect", () => {
    console.log("🔴 Socket disconnected:", socket.id);
    if (waitingPlayer && waitingPlayer.id === socket.id) waitingPlayer = null;
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => console.log(`Server listening on ${PORT}`));
