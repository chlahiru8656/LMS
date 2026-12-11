const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const { requestedRegistrationRole, isStrongPassword } = require('../src/config/authPolicy');
const { isFutureBooking } = require('../src/utils/bookingTime');

test('registration allows requested non-admin roles but never master admin', () => {
  assert.equal(requestedRegistrationRole('student'), 'student');
  assert.equal(requestedRegistrationRole('lab_incharge'), 'lab_incharge');
  assert.equal(requestedRegistrationRole(undefined), 'student');
  assert.equal(requestedRegistrationRole('master_admin'), null);
  assert.equal(requestedRegistrationRole('unknown'), null);
});

test('password policy requires eight characters and four character classes', () => {
  assert.equal(isStrongPassword('Abcd123!'), true);
  assert.equal(isStrongPassword('Abc123!'), false);
  assert.equal(isStrongPassword('abcdefgh!'), false);
  assert.equal(isStrongPassword('ABCDEFGH1'), false);
  assert.equal(isStrongPassword('Abcdefg1'), false);
  assert.equal(isStrongPassword('        '), false);
});

test('booking time accepts HH:mm:ss and rejects invalid or past values', () => {
  const now = new Date('2026-12-11T09:00:00Z');
  assert.equal(isFutureBooking('2026-12-11', '10:00:00', now, 'UTC'), true);
  assert.equal(isFutureBooking('2026-12-11', '10:00', now, 'UTC'), true);
  assert.equal(isFutureBooking('2026-12-11', '08:59:59', now, 'UTC'), false);
  assert.equal(isFutureBooking('2026-02-30', '10:00:00', now, 'UTC'), false);
});

test('health endpoint responds successfully', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(response.body.status, 'OK');
});

test('unknown API endpoint returns 404 JSON', async () => {
  const response = await request(app).get('/api/not-a-real-endpoint');
  assert.equal(response.status, 404);
  assert.equal(response.body.message, 'API endpoint not found.');
});
