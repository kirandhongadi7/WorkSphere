const express = require("express");
const dns = require("dns");
const cors = require("cors");
require("dotenv").config();

const dbConnect = require("./db/db.connect");
const Team = require("./modules/team.module");
const Tag = require("./modules/tag.module");
const authRoutes = require("./routes/auth.routes");
const taskRoutes = require("./routes/task.routes");
const teamRoutes = require("./routes/team.routes");
const projectRoutes = require("./routes/project.routes");
const tagRoutes = require("./routes/tag.routes");
const reportRoutes = require("./routes/report.routes");
const userRoutes = require("./routes/user.routes");

const app = express();

app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    optionSuccessStatus: 200,
  })
);

dns.setServers(["1.1.1.1", "8.8.8.8"]);
app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Workasana API is running");
});

// API Routes
app.use("/auth", authRoutes);
app.use("/tasks", taskRoutes);
app.use("/teams", teamRoutes);
app.use("/projects", projectRoutes);
app.use("/tags", tagRoutes);
app.use("/report", reportRoutes);
app.use("/users", userRoutes);

// Seed default teams and tags if collections are empty
const seedDefaults = async () => {
  try {
    const teamCount = await Team.countDocuments();
    if (teamCount === 0) {
      await Team.insertMany([
        { name: "Sales", description: "Sales and client acquisition team" },
        { name: "Marketing", description: "Brand, content, and growth marketing" },
        { name: "Development", description: "Software engineering and product development" },
        { name: "Finance", description: "Accounting, budgeting, and financial operations" },
      ]);
      console.log("Seeded default teams");
    }

    const tagCount = await Tag.countDocuments();
    if (tagCount === 0) {
      await Tag.insertMany([
        { name: "Urgent" },
        { name: "Bug" },
        { name: "UI" },
        { name: "Feature" },
      ]);
      console.log("Seeded default tags");
    }
  } catch (error) {
    console.log("Seeding note:", error.message);
  }
};

const PORT = process.env.PORT || 3000;

dbConnect()
  .then(async () => {
    await seedDefaults();
    app.listen(PORT, () => {
      console.log(`Server started on port ${PORT}`);
    });
  })
  .catch((e) => {
    console.log("Error while connecting DB:", e.message);
  });
