const express = require("express");
const Project = require("../modules/project.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// POST /projects
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, description } = req.body;
    if (!name) {
      return res.status(400).json({ message: "Project name is required." });
    }
    const existing = await Project.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ message: "Project already exists." });
    }
    const project = new Project({ name: name.trim(), description });
    await project.save();
    res.status(201).json(project);
  } catch (error) {
    res.status(500).json({ message: "Failed to create project.", error: error.message });
  }
});

// GET /projects
router.get("/", verifyToken, async (req, res) => {
  try {
    const projects = await Project.find().sort({ createdAt: -1 });
    res.status(200).json(projects);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch projects.", error: error.message });
  }
});

module.exports = router;
