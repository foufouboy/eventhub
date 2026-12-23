import { NextFunction, Request, Response } from "express";
import { UserRole } from "../../domain/entities/user";
import { jsonError } from "./json-response.middleware";

export const authorizeRoles =
	(...allowedRoles: UserRole[]) =>
	async (req: Request, res: Response, next: NextFunction): Promise<any> => {
		if (!req.user) {
			return jsonError(res, "Authentification requise", 401);
		}

		if (!allowedRoles.includes(req.user.role)) {
			return jsonError(res, "Accès refusé", 403);
		}

		next();
	};
