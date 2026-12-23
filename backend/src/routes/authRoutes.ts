import express from "express";
import { signup, login, logout, me } from "../controllers/authController";
import requireAuth from "../middleware/authMiddleware";

const router = express.Router();

router.post("/signup", signup);
router.post("/login", login);
router.post("/logout", logout);
router.get("/me", requireAuth, me);

export default router;