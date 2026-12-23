import { validate, ValidationError } from "class-validator";
import { ClassConstructor, plainToInstance } from "class-transformer";

const validationError = async (
	input: any
): Promise<ValidationError[] | false> => {
	const errors = await validate(input, {
		validationError: { target: true },
	});

	if (errors.length > 0) {
		return errors;
	}

	return false;
};

export const RequestValidator = async <T>(
	type: ClassConstructor<T>,
	body: any
): Promise<{ errors: boolean | string; input: T }> => {
	const input = plainToInstance(type, body);
	const errors = await validationError(input);
	if (errors) {
		const errorMessage = errors
			.flatMap((error: ValidationError) =>
				Object.values(error.constraints ?? {})
			)
			.join(", ");

		return { errors: errorMessage, input };
	}

	return { errors: false, input };
};
