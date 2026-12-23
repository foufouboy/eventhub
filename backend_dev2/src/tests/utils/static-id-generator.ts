import { IIdGenerator } from "../../shared/interfaces/id-generator.interface"

export class StaticIdGenerator implements IIdGenerator {
    constructor(private readonly id: string = "event-1") {}

    generate(): string {
        return this.id
    }
}
