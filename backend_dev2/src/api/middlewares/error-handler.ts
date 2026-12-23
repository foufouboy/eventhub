import { NextFunction, Request, Response } from "express";
import {
	ConflictError,
	ForbiddenError,
	NotFoundError,
	UnauthorizedError,
	ValidationError,
} from "../../domain/errors/domain-errors";
import { jsonError } from "./json-response.middleware";

export const errorHandler = (
	err: any,
	_req: Request,
	res: Response,
	_next: NextFunction,
) => {
	if (err instanceof ValidationError) return jsonError(res, err.message, 400);
	if (err instanceof UnauthorizedError) return jsonError(res, err.message, 401);
	if (err instanceof ForbiddenError) return jsonError(res, err.message, 403);
	if (err instanceof NotFoundError) return jsonError(res, err.message, 404);
	if (err instanceof ConflictError) return jsonError(res, err.message, 409);

	if (err?.type === "entity.parse.failed") {
		return jsonError(res, "Malformed JSON body", 400);
	}

	console.error(err);
	return jsonError(res, "Internal server error", 500);
};
