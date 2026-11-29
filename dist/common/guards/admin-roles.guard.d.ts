import { CanActivate, ExecutionContext } from '@nestjs/common';
export declare class AdminRolesGuard implements CanActivate {
    canActivate(context: ExecutionContext): boolean;
}
