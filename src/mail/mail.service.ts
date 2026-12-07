import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter?: nodemailer.Transporter;
  private readonly sender: string;
  constructor(config: ConfigService) {
    this.sender = config.get<string>('SMTP_FROM') ?? config.get<string>('SMTP_USER') ?? 'Task Manager <no-reply@example.com>';
    const host = config.get<string>('SMTP_HOST'); const user = config.get<string>('SMTP_USER'); const pass = config.get<string>('SMTP_PASS');
    if (host && user && pass) { const port = Number(config.get<string>('SMTP_PORT') ?? 587); this.transporter = nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass } }); }
  }
  async sendWelcomeEmail(to: string, name: string): Promise<void> {
    if (!this.transporter) { this.logger.warn('SMTP is not configured; welcome email was skipped'); return; }
    try { await this.transporter.sendMail({ from: this.sender, to, subject: 'Welcome to Task Manager', text: `Hello ${name}, your account is ready.`, html: `<h2>Welcome, ${this.escapeHtml(name)}!</h2><p>Your account is ready.</p>` }); }
    catch (error) { this.logger.error('Welcome email could not be sent', error); }
  }
  private escapeHtml(value: string): string { return value.replace(/[&<>"']/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character] ?? character); }
}

