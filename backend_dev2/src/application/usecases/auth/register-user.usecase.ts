import { User, UserRole } from "../../../domain/entities/user"
import { ConflictError } from "../../../domain/errors/domain-errors"
import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"
import { IIdGenerator } from "../../../shared/interfaces/id-generator.interface"
import { IPasswordHasher } from "../../../shared/interfaces/password-hasher.interface"

export interface RegisterUserPayload {
    email: string
    password: string
    firstname: string
    lastname: string
    role: UserRole
}

export class RegisterUserUsecase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly idGenerator: IIdGenerator,
        private readonly passwordHasher: IPasswordHasher
    ) {}

    async execute(payload: RegisterUserPayload): Promise<string> {
        const email = payload.email.trim().toLowerCase()

        const existingUser = await this.userRepository.findByEmail(email)
        if (existingUser) {
            throw new ConflictError("Cet email est déjà utilisé")
        }

        const hashedPassword = await this.passwordHasher.hash(payload.password)

        const user = new User({
            id: this.idGenerator.generate(),
            email,
            password: hashedPassword,
            firstname: payload.firstname,
            lastname: payload.lastname,
            role: payload.role,
        })

        user.validateOrThrow()

        await this.userRepository.save(user)

        return user.props.id
    }
}
