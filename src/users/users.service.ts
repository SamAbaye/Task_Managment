import { Injectable } from '@nestjs/common';
export interface UserRecord { id: number; name: string; email: string; passwordHash: string; role: 'user' | 'staff'; }
@Injectable()
export class UsersService {
  private readonly users = new Map<number, UserRecord>();
  private nextId = 1;
  findByEmail(email: string) { return [...this.users.values()].find((user) => user.email === email.trim().toLowerCase()); }
  findById(id: number) { return this.users.get(id); }
  create(input: Omit<UserRecord, 'id'>) { const user = { ...input, id: this.nextId++ }; this.users.set(user.id, user); return user; }
  toPublicUser(user: UserRecord) { const { id, name, email, role } = user; return { id, name, email, role }; }
}
