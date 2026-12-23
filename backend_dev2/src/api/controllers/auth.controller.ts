import { NextFunction, Request, Response } from "express";
import container from "../config/dependency-injection";
import { AUTH_COOKIE_NAME, authCookieOptions } from "../config/auth.config";
import { LoginInputsDTO, RegisterInputsDTO } from "../dto/auth.dto";
import { jsonError, jsonSuccess } from "../middlewares/json-response.middleware";
import { RequestValidator } from "../utils/validate-request";

export const registerUser = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const { errors, input } = await RequestValidator(RegisterInputsDTO, req.body);
		if (errors) {
			return jsonError(res, errors as string, 400);
		}

		const id = await container.resolve("registerUserUseCase").execute({
			email: input.email,
			password: input.password,
			firstname: input.firstname,
			lastname: input.lastname,
			role: input.role ?? "participant",
		});

		return jsonSuccess(res, { id }, 201);
	} catch (e) {
		next(e);
	}
};

export const loginUser = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const { errors, input } = await RequestValidator(LoginInputsDTO, req.body);
		if (errors) {
			return jsonError(res, errors as string, 400);
		}

		const { token, user } = await container.resolve("loginUserUseCase").execute({
			email: input.email,
			password: input.password,
		});

		res.cookie(AUTH_COOKIE_NAME, token, authCookieOptions);

		return jsonSuccess(res, user);
	} catch (e) {
		next(e);
	}
};

export const logoutUser = async (_req: Request, res: Response) => {
	res.clearCookie(AUTH_COOKIE_NAME, { httpOnly: true, path: "/auth" });
	return jsonSuccess(res, { message: "Déconnecté" });
};

export const getMe = async (req: Request, res: Response, next: NextFunction) => {
	try {
		const user = await container.resolve("getCurrentUserUseCase").execute(req.user!.userId);
		return jsonSuccess(res, user);
	} catch (e) {
		next(e);
	}
};
