import { UserRole } from "../../domain/entities/user"

export interface TokenPayload {
    userId: string
    email: string
    role: UserRole
}
