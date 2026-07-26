import { Router } from "express";
import { raiseDispute, getAllDisputes, resolveDispute } from "../controllers/disputeController";
import { authenticateToken, requireArbiterOrAdmin } from "../middleware/authMiddleware";

const router = Router();

router.post("/", authenticateToken, raiseDispute);
router.get("/", authenticateToken, getAllDisputes);
router.put("/:id/resolve", authenticateToken, requireArbiterOrAdmin, resolveDispute);

export default router;
