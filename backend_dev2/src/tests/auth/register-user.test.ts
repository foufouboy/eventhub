import { RegisterUserUsecase } from "../../application/usecases/auth/register-user.usecase"
import { User } from "../../domain/entities/user"
import { ConflictError, ValidationError } from "../../domain/errors/domain-errors"
import { MemoryUserRepository } from "../../infrastructure/repositories/memory-user-repository"
import { FakePasswordHasher } from "../utils/fake-password-hasher"
import { StaticIdGenerator } from "../utils/static-id-generator"

describe("Register user", () => {
    let userRepository: MemoryUserRepository
    let usecase: RegisterUserUsecase

    const validPayload = {
        email: "alice@eventhub.dev",
        password: "secret123",
        firstname: "Alice",
        lastname: "Martin",
        role: "organizer" as const,
    }

    beforeEach(() => {
        userRepository = new MemoryUserRepository()
        usecase = new RegisterUserUsecase(userRepository, new StaticIdGenerator("user-1"), new FakePasswordHasher())
    })

    describe("Scenario: valid payload", () => {
        it("should return the ID of the registered user", async () => {
            expect(await usecase.execute(validPayload)).toEqual("user-1")
        })

        it("should save the user with a hashed password", async () => {
            await usecase.execute(validPayload)
            const user = await userRepository.findById("user-1")
            expect(user!.props.password).toEqual("hashed:secret123")
            expect(user!.props.role).toEqual("organizer")
        })

        it("should normalize the email", async () => {
            await usecase.execute({ ...validPayload, email: "  Alice@EventHub.dev " })
            expect(await userRepository.findByEmail("alice@eventhub.dev")).not.toBeNull()
        })
    })

    describe("Scenario: email already used", () => {
        it("should throw a conflict error", async () => {
            await userRepository.save(new User({ ...validPayload, id: "existing", password: "hashed:x" }))
            await expect(usecase.execute(validPayload)).rejects.toThrow(new ConflictError("Cet email est déjà utilisé"))
        })
    })

    describe("Scenario: missing firstname", () => {
        it("should throw and save nothing", async () => {
            await expect(usecase.execute({ ...validPayload, firstname: "" })).rejects.toThrow(ValidationError)
            expect(userRepository.users).toHaveLength(0)
        })
    })
})
