import jwt, { JwtPayload, TokenExpiredError } from "jsonwebtoken"
import { TokenPayload } from "../../application/security/token-payload"
import { UnauthorizedError } from "../../domain/errors/domain-errors"
import { ITokenGenerator } from "../../shared/interfaces/token-generator.interface"

export class JwtTokenGenerator implements ITokenGenerator {
    constructor(
        private readonly secret: string,
        private readonly expiresInSeconds: number
    ) {}

    generate(payload: TokenPayload): string {
        const { userId, email, role } = payload
        return jwt.sign({ userId, email, role }, this.secret, { expiresIn: this.expiresInSeconds })
    }

    verify(token: string): TokenPayload {
        try {
            const decoded = jwt.verify(token, this.secret) as JwtPayload & TokenPayload
            return { userId: decoded.userId, email: decoded.email, role: decoded.role }
        } catch (error) {
            if (error instanceof TokenExpiredError) {
                throw new UnauthorizedError("Token expiré")
            }
            throw new UnauthorizedError("Token invalide")
        }
    }
}
