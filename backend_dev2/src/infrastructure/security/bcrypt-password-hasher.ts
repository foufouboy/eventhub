import bcrypt from "bcryptjs"
import { IPasswordHasher } from "../../shared/interfaces/password-hasher.interface"

export class BcryptPasswordHasher implements IPasswordHasher {
    constructor(private readonly saltRounds: number = 10) {}

    hash(plainPassword: string): Promise<string> {
        return bcrypt.hash(plainPassword, this.saltRounds)
    }

    compare(plainPassword: string, hashedPassword: string): Promise<boolean> {
        return bcrypt.compare(plainPassword, hashedPassword)
    }
}
