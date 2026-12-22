import { Injectable } from '@nestjs/common';
import * as argon2 from 'argon2';
import * as crypto from 'crypto';
import { promisify } from 'node:util';

const pbkdf2 = promisify(crypto.pbkdf2);

@Injectable()
export class PasswordService {
  /**
   * Hashes a password using Argon2id with high-security parameters.
   */
  async hashPassword(password: string): Promise<string> {
    return argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 2 ** 16, // 64 MB
      timeCost: 3,
      parallelism: 1,
    });
  }

  /**
   * Verifies a plaintext password against an Argon2id hash.
   */
  async verifyPassword(hash: string, password: string): Promise<boolean> {
    try {
      if (this.isLegacyAcademyHash(hash)) {
        const [, , salt, digest] = hash.split('$');
        const expected = Buffer.from(digest, 'base64');
        const actual = await pbkdf2(password, salt, 120000, 32, 'sha256');
        return crypto.timingSafeEqual(actual, expected);
      }
      return await argon2.verify(hash, password);
    } catch {
      return false;
    }
  }

  isLegacyAcademyHash(hash: string): boolean {
    return /^academy-pbkdf2\$120000\$[A-Za-z0-9+/]{22}==\$[A-Za-z0-9+/]{43}=$/.test(hash);
  }

  /**
   * Generates a cryptographically secure random token.
   */
  generateSecureToken(bytes = 32): string {
    return crypto.randomBytes(bytes).toString('hex');
  }

  /**
   * Hashes an opaque token using SHA-256 for safe storage in the database.
   */
  hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }
}
