import { CookieOptions } from "express";
import { getEnv } from "./get-env";

export const AUTH_COOKIE_NAME = "token";

export const TOKEN_TTL_SECONDS = 60 * 60;

export const authCookieOptions: CookieOptions = {
	httpOnly: true,
	secure: getEnv("NODE_ENV", "development") === "production",
	sameSite: "lax",
	maxAge: TOKEN_TTL_SECONDS,
};
