import { IsEmail, IsIn, IsNotEmpty, IsOptional, IsString } from "class-validator";
import { USER_ROLES, UserRole } from "../../domain/entities/user";

export class RegisterInputsDTO {
	@IsEmail()
	email: string;

	@IsString()
	password: string;

	@IsNotEmpty()
	@IsString()
	firstname: string;

	@IsNotEmpty()
	@IsString()
	lastname: string;

	@IsOptional()
	@IsIn(USER_ROLES)
	role?: UserRole;
}

export class LoginInputsDTO {
	@IsEmail()
	email: string;

	@IsNotEmpty()
	@IsString()
	password: string;
}
