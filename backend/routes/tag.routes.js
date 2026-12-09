const express = require("express");
const Tag = require("../modules/tag.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// POST /tags
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Tag name is required." });
    }
    const existing = await Tag.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: "Tag already exists." });
    }
    const tag = new Tag({ name: name.trim() });
    await tag.save();
    res.status(201).json(tag);
  } catch (error) {
    res.status(500).json({ message: "Failed to create tag.", error: error.message });
  }
});

// GET /tags
router.get("/", verifyToken, async (req, res) => {
  try {
    const tags = await Tag.find().sort({ name: 1 });
    res.status(200).json(tags);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tags.", error: error.message });
  }
});

module.exports = router;
