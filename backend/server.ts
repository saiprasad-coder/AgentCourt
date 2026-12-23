import "dotenv/config";
import express from "express";
import prisma from "./config/db";
import { authenticateToken, AuthenticatedRequest } from "./middleware/authMiddleware";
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
app.use(cors({ origin: process.env.FRONTEND_ORIGIN || "http://localhost:3000" }));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// Expose the uploads directory so mock IPFS links work


// Routes
app.use("/api/auth", authRoutes);
app.use("/api/agents", agentRoutes);
app.use("/api/logs", logRoutes);
app.use("/api/disputes", disputeRoutes);

app.get("/api/notifications", authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    res.json({notifications: await prisma.notification.findMany({where: {userId: req.user!.id}, orderBy: {createdAt:"desc"}, take: 50})});
  } catch (e) { next(e); }
});
app.put("/api/notifications/read", authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    await prisma.notification.updateMany({where: {userId: req.user!.id, read:false}, data: {read:true}});
    res.json({message:"Notifications marked read"});
  } catch (e) { next(e); }
});
// Health Check
app.get("/health", (req, res) => {
  res.status(200).json({ status: "ok", message: "AgentCourt Backend API is running." });
});

// Root
app.get("/", (req, res) => {
  res.status(200).json({ status: "running", message: "AgentCourt Backend is running" });
});

app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  if (err.code === "LIMIT_FILE_SIZE") return res.status(413).json({error:"Log file exceeds upload limit"});
  return res.status(err.status === 400 || err.message === "Only .json or .txt format allowed!" ? 400 : 500).json({error:"Request could not be processed"});
});
// Start Server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
