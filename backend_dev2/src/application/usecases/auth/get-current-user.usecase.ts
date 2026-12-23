import { PublicUser } from "../../../domain/entities/user"
import { NotFoundError } from "../../../domain/errors/domain-errors"
import { IUserRepository } from "../../../domain/interfaces/user-repository.interface"

export class GetCurrentUserUsecase {
    constructor(private readonly userRepository: IUserRepository) {}

    async execute(userId: string): Promise<PublicUser> {
        const user = await this.userRepository.findById(userId)
        if (!user) {
            throw new NotFoundError("Utilisateur introuvable")
        }
        return user.toPublic()
    }
}
