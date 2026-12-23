import { ValidationError } from "../errors/domain-errors"

export const USER_ROLES = ["participant", "organizer", "admin"] as const
export type UserRole = (typeof USER_ROLES)[number]

export interface UserProps {
    id: string
    email: string
    password: string
    firstname: string
    lastname: string
    role: UserRole
}

export type PublicUser = Omit<UserProps, "password">

export class User {
    constructor(public props: UserProps) {}

    validateOrThrow() {
        const requiredFields: (keyof UserProps)[] = ["id", "email", "password", "firstname", "lastname", "role"]

        const errors = requiredFields
            .filter((field) => !this.props[field] || this.props[field].trim() === "")
            .map((field) => `${field} is required`)

        if (this.props.role && !USER_ROLES.includes(this.props.role)) {
            errors.push("role is invalid")
        }

        if (errors.length > 0) {
            throw new ValidationError(errors.join(", "))
        }
    }

    toPublic(): PublicUser {
        const { password, ...publicProps } = this.props
        return publicProps
    }
}
