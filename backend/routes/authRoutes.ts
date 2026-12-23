import { Router } from "express";
import { signup, login, forgotPassword, getProfile } from "../controllers/authController";
import { authenticateToken } from "../middleware/authMiddleware";

const router = Router();

const attempts = new Map<string,{count:number; expires:number}>();
const limitAuth: import("express").RequestHandler = (req,res,next) => {
  const now = Date.now();
  for (const [key, value] of attempts) if(value.expires <= now) attempts.delete(key);
  const key = req.ip || "unknown";
  const value = attempts.get(key) || {count:0,expires:now+60000};
  if(value.count >= 20 || (attempts.size >= 10000 && !attempts.has(key))) return res.status(429).json({error:"Too many attempts; retry in one minute"});
  value.count++; attempts.set(key,value); next();
};
router.post("/signup", limitAuth, signup);
router.post("/login", limitAuth, login);
router.post("/forgot-password", forgotPassword);
router.get("/profile", authenticateToken, getProfile);

export default router;
