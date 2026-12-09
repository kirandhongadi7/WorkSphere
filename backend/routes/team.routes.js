const express = require("express");
const Team = require("../modules/team.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// POST /teams
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Team name is required." });
    }
    const existing = await Team.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: "Team already exists." });
    }
    const team = new Team({ name: name.trim(), description });
    await team.save();
    res.status(201).json(team);
  } catch (error) {
    res.status(500).json({ message: "Failed to create team.", error: error.message });
  }
});

// GET /teams
router.get("/", verifyToken, async (req, res) => {
  try {
    const teams = await Team.find().sort({ name: 1 });
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch teams.", error: error.message });
  }
});

module.exports = router;
