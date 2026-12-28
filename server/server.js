import express from "express";
import cors from "cors";
import chalk from "chalk";
import dotenv from "dotenv";

import { consoleLogger, fileLogger } from "./middlewares/loggerMiddleware.js";
import connectDB from "./services/dbService.js";
import authRoutes from "./routes/authRoutes.js";
import courseRoutes from "./routes/courseRoutes.js";
import taskRoutes from "./routes/taskRoutes.js";

dotenv.config();
connectDB();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(consoleLogger);
app.use(fileLogger);

app.use(
  cors({
    origin: true,
    credentials: true,
    methods: "GET,PUT,POST,DELETE,PATCH,OPTIONS",
    allowedHeaders: "Accept, Authorization, Content-Type",
  })
);

app.use(express.static("public"));

// Health check endpoint
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "StudyPlannerAI server is running" });
});

app.use("/api/auth", authRoutes);
app.use("/api/courses", courseRoutes);
app.use("/api/tasks", taskRoutes);

app.get("/", (req, res) => {
  res.sendFile("index.html", { root: "public" });
});


// 404 handler (must be last)
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

app.listen(PORT, () => {
  console.log(chalk.green(`Server is running on http://localhost:${PORT}`));
});