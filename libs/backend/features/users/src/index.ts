import { BadRequestException, Body, ConflictException, Controller, Delete, DynamicModule, Get, HttpCode, Inject, Module, NotFoundException, Param, ParseUUIDPipe, Patch, Post, Type } from '@nestjs/common';
import type { User, UserInput } from '@workspace/shared-contracts';
import { parseUserInput } from './user-input';

export abstract class UsersRepository {
  abstract list(): Promise<User[]>;
  abstract find(id: string): Promise<User | null>;
  abstract create(input: UserInput): Promise<User>;
  abstract update(id: string, input: Partial<UserInput>): Promise<User | null>;
  abstract delete(id: string): Promise<User | null>;
}

export class DuplicateEmailError extends Error {}

function validate(body: unknown): UserInput;
function validate(body: unknown, partial: true): Partial<UserInput>;
function validate(body: unknown, partial?: true): Partial<UserInput> {
  try {
    return partial ? parseUserInput(body, true) : parseUserInput(body);
  } catch (error) {
    throw new BadRequestException(error instanceof Error ? error.message : 'Données invalides.');
  }
}

function existing(user: User | null): User {
  if (!user) throw new NotFoundException('Utilisateur introuvable.');
  return user;
}

async function handleWrite<T>(result: Promise<T>): Promise<T> {
  try {
    return await result;
  } catch (error) {
    if (error instanceof DuplicateEmailError) throw new ConflictException('Cette adresse est déjà utilisée.');
    throw error;
  }
}

@Controller('users')
class UsersController {
  constructor(@Inject(UsersRepository) private readonly users: UsersRepository) {}

  @Get() list() { return this.users.list(); }

  @Get(':id')
  async find(@Param('id', new ParseUUIDPipe({ version: '7' })) id: string) {
    return existing(await this.users.find(id));
  }

  @Post()
  create(@Body() body: unknown) {
    return handleWrite(this.users.create(validate(body)));
  }

  @Patch(':id')
  async update(@Param('id', new ParseUUIDPipe({ version: '7' })) id: string, @Body() body: unknown) {
    return existing(await handleWrite(this.users.update(id, validate(body, true))));
  }

  @Delete(':id')
  @HttpCode(204)
  async delete(@Param('id', new ParseUUIDPipe({ version: '7' })) id: string) {
    existing(await this.users.delete(id));
  }
}

@Module({})
export class UsersModule {
  static register(infrastructure: Type<unknown>): DynamicModule {
    return {
      module: UsersModule,
      controllers: [UsersController],
      imports: [infrastructure],
    };
  }
}
