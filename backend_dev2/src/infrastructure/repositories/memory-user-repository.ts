import { User } from "../../domain/entities/user"
import { IUserRepository } from "../../domain/interfaces/user-repository.interface"

export class MemoryUserRepository implements IUserRepository {
    public users: User[] = []

    async findByEmail(email: string): Promise<User | null> {
        return this.users.find((u) => u.props.email === email) ?? null
    }

    async findById(id: string): Promise<User | null> {
        return this.users.find((u) => u.props.id === id) ?? null
    }

    async save(user: User): Promise<void> {
        this.users.push(user)
    }
}
