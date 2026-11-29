import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AccountStatus } from '../../../common/enums/roles.enum';
import { UserEntity } from '../../users/entities/user.entity';
import { toAdminUserResponse } from '../users/admin-user-response';

@Injectable()
export class AdminDashboardService {
  constructor(
    @InjectRepository(UserEntity)
    private readonly userRepository: Repository<UserEntity>,
  ) {}

  async getOverview() {
    const [totalUsers, activeUsers, pendingVerification, suspendedUsers] =
      await Promise.all([
        this.userRepository.count(),
        this.userRepository.count({
          where: { status: AccountStatus.ACTIVE },
        }),
        this.userRepository.count({
          where: { status: AccountStatus.PENDING_VERIFICATION },
        }),
        this.userRepository.count({
          where: { status: AccountStatus.SUSPENDED },
        }),
      ]);

    return {
      totalUsers,
      activeUsers,
      pendingVerification,
      suspendedUsers,
    };
  }

  async getRegistrations(range: number) {
    const today = new Date();
    const start = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()),
    );
    start.setUTCDate(start.getUTCDate() - range + 1);
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + range);

    const rows = await this.userRepository
      .createQueryBuilder('user')
      .select('DATE(user.createdAt)', 'date')
      .addSelect('COUNT(user.id)', 'count')
      .where('user.createdAt >= :start', { start })
      .andWhere('user.createdAt < :end', { end })
      .groupBy('DATE(user.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany<{ date: string | Date; count: string }>();

    const countsByDate = new Map(
      rows.map((row) => [
        row.date instanceof Date
          ? row.date.toISOString().slice(0, 10)
          : String(row.date).slice(0, 10),
        Number(row.count),
      ]),
    );

    const registrations = Array.from({ length: range }, (_, index) => {
      const date = new Date(start);
      date.setUTCDate(start.getUTCDate() + index);
      const dateKey = date.toISOString().slice(0, 10);
      return { date: dateKey, count: countsByDate.get(dateKey) ?? 0 };
    });

    return { range, registrations };
  }

  async getRecentUsers() {
    const users = await this.userRepository.find({
      order: { createdAt: 'DESC', id: 'ASC' },
      take: 5,
    });
    return users.map(toAdminUserResponse);
  }
}
