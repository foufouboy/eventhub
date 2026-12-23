import { NextFunction, Request, Response } from "express";
import { RequestValidator } from "../utils/validate-request";
import { EventInputsDTO } from "../dto/event.dto";
import container from "../config/dependency-injection";
import { jsonError, jsonSuccess } from "../middlewares/json-response.middleware";

export const createEvent = async (
	req: Request,
	res: Response,
	next: NextFunction,
) => {
	try {
		const { errors, input } = await RequestValidator(
			EventInputsDTO,
			req.body,
		);

		if (errors) {
			return jsonError(res, errors as string, 400);
		}

		const id = await container.resolve("createEventUsecase").execute({
			title: input.title,
			description: input.description,
			startDate: new Date(input.startDate),
			venueId: input.venueId,
			capacity: input.capacity,
			price: input.price,
			categoryId: input.categoryId,
			imageUrl: input.imageUrl,
			organizerId: req.user?.userId ?? null,
		});

		return jsonSuccess(res, { id }, 201);
	} catch (e) {
		next(e);
	}
};
