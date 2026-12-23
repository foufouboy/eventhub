import { Response } from "express";

export const jsonSuccess = (res: Response, data: unknown, status = 200) =>
	res.status(status).json({ success: true, data });

export const jsonError = (res: Response, message: string, code: number) =>
	res.status(code).json({ success: false, data: null, error: { message, code } });
