import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service.js';
import { MailService } from '../mail/mail.service.js';
import { UsersService } from '../users/users.service.js';

describe('AuthService', () => {
  let service: AuthService;
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: { findByEmail: vi.fn(), create: vi.fn(), toPublicUser: vi.fn() } },
        { provide: MailService, useValue: { sendWelcomeEmail: vi.fn() } },
        { provide: JwtService, useValue: { signAsync: vi.fn() } },
        { provide: ConfigService, useValue: { get: vi.fn(() => '') } },
      ],
    }).compile();
    service = module.get<AuthService>(AuthService);
  });
  it('should be defined', () => { expect(service).toBeDefined(); });
});
