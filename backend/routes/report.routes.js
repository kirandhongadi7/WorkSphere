const express = require("express");
const Task = require("../modules/taskSchema.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// GET /report/last-week - Tasks completed in the last 7 days
router.get("/last-week", verifyToken, async (req, res) => {
  try {
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const tasks = await Task.find({
      status: "Completed",
      updatedAt: { $gte: sevenDaysAgo },
    })
      .populate("project", "name")
      .populate("team", "name")
      .populate("owners", "name");

    // Aggregate count per day for the last 7 days
    const byDay = {};
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toISOString().split("T")[0];
      byDay[label] = 0;
    }

    tasks.forEach((task) => {
      const day = new Date(task.updatedAt).toISOString().split("T")[0];
      if (byDay[day] !== undefined) {
        byDay[day] += 1;
      }
    });

    res.status(200).json({
      totalCompleted: tasks.length,
      byDay,
      tasks,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch last week report.", error: error.message });
  }
});

// GET /report/pending - Total days of work pending for all non-completed tasks
router.get("/pending", verifyToken, async (req, res) => {
  try {
    const pendingTasks = await Task.find({ status: { $ne: "Completed" } }).populate(
      "project",
      "name"
    );

    const totalPendingDays = pendingTasks.reduce(
      (sum, task) => sum + (task.timeToComplete || 0),
      0
    );

    const byProject = pendingTasks.reduce((acc, task) => {
      const projectName = task.project ? task.project.name : "Unassigned";
      acc[projectName] = (acc[projectName] || 0) + (task.timeToComplete || 0);
      return acc;
    }, {});

    res.status(200).json({
      totalPendingDays,
      pendingTaskCount: pendingTasks.length,
      byProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch pending work report.", error: error.message });
  }
});

// GET /report/closed-tasks - Number of tasks closed by team, owner, and project
router.get("/closed-tasks", verifyToken, async (req, res) => {
  try {
    const closedTasks = await Task.find({ status: "Completed" })
      .populate("team", "name")
      .populate("owners", "name")
      .populate("project", "name");

    const byTeam = closedTasks.reduce((acc, task) => {
      const teamName = task.team ? task.team.name : "Unassigned";
      acc[teamName] = (acc[teamName] || 0) + 1;
      return acc;
    }, {});

    const byProject = closedTasks.reduce((acc, task) => {
      const projectName = task.project ? task.project.name : "Unassigned";
      acc[projectName] = (acc[projectName] || 0) + 1;
      return acc;
    }, {});

    const byOwner = closedTasks.reduce((acc, task) => {
      if (task.owners && task.owners.length > 0) {
        task.owners.forEach((owner) => {
          const ownerName = owner.name || "Unknown";
          acc[ownerName] = (acc[ownerName] || 0) + 1;
        });
      }
      return acc;
    }, {});

    res.status(200).json({
      totalClosed: closedTasks.length,
      byTeam,
      byOwner,
      byProject,
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch closed tasks report.", error: error.message });
  }
});

module.exports = router;
