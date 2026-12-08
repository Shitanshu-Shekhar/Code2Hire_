import test, { after, before, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import app from '../src/app.js';
import { connectDB, disconnectDB } from '../src/config/db.js';
import User from '../src/models/User.js';

let mongod;

before(async () => {
  mongod = await MongoMemoryServer.create();
  await connectDB(mongod.getUri());
});

after(async () => {
  await disconnectDB();
  if (mongod) await mongod.stop();
});

beforeEach(async () => {
  await User.deleteMany({});
});

test('GET /api/health returns connected status', async () => {
  const res = await request(app).get('/api/health');
  assert.equal(res.status, 200);
  assert.equal(res.body.success, true);
  assert.equal(res.body.database, 'connected');
});

test('Auth workflow: register, duplicate email rejection, login, protected /me, invalid token', async () => {
  const payload = {
    name: 'Shitanshu Shekhar',
    email: 'shitanshu@example.com',
    password: 'StrongPassword123',
    college: 'NIT',
    degree: 'B.Tech CSE',
    graduationYear: 2026,
    targetRole: 'Software Engineer',
  };

  // Register
  const regRes = await request(app).post('/api/auth/register').send(payload);
  assert.equal(regRes.status, 201);
  assert.equal(regRes.body.success, true);
  assert.ok(regRes.body.data.token);
  assert.equal(regRes.body.data.user.email, payload.email);
  assert.equal(regRes.body.data.user.passwordHash, undefined);

  // Duplicate email
  const dupRes = await request(app).post('/api/auth/register').send(payload);
  assert.equal(dupRes.status, 409);
  assert.equal(dupRes.body.success, false);

  // Invalid password login
  const badLogin = await request(app)
    .post('/api/auth/login')
    .send({ email: payload.email, password: 'WrongPassword' });
  assert.equal(badLogin.status, 401);

  // Valid login
  const loginRes = await request(app)
    .post('/api/auth/login')
    .send({ email: payload.email, password: payload.password });
  assert.equal(loginRes.status, 200);
  const token = loginRes.body.data.token;
  assert.ok(token);

  // Protected /me without token
  const unauthMe = await request(app).get('/api/auth/me');
  assert.equal(unauthMe.status, 401);

  // Protected /me with token
  const meRes = await request(app)
    .get('/api/auth/me')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(meRes.status, 200);
  assert.equal(meRes.body.data.user.email, payload.email);

  // Logout
  const logoutRes = await request(app)
    .post('/api/auth/logout')
    .set('Authorization', `Bearer ${token}`);
  assert.equal(logoutRes.status, 200);
});
