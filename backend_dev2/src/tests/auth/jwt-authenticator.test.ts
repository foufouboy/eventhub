import { User } from "../../domain/entities/user"
import { UnauthorizedError } from "../../domain/errors/domain-errors"
import { MemoryUserRepository } from "../../infrastructure/repositories/memory-user-repository"
import { JwtAuthenticator } from "../../infrastructure/security/jwt-authenticator"
import { JwtTokenGenerator } from "../../infrastructure/security/jwt-token-generator"

describe("JwtAuthenticator", () => {
    const secret = "test-secret"
    const alice = new User({
        id: "alice",
        email: "alice@eventhub.dev",
        password: "hashed:secret123",
        firstname: "Alice",
        lastname: "Martin",
        role: "participant",
    })
    const payload = { userId: "alice", email: "alice@eventhub.dev", role: "participant" as const }

    let userRepository: MemoryUserRepository
    let authenticator: JwtAuthenticator
    const tokenGenerator = new JwtTokenGenerator(secret, 3600)

    beforeEach(async () => {
        userRepository = new MemoryUserRepository()
        await userRepository.save(alice)
        authenticator = new JwtAuthenticator(tokenGenerator, userRepository)
    })

    it("should return the user for a valid token", async () => {
        const user = await authenticator.authenticate(tokenGenerator.generate(payload))
        expect(user.props.id).toEqual("alice")
    })

    it("should reject an expired token", async () => {
        const expiredToken = new JwtTokenGenerator(secret, -10).generate(payload)
        await expect(authenticator.authenticate(expiredToken)).rejects.toThrow(new UnauthorizedError("Token expiré"))
    })

    it("should reject a token signed with another secret", async () => {
        const forgedToken = new JwtTokenGenerator("another-secret", 3600).generate(payload)
        await expect(authenticator.authenticate(forgedToken)).rejects.toThrow(new UnauthorizedError("Token invalide"))
    })

    it("should reject a malformed token", async () => {
        await expect(authenticator.authenticate("not-a-jwt")).rejects.toThrow("Token invalide")
    })

    it("should reject a valid token whose user no longer exists", async () => {
        const token = tokenGenerator.generate({ ...payload, userId: "deleted-user" })
        await expect(authenticator.authenticate(token)).rejects.toThrow("Utilisateur introuvable")
    })
})
