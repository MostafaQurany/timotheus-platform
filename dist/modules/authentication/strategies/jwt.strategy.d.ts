import { Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { UserEntity } from '../../users/entities/user.entity';
import { SessionEntity } from '../../users/entities/session.entity';
export interface JwtPayload {
    sub: string;
    email: string;
    role: string;
    sid: string;
}
declare const JwtStrategy_base: new (...args: any[]) => Strategy;
export declare class JwtStrategy extends JwtStrategy_base {
    private readonly userRepository;
    private readonly sessionRepository;
    constructor(configService: ConfigService, userRepository: Repository<UserEntity>, sessionRepository: Repository<SessionEntity>);
    validate(payload: JwtPayload): Promise<UserEntity & {
        sid: string;
    }>;
}
export {};
