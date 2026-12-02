import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { leadSchema } from '../src/shared/apiContracts';

describe('leadSchema Zod validation', () => {
  const validBase = {
    name: 'Ing. Roberto Mendoza',
    email: 'roberto@estudio-mendoza.com',
    phone: '+58 (412) 555-0199',
    service: 'Residencial',
    area: '500 - 1.500 m²',
    location: 'Altamira / La Castellana / Country Club',
    timeline: '2026 - 2027',
    comments: 'Parcela con pendiente moderada.',
    consent: true,
  };

  test('accepts valid payload with email and phone', () => {
    const res = leadSchema.safeParse(validBase);
    assert.equal(res.success, true);
  });

  test('accepts valid payload with only phone when email is blank', () => {
    const res = leadSchema.safeParse({ ...validBase, email: '' });
    assert.equal(res.success, true);
  });

  test('accepts valid payload with only email when phone is blank', () => {
    const res = leadSchema.safeParse({ ...validBase, phone: '' });
    assert.equal(res.success, true);
  });

  test('rejects invalid email format', () => {
    const res = leadSchema.safeParse({ ...validBase, email: 'correo-invalido' });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.error.flatten().fieldErrors.email?.[0]);
    }
  });

  test('rejects non-numeric phone strings with fewer than 7 digits', () => {
    const res = leadSchema.safeParse({ ...validBase, phone: 'abcdefg' });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.error.flatten().fieldErrors.phone?.[0]);
    }
  });

  test('rejects submission when both email and phone are missing', () => {
    const res = leadSchema.safeParse({ ...validBase, email: '', phone: '' });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.error.flatten().fieldErrors.email?.[0]);
    }
  });

  test('rejects submission when consent is false', () => {
    const res = leadSchema.safeParse({ ...validBase, consent: false });
    assert.equal(res.success, false);
    if (!res.success) {
      assert.ok(res.error.flatten().fieldErrors.consent?.[0]);
    }
  });
});
