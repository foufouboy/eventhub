import { LoginUserUsecase } from "../../application/usecases/auth/login-user.usecase"
import { User } from "../../domain/entities/user"
import { UnauthorizedError } from "../../domain/errors/domain-errors"
import { MemoryUserRepository } from "../../infrastructure/repositories/memory-user-repository"
import { FakePasswordHasher } from "../utils/fake-password-hasher"
import { FakeTokenGenerator } from "../utils/fake-token-generator"

describe("Login user", () => {
    const alice = new User({
        id: "alice",
        email: "alice@eventhub.dev",
        password: "hashed:secret123",
        firstname: "Alice",
        lastname: "Martin",
        role: "organizer",
    })

    let usecase: LoginUserUsecase
    const tokenGenerator = new FakeTokenGenerator()

    beforeEach(async () => {
        const userRepository = new MemoryUserRepository()
        await userRepository.save(alice)
        usecase = new LoginUserUsecase(userRepository, new FakePasswordHasher(), tokenGenerator)
    })

    describe("Scenario: valid credentials", () => {
        it("should return a token containing the user id, email and role", async () => {
            const { token } = await usecase.execute({ email: "alice@eventhub.dev", password: "secret123" })
            expect(tokenGenerator.verify(token)).toEqual({ userId: "alice", email: "alice@eventhub.dev", role: "organizer" })
        })

        it("should return the user without its password", async () => {
            const { user } = await usecase.execute({ email: "ALICE@eventhub.dev", password: "secret123" })
            expect(user).toEqual({ id: "alice", email: "alice@eventhub.dev", firstname: "Alice", lastname: "Martin", role: "organizer" })
        })
    })

    describe("Scenario: wrong password", () => {
        it("should throw an unauthorized error", async () => {
            await expect(usecase.execute({ email: "alice@eventhub.dev", password: "wrong" })).rejects.toThrow(UnauthorizedError)
        })
    })

    describe("Scenario: unknown email", () => {
        it("should throw an unauthorized error", async () => {
            await expect(usecase.execute({ email: "bob@eventhub.dev", password: "secret123" })).rejects.toThrow(UnauthorizedError)
        })
    })
})
