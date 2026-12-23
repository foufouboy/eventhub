import { IAuthenticator } from "../../application/security/authenticator.interface"
import { User } from "../../domain/entities/user"
import { UnauthorizedError } from "../../domain/errors/domain-errors"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"
import { ITokenGenerator } from "../../shared/interfaces/token-generator.interface"

export class JwtAuthenticator implements IAuthenticator {
    constructor(
        private readonly tokenGenerator: ITokenGenerator,
        private readonly userRepository: IUserRepository
    ) {}

    async authenticate(token: string): Promise<User> {
        const payload = this.tokenGenerator.verify(token)

        const user = await this.userRepository.findById(payload.userId)
        if (!user) {
            throw new UnauthorizedError("Utilisateur introuvable")
        }

        return user
    }
}
