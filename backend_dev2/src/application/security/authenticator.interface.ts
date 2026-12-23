import { User } from "../../domain/entities/user"

export interface IAuthenticator {
    authenticate(token: string): Promise<User>
}
