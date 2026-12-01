import type { UserInput } from '@workspace/shared-contracts';
import { normalizeEmail } from '@workspace/shared-utils';

export function parseUserInput(input: unknown, partial: true): Partial<UserInput>;
export function parseUserInput(input: unknown, partial?: false): UserInput;
export function parseUserInput(input: unknown, partial = false): Partial<UserInput> {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Objet JSON attendu.');
  const values = input as Record<string, unknown>;
  const keys = Object.keys(values);
  if (!keys.length || keys.some(key => key !== 'name' && key !== 'email')) throw new Error('Champs attendus : name et email.');
  const result: Partial<UserInput> = {};
  if (!partial || Object.hasOwn(values, 'name')) {
    const name = typeof values['name'] === 'string' ? values['name'].trim() : '';
    if (!name || name.length > 120) throw new Error('Le nom doit contenir de 1 à 120 caractères.');
    result.name = name;
  }
  if (!partial || Object.hasOwn(values, 'email')) {
    const email = typeof values['email'] === 'string' ? normalizeEmail(values['email']) : '';
    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Adresse e-mail invalide.');
    result.email = email;
  }
  return result;
}
