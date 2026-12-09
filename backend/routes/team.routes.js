const express = require("express");
const Team = require("../modules/team.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// POST /teams
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description, members } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Team name is required." });
    }
    const existing = await Team.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: "Team already exists." });
    }
    const team = new Team({
      name: name.trim(),
      description,
      members: members || [],
    });
    await team.save();
    const populated = await Team.findById(team._id).populate("members", "name email");
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: "Failed to create team.", error: error.message });
  }
});

// GET /teams
router.get("/", verifyToken, async (req, res) => {
  try {
    const teams = await Team.find()
      .populate("members", "name email")
      .sort({ name: 1 });
    res.status(200).json(teams);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch teams.", error: error.message });
  }
});

// GET /teams/:id
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const team = await Team.findById(req.params.id).populate("members", "name email");
    if (!team) {
      return res.status(404).json({ message: "Team not found." });
    }
    res.status(200).json(team);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch team.", error: error.message });
  }
});

// POST /teams/:id/members - Add a member to a team
router.post("/:id/members", verifyToken, async (req, res) => {
  try {
    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: "User is required." });
    }

    const updatedTeam = await Team.findByIdAndUpdate(
      req.params.id,
      { $addToSet: { members: userId } },
      { new: true }
    ).populate("members", "name email");

    if (!updatedTeam) {
      return res.status(404).json({ message: "Team not found." });
    }

    res.status(200).json(updatedTeam);
  } catch (error) {
    res.status(500).json({ message: "Failed to add team member.", error: error.message });
  }
});

module.exports = router;
