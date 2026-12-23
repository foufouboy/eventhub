import { IDateGenerator } from "../../shared/interfaces/date-generator.interface"

export class FixedDateGenerator implements IDateGenerator {
    constructor(private readonly date: Date) {}

    now(): Date {
        return this.date
    }
}
