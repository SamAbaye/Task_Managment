import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UsersService } from '../users/users.service.js';
interface JwtPayload { sub: number; }
@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(config: ConfigService, private readonly users: UsersService) { super({ jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(), ignoreExpiration: false, secretOrKey: config.getOrThrow<string>('JWT_SECRET') }); }
    async validate(payload: JwtPayload) {
        const user = this.users.findById(payload.sub);
        if (!user) throw new UnauthorizedException('Invalid access token');
        return { userId: user.id, email: user.email, role: user.role };
    }
}
