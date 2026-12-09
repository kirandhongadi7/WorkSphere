const express = require("express");
const User = require("../modules/user.module");
const verifyToken = require("../middleware/auth.middleware");

const router = express.Router();

// GET /users - Fetch all team members (without passwords)
router.get("/", verifyToken, async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ name: 1 });
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch users.", error: error.message });
  }
});

module.exports = router;
