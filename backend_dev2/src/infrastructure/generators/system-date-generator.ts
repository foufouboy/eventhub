import { IDateGenerator } from "../../shared/interfaces/date-generator.interface"

export class SystemDateGenerator implements IDateGenerator {
    now(): Date {
        return new Date()
    }
}
