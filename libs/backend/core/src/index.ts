import { Controller, Get } from '@nestjs/common';

export function requiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) throw new Error(`Variable requise : ${key}`);
  return value;
}

@Controller('health')
export class HealthController {
  @Get()
  status() {
    return { status: 'ok' };
  }
}
