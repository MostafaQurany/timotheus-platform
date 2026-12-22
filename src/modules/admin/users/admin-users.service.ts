import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { AccountStatus, UserRole } from '../../../common/enums/roles.enum';
import { SessionEntity } from '../../users/entities/session.entity';
import { UserEntity } from '../../users/entities/user.entity';
import { AdminUsersQueryDto } from './dto/admin-users-query.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { toAdminUserResponse } from './admin-user-response';

type AdminActor = {
  id: string;
  role: UserRole;
};

@Injectable()
export class AdminUsersService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
    @InjectRepository(SessionEntity)
    private readonly sessionRepository: Repository<SessionEntity>,
  ) {}

  async findAll(query: AdminUsersQueryDto) {
    if (
      query.registeredFrom &&
      query.registeredTo &&
      new Date(query.registeredFrom) > new Date(query.registeredTo)
    ) {
      throw new BadRequestException(
        'registeredFrom must be earlier than registeredTo',
      );
    }

    const queryBuilder = this.userRepository.createQueryBuilder('user');

    if (query.search?.trim()) {
      queryBuilder.andWhere(
        '(LOWER(user.fullName) LIKE LOWER(:search) OR LOWER(user.email) LIKE LOWER(:search))',
        { search: `%${query.search.trim()}%` },
      );
    }

    if (query.status) {
      queryBuilder.andWhere('user.status = :status', {
        status: query.status,
      });
    }

    if (query.accountType) {
      queryBuilder.andWhere('user.role = :accountType', {
        accountType: query.accountType,
      });
    }

    if (query.emailVerified === 'true') {
      queryBuilder.andWhere('user.emailVerifiedAt IS NOT NULL');
    } else if (query.emailVerified === 'false') {
      queryBuilder.andWhere('user.emailVerifiedAt IS NULL');
    }

    if (query.registeredFrom) {
      queryBuilder.andWhere('user.createdAt >= :registeredFrom', {
        registeredFrom: query.registeredFrom,
      });
    }

    if (query.registeredTo) {
      queryBuilder.andWhere('user.createdAt <= :registeredTo', {
        registeredTo: query.registeredTo,
      });
    }

    const [users, total] = await queryBuilder
      .orderBy('user.createdAt', 'DESC')
      .addOrderBy('user.id', 'ASC')
      .skip((query.page - 1) * query.limit)
      .take(query.limit)
      .getManyAndCount();

    return {
      data: users.map(toAdminUserResponse),
      meta: {
        page: query.page,
        limit: query.limit,
        total,
        totalPages: Math.ceil(total / query.limit),
      },
    };
  }

  async findOne(id: string) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User was not found');
    }

    return toAdminUserResponse(user);
  }

  async updateStatus(
    id: string,
    dto: UpdateUserStatusDto,
    actor: AdminActor,
  ) {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User was not found');
    }

    if (user.id === actor.id && user.status !== dto.status) {
      throw new ForbiddenException('Admins cannot change their own status');
    }

    if (
      user.role === UserRole.SUPER_ADMIN &&
      actor.role !== UserRole.SUPER_ADMIN
    ) {
      throw new ForbiddenException(
        'Only a super admin can manage a super admin account',
      );
    }

    if (user.role === UserRole.ADMIN && actor.role === UserRole.ADMIN) {
      throw new ForbiddenException(
        'Only a super admin can manage an admin account',
      );
    }

    if (user.status !== dto.status) {
      user.status = dto.status;
      await this.userRepository.save(user);

      if (dto.status !== AccountStatus.ACTIVE) {
        await this.sessionRepository.update(
          { userId: user.id, revokedAt: IsNull() },
          { revokedAt: new Date() },
        );
      }
    }

    return toAdminUserResponse(user);
  }
}
