import { TokenPayload } from "../../application/security/token-payload"
import { UnauthorizedError } from "../../domain/errors/domain-errors"
import { ITokenGenerator } from "../../shared/interfaces/token-generator.interface"

export class FakeTokenGenerator implements ITokenGenerator {
    generate(payload: TokenPayload) {
        return `token:${JSON.stringify(payload)}`
    }

    verify(token: string): TokenPayload {
        if (!token.startsWith("token:")) throw new UnauthorizedError("Token invalide")
        return JSON.parse(token.slice("token:".length))
    }
}
