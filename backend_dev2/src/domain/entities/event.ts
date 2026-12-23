import { ValidationError } from "../errors/domain-errors"

export interface EventProps {
    id: string
    title: string
    description: string
    startDate: Date
    venueId: string
    capacity: number
    price: number
    organizerId: string
    categoryId: string
    imageUrl: string | null
    createdAt: Date
    updatedAt: Date
}

export class Event {
    constructor(public props: EventProps) {}

    hasEmptyTitle() {
        return !this.props.title || this.props.title.trim() === ""
    }

    hasInvalidStartDate() {
        return !(this.props.startDate instanceof Date) || Number.isNaN(this.props.startDate.getTime())
    }

    isInThePast(now: Date) {
        return this.props.startDate.getTime() <= now.getTime()
    }

    hasNoVenue() {
        return !this.props.venueId
    }

    hasInvalidCapacity() {
        return !Number.isInteger(this.props.capacity) || this.props.capacity < 1
    }

    hasInvalidPrice() {
        return !Number.isFinite(this.props.price) || this.props.price < 0
    }

    validateOrThrow(now: Date) {
        if (this.hasEmptyTitle()) {
            throw new ValidationError("Title is required")
        }
        if (this.hasInvalidStartDate()) {
            throw new ValidationError("Start date is invalid")
        }
        if (this.isInThePast(now)) {
            throw new ValidationError("Start date must be in the future")
        }
        if (this.hasNoVenue()) {
            throw new ValidationError("Venue is required")
        }
        if (this.hasInvalidCapacity()) {
            throw new ValidationError("Capacity must be at least 1")
        }
        if (this.hasInvalidPrice()) {
            throw new ValidationError("Price must be a positive number")
        }
    }
}
