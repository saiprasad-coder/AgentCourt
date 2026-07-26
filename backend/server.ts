import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import authRoutes from "./routes/authRoutes";
import agentRoutes from "./routes/agentRoutes";
import logRoutes from "./routes/logRoutes";
import disputeRoutes from "./routes/disputeRoutes";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// Expose the uploads directory so mock IPFS links work
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/disputes", disputeRoutes);

// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "AgentCourt Backend API is running." });
});

// Root
app.get("/", (req, res) => {
  res.status(200).json({ status: "running", message: "AgentCourt Backend is running" });
});

// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
