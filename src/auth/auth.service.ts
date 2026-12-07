import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { MailService } from '../mail/mail.service.js';
import { UsersService } from '../users/users.service.js';
import type { RegisterDto } from './dto/register.dto.js';

const DUMMY_PASSWORD_HASH = bcrypt.hashSync('task-manager-invalid-login-dummy', 12);
@Injectable()
export class AuthService {
  private readonly staffEmails: Set<string>;
  constructor(private readonly users: UsersService, private readonly mail: MailService, private readonly jwt: JwtService, config: ConfigService) {
    this.staffEmails = new Set((config.get<string>('STAFF_EMAILS') ?? '').split(',').map((email) => email.trim().toLowerCase()).filter(Boolean));
  }
  async register(dto: RegisterDto) {
    const email = dto.email.trim().toLowerCase();
    if (this.users.findByEmail(email)) throw new ConflictException('Email already registered');
    const user = this.users.create({ name: dto.name.trim(), email, passwordHash: await bcrypt.hash(dto.password, 12), role: this.staffEmails.has(email) ? 'staff' : 'user' });
    await this.mail.sendWelcomeEmail(user.email, user.name);
    return { message: 'Account created', user: this.users.toPublicUser(user) };
  }
  async login(email: string, password: string) {
    const user = this.users.findByEmail(email);
    const validPassword = user ? await bcrypt.compare(password, user.passwordHash) : await bcrypt.compare(password, '$2b$12$C6UzMDM.H6dfI/f/IKcEe.4O6cZ6Y5rM4qv8A2EZ9fW9iOqQYQnQnQK');
    if (!user || !validPassword) throw new UnauthorizedException('Invalid email or password');
    return { access_token: await this.jwt.signAsync({ sub: user.id, email: user.email, role: user.role }) };
  }
}


