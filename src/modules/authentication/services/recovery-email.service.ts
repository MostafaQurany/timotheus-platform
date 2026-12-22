import { Injectable, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class RecoveryEmailService {
  constructor(private readonly config: ConfigService) {}

  assertConfigured() {
    if (!this.config.get('SMTP_HOST') || !this.config.get('SMTP_FROM') || !this.config.get('ACADEMY_PUBLIC_URL')) {
      throw new ServiceUnavailableException('Password recovery is temporarily unavailable');
    }
  }

  async send(email: string, token: string, minutes: number) {
    this.assertConfigured();
    const host = this.config.getOrThrow<string>('SMTP_HOST');
    const port = Number(this.config.get('SMTP_PORT', '587'));
    const secure = this.config.get('SMTP_SECURE', 'false') === 'true' || port === 465;
    const loopback = ['127.0.0.1', 'localhost', '::1'].includes(host);
    const testMode = this.config.get('NODE_ENV') !== 'production' && loopback && this.config.get('SMTP_REQUIRE_TLS') === 'false';
    const username = this.config.get<string>('SMTP_USER');
    const password = this.config.get<string>('SMTP_PASSWORD');
    const transport = nodemailer.createTransport({ host, port, secure, requireTLS: !secure && !testMode,
      ...(username && password ? { auth: { user: username, pass: password } } : {}),
      connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000,
      disableFileAccess: true, disableUrlAccess: true });
    const link = new URL(this.config.getOrThrow<string>('ACADEMY_PUBLIC_URL'));
    link.searchParams.set('reset', token);
    await transport.sendMail({ from: this.config.getOrThrow<string>('SMTP_FROM'), to: email,
      subject: 'Timotheus Academy · Password reset',
      text: `Reset your Timotheus account password using the following link within ${minutes} minutes.\n${link.toString()}\nIf you did not request this, you can ignore this message.\n\nإعادة تعيين كلمة مرور حساب تيموثاوس عبر الرابط أعلاه.\nSetze dein Timotheus-Passwort über den Link oben zurück.` });
  }
}
