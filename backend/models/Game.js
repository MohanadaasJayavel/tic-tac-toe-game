// backend/models/Game.js
const mongoose = require("mongoose");

const PlayerSubSchema = new mongoose.Schema(
  {
    socketId: { type: String, default: null },
    username: { type: String, required: true },
    symbol: { type: String, enum: ["X", "O"], required: true },
    connected: { type: Boolean, default: true },
  },
  { _id: false }
);

const GameSchema = new mongoose.Schema({
  players: { type: [PlayerSubSchema], default: [] },
  // default as a function so every doc gets its own array instance
  board: { type: [String], default: () => Array(9).fill(null) },
  turn: { type: String, enum: ["X", "O"], default: "X" },
  status: {
    type: String,
    enum: ["waiting", "playing", "finished"],
    default: "waiting",
  },
  winner: { type: String, default: null }, // 'X' | 'O' | 'draw' | null
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Game", GameSchema);
