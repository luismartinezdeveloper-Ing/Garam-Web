import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = 'http://localhost:3000';

describe('GARAM Constructores - API & Security Hardening Tests', () => {

  test('GET /api/health should return minimal healthy status without internal metrics', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.equal(data.status, 'healthy');
    assert.equal(data.service, 'GARAM Constructores API');
    assert.equal(typeof data.databaseConfigured, 'boolean');
    assert.equal(data.metrics, undefined);
    assert.equal(data.uptimeSeconds, undefined);
    assert.equal(data.geminiConfigured, undefined);
  });

  test('HTTP Response Headers must contain security headers', async () => {
    const res = await fetch(`${BASE_URL}/api/health`);
    assert.equal(res.headers.get('x-content-type-options'), 'nosniff');
    assert.equal(res.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
    assert.ok(res.headers.get('strict-transport-security'));
    assert.ok(res.headers.get('permissions-policy'));
    assert.ok(res.headers.get('content-security-policy-report-only'));
    assert.equal(res.headers.get('x-powered-by'), null);
  });

  test('GET /api/portfolio/data must return all 11 curated projects without legacy slides', async () => {
    const res = await fetch(`${BASE_URL}/api/portfolio/data`);
    assert.equal(res.status, 200);

    const data = await res.json();
    assert.ok(Array.isArray(data.projects));
    assert.equal(data.projects.length, 11);
    assert.equal(data.slides, undefined);

    const casa33 = data.projects.find((p: any) => p.id === 'casa-33');
    const casaAm = data.projects.find((p: any) => p.id === 'casa-am');

    assert.ok(casa33, 'Casa 33 must exist');
    assert.ok(casaAm, 'Casa AM must exist');
    assert.equal(casaAm.number, '02');
    assert.ok(casaAm.gallery.length >= 4, 'Casa AM must have photos in gallery');
  });

  test('POST /api/estimate must reject requests without contact info', async () => {
    const res = await fetch(`${BASE_URL}/api/estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Sin Contacto' }),
    });

    assert.equal(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes('canal de contacto') || data.error.includes('datos de la solicitud'));
  });

  test('POST /api/estimate should register valid inquiry with reference ticket', async () => {
    const res = await fetch(`${BASE_URL}/api/estimate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Arq. Valentina Mendoza',
        email: 'vmendoza@estudio-vm.com',
        phone: '+584120001122',
        service: 'Construcción Residencial de Lujo',
        area: '1.500 m²',
        location: 'La Castellana',
        timeline: '6 meses',
        consent: true,
      }),
    });

    assert.equal(res.status, 201);
    const data = await res.json();
    assert.equal(data.success, true);
    assert.ok(data.referenceId.startsWith('GARAM-'));
  });

  test('POST /api/chat/consultant must reject empty or oversized messages', async () => {
    const emptyRes = await fetch(`${BASE_URL}/api/chat/consultant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: '   ' }),
    });
    assert.equal(emptyRes.status, 400);

    const oversizedRes = await fetch(`${BASE_URL}/api/chat/consultant`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: 'a'.repeat(2100) }),
    });
    assert.equal(oversizedRes.status, 400);
  });

  test('GET /api/leads/export must reject unauthenticated or invalid key access for both formats', async () => {
    const jsonRes = await fetch(`${BASE_URL}/api/leads/export?format=json`);
    const csvRes = await fetch(`${BASE_URL}/api/leads/export?format=csv`);
    assert.ok([401, 503].includes(jsonRes.status));
    assert.ok([401, 503].includes(csvRes.status));

    const badKeyRes = await fetch(`${BASE_URL}/api/leads/export?format=csv`, {
      headers: { 'x-admin-key': 'invalid-key-attempt' },
    });
    assert.ok([401, 503].includes(badKeyRes.status));
  });
});
