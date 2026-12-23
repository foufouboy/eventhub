import { Router } from "express";
import { getMe, loginUser, logoutUser, registerUser } from "../controllers/auth.controller";
import { authMiddleware } from "../middlewares/auth.middleware";

const router = Router();

router.post("/auth/register", registerUser);
router.post("/auth/login", loginUser);
router.post("/auth/logout", logoutUser);
router.get("/auth/me", authMiddleware, getMe);

export { router as authRouter };
