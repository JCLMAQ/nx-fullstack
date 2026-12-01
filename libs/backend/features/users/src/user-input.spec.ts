import { describe, expect, it } from 'vitest';
import { parseUserInput } from './user-input';

describe('Validation Users', () => {
  it('normalise les champs saisis', () => {
    expect(parseUserInput({ name: ' Alice ', email: ' ALICE@EXAMPLE.COM ' }))
      .toEqual({ name: 'Alice', email: 'alice@example.com' });
  });

  it('accepte une modification partielle sans écraser les autres champs', () => {
    expect(parseUserInput({ name: 'Bob' }, true)).toEqual({ name: 'Bob' });
  });

  it.each([null, [], {}, { name: 'Alice' }, { name: ' ', email: 'alice@example.com' },
    { name: 'Alice', email: 'invalide' }, { name: 'Alice', email: 'alice@example.com', id: 1 }])
    ('rejette une saisie invalide : %j', input => {
      expect(() => parseUserInput(input)).toThrow();
    });
});
