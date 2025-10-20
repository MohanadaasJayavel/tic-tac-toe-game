// backend/routes/leaderboard.js
const express = require("express");
const router = express.Router();
const Player = require("../models/Player");

/**
 * GET /leaderboard
 * Returns top players sorted by wins desc (limit 50).
 */
router.get("/", async (req, res) => {
  try {
    const limit = parseInt(req.query.limit, 10) || 50;
    const players = await Player.find({})
      .sort({ wins: -1, draws: -1, losses: 1 })
      .limit(limit)
      .select("username wins draws losses -_id");
    res.json({ ok: true, players });
  } catch (err) {
    console.error("leaderboard error", err);
    res.status(500).json({ ok: false, error: "Internal server error" });
  }
});

module.exports = router;
