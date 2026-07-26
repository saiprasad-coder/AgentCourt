import { Router } from "express";
import { uploadExecutionLogs, getAgentLogs } from "../controllers/logController";
import { authenticateToken } from "../middleware/authMiddleware";
import { upload } from "../utils/multer";

const router = Router();

// Endpoint uses multer to intercept the "file" field in form-data
router.post("/upload", authenticateToken, upload.single("file"), uploadExecutionLogs);
router.get("/:agentId", authenticateToken, getAgentLogs);

export default router;
