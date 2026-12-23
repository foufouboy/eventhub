import { Request } from "express";
import { AUTH_COOKIE_NAME } from "../config/auth.config";

export const extractToken = (req: Request): string | null =>
	req.cookies?.[AUTH_COOKIE_NAME] ?? null;
