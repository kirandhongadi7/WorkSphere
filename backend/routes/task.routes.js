const express = require("express");
const mongoose = require("mongoose");
const Task = require("../modules/taskSchema.module");
const Project = require("../modules/project.module");
const Team = require("../modules/team.module");
const User = require("../modules/user.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const normalizeStatus = (status) => {
  if (!status) return status;
  const map = {
    todo: "To Do",
    "to do": "To Do",
    inprogress: "In Progress",
    "in progress": "In Progress",
    completed: "Completed",
    blocked: "Blocked",
  };
  return map[status.toLowerCase()] || status;
};

// POST /tasks - Create a new task
router.post("/", verifyToken, async (req, res) => {
  try {
    const { name, project, team, owners, tags, timeToComplete, dueDate, priority, status } = req.body;

    if (!name || !project || !team || !owners || owners.length === 0 || timeToComplete === undefined) {
      return res.status(400).json({
        message: "Task name, project, team, owners, and timeToComplete are required.",
      });
    }

    let projectId = project;
    if (!isValidObjectId(project)) {
      const foundProject = await Project.findOne({ name: new RegExp(`^${project}$`, "i") });
      if (!foundProject) {
        return res.status(400).json({ message: "Invalid project." });
      }
      projectId = foundProject._id;
    }

    let teamId = team;
    if (!isValidObjectId(team)) {
      const foundTeam = await Team.findOne({ name: new RegExp(`^${team}$`, "i") });
      if (!foundTeam) {
        return res.status(400).json({ message: "Invalid team." });
      }
      teamId = foundTeam._id;
    }

    const parsedDays = Number(timeToComplete);
    const resolvedDueDate = dueDate
      ? new Date(dueDate)
      : new Date(Date.now() + parsedDays * 24 * 60 * 60 * 1000);

    const task = new Task({
      name,
      project: projectId,
      team: teamId,
      owners,
      tags: tags || [],
      timeToComplete: parsedDays,
      dueDate: resolvedDueDate,
      priority: priority || "Medium",
      status: normalizeStatus(status) || "To Do",
    });

    await task.save();
    const populatedTask = await Task.findById(task._id)
      .populate("project", "name description")
      .populate("team", "name description")
      .populate("owners", "name email");

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: "Failed to create task.", error: error.message });
  }
});

// GET /tasks - Fetch tasks with optional URL query filters
router.get("/", verifyToken, async (req, res) => {
  try {
    const { team, owner, tags, project, status } = req.query;
    const filter = {};

    if (team) {
      if (isValidObjectId(team)) {
        filter.team = team;
      } else {
        const foundTeam = await Team.findOne({ name: new RegExp(`^${team}$`, "i") });
        if (!foundTeam) return res.status(200).json([]);
        filter.team = foundTeam._id;
      }
    }

    if (project) {
      if (isValidObjectId(project)) {
        filter.project = project;
      } else {
        const foundProject = await Project.findOne({ name: new RegExp(`^${project}$`, "i") });
        if (!foundProject) return res.status(200).json([]);
        filter.project = foundProject._id;
      }
    }

    if (owner) {
      if (isValidObjectId(owner)) {
        filter.owners = owner;
      } else {
        const foundUser = await User.findOne({ name: new RegExp(`^${owner}$`, "i") });
        if (!foundUser) return res.status(200).json([]);
        filter.owners = foundUser._id;
      }
    }

    if (tags) {
      const tagArray = Array.isArray(tags)
        ? tags
        : tags.split(",").map((t) => new RegExp(`^${t.trim()}$`, "i"));
      filter.tags = { $in: tagArray };
    }

    if (status) {
      filter.status = normalizeStatus(status);
    }

    const tasks = await Task.find(filter)
      .populate("project", "name description")
      .populate("team", "name description")
      .populate("owners", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch tasks.", error: error.message });
  }
});

// GET /tasks/:id - Fetch single task details
router.get("/:id", verifyToken, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate("project", "name description")
      .populate("team", "name description")
      .populate("owners", "name email");

    if (!task) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch task.", error: error.message });
  }
});

// Update handler shared by POST /tasks/:id and PUT /tasks/:id
const updateTaskHandler = async (req, res) => {
  try {
    const updates = { ...req.body, updatedAt: Date.now() };
    if (updates.status) {
      updates.status = normalizeStatus(updates.status);
    }
    if (updates.dueDate) {
      updates.dueDate = new Date(updates.dueDate);
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate("project", "name description")
      .populate("team", "name description")
      .populate("owners", "name email");

    if (!updatedTask) {
      return res.status(404).json({ message: "Task not found." });
    }

    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: "Failed to update task.", error: error.message });
  }
};

router.post("/:id", verifyToken, updateTaskHandler);
router.put("/:id", verifyToken, updateTaskHandler);

// DELETE /tasks/:id - Delete a task
router.delete("/:id", verifyToken, async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Task not found." });
    }
    res.status(200).json({ message: "Task deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: "Failed to delete task.", error: error.message });
  }
});

module.exports = router;
