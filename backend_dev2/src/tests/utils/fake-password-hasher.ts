import { IPasswordHasher } from "../../shared/interfaces/password-hasher.interface"

export class FakePasswordHasher implements IPasswordHasher {
    async hash(plainPassword: string) {
        return `hashed:${plainPassword}`
    }

    async compare(plainPassword: string, hashedPassword: string) {
        return hashedPassword === `hashed:${plainPassword}`
    }
}
