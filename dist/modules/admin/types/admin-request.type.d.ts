import { Request } from 'express';
import { UserEntity } from '../../users/entities/user.entity';
export type AdminRequest = Request & {
    user: UserEntity & {
        sid: string;
    };
};
