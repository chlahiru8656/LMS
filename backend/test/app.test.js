const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');
const { publicRegistrationRole } = require('../src/config/authPolicy');

test('public registration policy always assigns student', () => {
  assert.equal(publicRegistrationRole(), 'student');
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
