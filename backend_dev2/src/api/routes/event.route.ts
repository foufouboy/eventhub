import { Router } from "express";
import { createEvent } from "../controllers/event.controller";
import { authMiddleware } from "../middlewares/auth.middleware";
import { authorizeRoles } from "../middlewares/authorize-roles.middleware";

const router = Router();

router.post("/events", authMiddleware, authorizeRoles("organizer", "admin"), createEvent);

export { router as eventRouter };
