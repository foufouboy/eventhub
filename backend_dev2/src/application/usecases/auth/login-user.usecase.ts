import { PublicUser } from "../../../domain/entities/user"
import { UnauthorizedError } from "../../../domain/errors/domain-errors"
import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"
import { IPasswordHasher } from "../../../shared/interfaces/password-hasher.interface"
import { ITokenGenerator } from "../../../shared/interfaces/token-generator.interface"
import { TokenPayload } from "../../security/token-payload"

export interface LoginPayload {
    email: string
    password: string
}

export interface LoginResult {
    token: string
    user: PublicUser
}

export class LoginUserUsecase {
    constructor(
        private readonly userRepository: IUserRepository,
        private readonly passwordHasher: IPasswordHasher,
        private readonly tokenGenerator: ITokenGenerator
    ) {}

    async execute(payload: LoginPayload): Promise<LoginResult> {
        const email = payload.email.trim().toLowerCase()

        const user = await this.userRepository.findByEmail(email)
        if (!user) {
            throw new UnauthorizedError("Aucun compte associé à cet email")
        }

        const isPasswordValid = await this.passwordHasher.compare(payload.password, user.props.password)
        if (!isPasswordValid) {
            throw new UnauthorizedError("Identifiants invalides")
        }

        const tokenPayload: TokenPayload = {
            userId: user.props.id,
            email: user.props.email,
            role: user.props.role,
        }

        return {
            token: this.tokenGenerator.generate(tokenPayload),
            user: user.toPublic(),
        }
    }
}
