import { randomUUID } from "crypto"
import { IIdGenerator } from "../../shared/interfaces/id-generator.interface"

export class UuidIdGenerator implements IIdGenerator {
    generate(): string {
        return randomUUID()
    }
}
