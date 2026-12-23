import { User, UserProps } from "../../domain/entities/user"
import { ValidationError } from "../../domain/errors/domain-errors"

describe("User entity", () => {
    const validProps: UserProps = {
        id: "user-1",
        email: "alice@eventhub.dev",
        password: "hashed:secret123",
        firstname: "Alice",
        lastname: "Martin",
        role: "organizer",
    }

    it("should not throw with valid props", () => {
        expect(() => new User(validProps).validateOrThrow()).not.toThrow()
    })

    it("should throw one error message per empty field", () => {
        const user = new User({ ...validProps, firstname: "", lastname: "  " })
        expect(() => user.validateOrThrow()).toThrow(
            new ValidationError("firstname is required, lastname is required")
        )
    })

    it("should throw with an unknown role", () => {
        const user = new User({ ...validProps, role: "superadmin" as any })
        expect(() => user.validateOrThrow()).toThrow("role is invalid")
    })

    it("should never expose the password", () => {
        expect(new User(validProps).toPublic()).not.toHaveProperty("password")
    })
})
