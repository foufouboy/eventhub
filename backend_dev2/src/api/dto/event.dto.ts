import {
	IsNotEmpty,
	IsString,
	IsInt,
	IsOptional,
	IsPositive,
	IsDateString,
	IsNumber,
	Min,
} from "class-validator";

export class EventInputsDTO {
	@IsNotEmpty()
	@IsString()
	title: string;

	@IsNotEmpty()
	@IsString()
	description: string;

	@IsNotEmpty()
	@IsDateString()
	startDate: string;

	@IsNotEmpty()
	@IsString()
	venueId: string;

	@IsInt()
	@IsPositive()
	capacity: number;

	@IsOptional()
	@IsNumber()
	@Min(0)
	price?: number;

	@IsNotEmpty()
	@IsString()
	categoryId: string;

	@IsOptional()
	@IsString()
	imageUrl?: string;
}
