import { Router } from "express";
import { signup, login, forgotPassword, getProfile } from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.get("/profile", authenticateToken, getProfile);

export default router;
