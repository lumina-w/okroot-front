import { describe, expect, it } from 'vitest';

import { normalizeError } from './errorNormalizer';

describe('normalizeError', () => {
  it('handles {error, detail} envelope', () => {
    const out = normalizeError({ error: 'Email ya existe', detail: { email: ['dup'] } }, 400);
    expect(out.message).toBe('Email ya existe');
    expect(out.code).toBe('email_ya_existe');
    expect(out.status).toBe(400);
  });

  it('handles {detail: string, code}', () => {
    const out = normalizeError(
      { detail: 'Token is blacklisted', code: 'token_not_valid' },
      401,
    );
    expect(out.message).toBe('Token is blacklisted');
    expect(out.code).toBe('token_not_valid');
  });

  it('handles {detail: {field: [...]}}', () => {
    const out = normalizeError(
      { detail: { email: ['Already in use'], password: ['too short'] } },
      400,
    );
    expect(out.message).toBe('Already in use');
    expect(out.code).toBe('validation_error');
    expect(out.field).toBe('email');
  });

  it('handles top-level DRF field arrays', () => {
    const out = normalizeError({ email: ['Already in use'] }, 400);
    expect(out.field).toBe('email');
    expect(out.code).toBe('validation_error');
  });

  it('falls back to {message}', () => {
    const out = normalizeError({ message: 'Boom', code: 'boom' }, 500);
    expect(out.message).toBe('Boom');
    expect(out.code).toBe('boom');
  });

  it('falls back for unknown shapes', () => {
    const out = normalizeError({ totally: 'random' }, 500);
    expect(out.code).toBe('unknown_error');
  });

  it('handles null/non-object input', () => {
    expect(normalizeError(null).code).toBe('unknown_error');
    expect(normalizeError('string').code).toBe('unknown_error');
  });
});
