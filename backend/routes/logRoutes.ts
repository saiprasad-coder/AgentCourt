import prisma from "../config/db";
import { getFromIPFS } from "../services/ipfsService";
import { AuthenticatedRequest } from "../middleware/authMiddleware";
import { Router } from "express";
import { uploadExecutionLogs, getAgentLogs } from "../controllers/logController";
import { authenticateToken } from "../middleware/authMiddleware";
import { upload } from "../utils/multer";

const router = Router();

// Endpoint uses multer to intercept the "file" field in form-data
router.post("/upload", authenticateToken, upload.single("file"), uploadExecutionLogs);
router.get("/evidence/:id", authenticateToken, async (req: AuthenticatedRequest, res, next) => {
  try {
    const log = await prisma.executionLog.findUnique({where:{id:req.params.id}, include:{agent:true}});
    if (!log) return res.status(404).json({error:"Log not found"});
    if (log.agent.ownerId !== req.user?.id && !["ADMIN","ARBITER"].includes(req.user?.role || "")) return res.status(403).json({error:"Not authorized"});
    res.set("Content-Disposition", "attachment; filename=evidence.txt").type("text/plain").send(await getFromIPFS(log.ipfsHash));
  } catch(e) {next(e);}
});
router.get("/:agentId", authenticateToken, getAgentLogs);

export default router;
