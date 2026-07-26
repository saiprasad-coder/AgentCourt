import { Router } from "express";
import { registerAgent, getAllAgents, getAgentById, updateAgent, deleteAgent } from "../controllers/agentController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/", authenticateToken, registerAgent);
router.get("/", authenticateToken, getAllAgents);
router.get("/:id", authenticateToken, getAgentById);
router.put("/:id", authenticateToken, updateAgent);
router.delete("/:id", authenticateToken, deleteAgent);

export default router;
