import { asClass, asFunction, asValue, createContainer } from "awilix";
import { IEventRepository } from "../../domain/interfaces/event-repository.interface";
import { ICategoryRepository } from "../../domain/interfaces/category-repository.interface";
import { IUserRepository } from "../../domain/interfaces/user-repository.interface";
import { IIdGenerator } from "../../shared/interfaces/id-generator.interface";
import { IDateGenerator } from "../../shared/interfaces/date-generator.interface";
import { IPasswordHasher } from "../../shared/interfaces/password-hasher.interface";
import { ITokenGenerator } from "../../shared/interfaces/token-generator.interface";
import { IAuthenticator } from "../../application/security/authenticator.interface";
import { CreateEventUseCase } from "../../application/usecases/create-event.usecase";
import { RegisterUserUsecase } from "../../application/usecases/auth/register-user.usecase";
import { LoginUserUsecase } from "../../application/usecases/auth/login-user.usecase";
import { GetCurrentUserUsecase } from "../../application/usecases/auth/get-current-user.usecase";
import { MemoryEventRepository } from "../../infrastructure/repositories/memory-event-repository";
import { MemoryCategoryRepository } from "../../infrastructure/repositories/memory-category-repository";
import { MemoryUserRepository } from "../../infrastructure/repositories/memory-user-repository";
import { UuidIdGenerator } from "../../infrastructure/generators/uuid-id-generator";
import { SystemDateGenerator } from "../../infrastructure/generators/system-date-generator";
import { BcryptPasswordHasher } from "../../infrastructure/security/bcrypt-password-hasher";
import { JwtTokenGenerator } from "../../infrastructure/security/jwt-token-generator";
import { JwtAuthenticator } from "../../infrastructure/security/jwt-authenticator";
import { getEnv } from "./get-env";
import { TOKEN_TTL_SECONDS } from "./auth.config";

export interface Dependencies {
	eventRepository: IEventRepository;
	categoryRepository: ICategoryRepository;
	userRepository: IUserRepository;
	idGenerator: IIdGenerator;
	dateGenerator: IDateGenerator;
	passwordHasher: IPasswordHasher;
	tokenGenerator: ITokenGenerator;
	authenticator: IAuthenticator;
	createEventUsecase: CreateEventUseCase;
	registerUserUseCase: RegisterUserUsecase;
	loginUserUseCase: LoginUserUsecase;
	getCurrentUserUseCase: GetCurrentUserUsecase;
}

export const DEFAULT_CATEGORIES = ["tech", "music", "sport"];

const container = createContainer<Dependencies>();

container.register({
	eventRepository: asClass(MemoryEventRepository).singleton(),
	categoryRepository: asValue(new MemoryCategoryRepository(DEFAULT_CATEGORIES)),
	userRepository: asClass(MemoryUserRepository).singleton(),

	idGenerator: asClass(UuidIdGenerator).singleton(),
	dateGenerator: asClass(SystemDateGenerator).singleton(),
	passwordHasher: asFunction(() => new BcryptPasswordHasher(10)).singleton(),
	tokenGenerator: asFunction(
		() => new JwtTokenGenerator(getEnv("JWT_SECRET"), TOKEN_TTL_SECONDS),
	).singleton(),
	authenticator: asFunction(
		({ tokenGenerator, userRepository }: Dependencies) =>
			new JwtAuthenticator(tokenGenerator, userRepository),
	).singleton(),

	createEventUsecase: asFunction(
		({ eventRepository, categoryRepository, idGenerator, dateGenerator }: Dependencies) =>
			new CreateEventUseCase(eventRepository, categoryRepository, idGenerator, dateGenerator),
	).singleton(),
	registerUserUseCase: asFunction(
		({ userRepository, idGenerator, passwordHasher }: Dependencies) =>
			new RegisterUserUsecase(userRepository, idGenerator, passwordHasher),
	).singleton(),
	loginUserUseCase: asFunction(
		({ userRepository, passwordHasher, tokenGenerator }: Dependencies) =>
			new LoginUserUsecase(userRepository, passwordHasher, tokenGenerator),
	).singleton(),
	getCurrentUserUseCase: asFunction(
		({ userRepository }: Dependencies) => new GetCurrentUserUsecase(userRepository),
	).singleton(),
});

export default container;
