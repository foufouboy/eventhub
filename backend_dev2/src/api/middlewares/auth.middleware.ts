import { NextFunction, Request, Response } from "express";
import { TokenPayload } from "../../application/security/token-payload";
import container from "../config/dependency-injection";
import { extractToken } from "../utils/extract-token";
import { jsonError } from "./json-response.middleware";

declare module "express-serve-static-core" {
	interface Request {
		user?: TokenPayload;
	}
}

export const authMiddleware = async (
	req: Request,
	res: Response,
	next: NextFunction,
): Promise<any> => {
	try {
		const token = extractToken(req);
		if (!token) {
			return jsonError(res, "Authentification requise", 401);
		}

		const user = await container.resolve("authenticator").authenticate(token);

		req.user = {
			userId: user.props.id,
			role: user.props.role,
			email: user.props.email,
		};

		next();
	} catch (e) {
		next(e);
	}
};
