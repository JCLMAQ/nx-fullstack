import { Inject, Injectable, Module, OnModuleDestroy } from '@nestjs/common';
import postgres from '@prisma/orm-postgres/runtime';
import { contractFromJson } from '@prisma/orm-postgres/static';
import { requiredEnv } from '@workspace/backend-core';
import { DuplicateEmailError, UsersRepository } from '@workspace/backend-users';
import type { UserInput } from '@workspace/shared-contracts';
import type { Contract } from './generated/contract.d';
import contractJson from './generated/contract.json' with { type: 'json' };

const contract = contractFromJson<Contract>(contractJson);

@Injectable()
export class PrismaService implements OnModuleDestroy {
  readonly client = postgres({ contract, url: requiredEnv('DATABASE_URL') });

  onModuleDestroy() {
    return this.client.close();
  }
}

async function write<T>(query: PromiseLike<T>): Promise<T> {
  try {
    return await query;
  } catch (error) {
    // Runtime errors can wrap the PostgreSQL driver error in a cause.
    let item: unknown = error;
    for (let depth = 0; depth < 5 && item && typeof item === 'object'; depth++) {
      if (('sqlState' in item && item.sqlState === '23505') || ('code' in item && item.code === '23505')) {
        throw new DuplicateEmailError();
      }
      item = 'cause' in item ? item.cause : undefined;
    }
    throw error;
  }
}

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  private get users() { return this.prisma.client.orm.public.User; }
  async list() { return this.users.orderBy(u => u.id.asc()).all(); }
  async find(id: number) { return this.users.where({ id }).first(); }
  async create(input: UserInput) { return write(this.users.create(input)); }
  async update(id: number, input: Partial<UserInput>) { return write(this.users.where({ id }).update(input)); }
  async delete(id: number) { return this.users.where({ id }).delete(); }
}

@Module({ providers: [PrismaService, { provide: UsersRepository, useClass: PrismaUsersRepository }], exports: [UsersRepository] })
export class DatabaseModule {}
