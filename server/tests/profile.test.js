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

async function registerTestUser(email = 'profile.test@example.com') {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test Student',
    email,
    password: 'StrongPassword123',
    college: 'NIT Test',
    degree: 'B.Tech CSE',
    graduationYear: 2026,
    targetRole: 'Software Engineer',
  });
  assert.equal(res.status, 201);
  return {
    token: res.body.data.token,
    user: res.body.data.user,
  };
}

test('Profile workflow: fetch, update all fields, deduplicate skills, preserve partial URLs, enforce auth & user isolation', async () => {
  const userA = await registerTestUser('usera@example.com');
  const userB = await registerTestUser('userb@example.com');

  // Unauthenticated access rejected
  const unauthGet = await request(app).get('/api/users/profile');
  assert.equal(unauthGet.status, 401);

  const unauthPut = await request(app).put('/api/users/profile').send({ name: 'Hacker' });
  assert.equal(unauthPut.status, 401);

  // Full valid profile update including GitHub, LinkedIn, skills (with case-insensitive duplicates), photo
  const updateRes = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({
      _id: userB.user.id, // attempt to spoof target ID must be ignored
      id: userB.user.id,
      email: 'spoofed@evil.com', // immutable email must be ignored
      name: '  Aarav Verma  ',
      college: 'IIIT Hyderabad',
      degree: 'B.Tech ECE',
      graduationYear: 2027,
      targetRole: 'Backend Engineer',
      technicalSkills: ['Java', 'java', 'React.js', 'SQL', 'sql', '  Node.js  ', ''],
      githubUrl: 'https://github.com/aarav-verma',
      linkedinUrl: 'https://www.linkedin.com/in/aarav-verma-dev',
      avatarUrl: 'data:image/jpeg;base64,/9j/4AAQSkZJRg==',
    });

  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.body.success, true);
  const saved = updateRes.body.data.user;
  assert.equal(saved.id, userA.user.id);
  assert.equal(saved.email, 'usera@example.com');
  assert.equal(saved.name, 'Aarav Verma');
  assert.equal(saved.college, 'IIIT Hyderabad');
  assert.equal(saved.degree, 'B.Tech ECE');
  assert.equal(saved.graduationYear, 2027);
  assert.equal(saved.targetRole, 'Backend Engineer');
  assert.deepEqual(saved.technicalSkills, ['Java', 'React.js', 'SQL', 'Node.js']);
  assert.equal(saved.githubUrl, 'https://github.com/aarav-verma');
  assert.equal(saved.linkedinUrl, 'https://www.linkedin.com/in/aarav-verma-dev');
  assert.equal(saved.avatarUrl, 'data:image/jpeg;base64,/9j/4AAQSkZJRg==');

  // Verify User B was NOT modified by User A's spoofed _id payload
  const userBGet = await request(app)
    .get('/api/users/profile')
    .set('Authorization', `Bearer ${userB.token}`);
  assert.equal(userBGet.status, 200);
  assert.equal(userBGet.body.data.user.name, 'Test Student');
  assert.equal(userBGet.body.data.user.githubUrl, '');

  // Partial update of targetRole must preserve saved GitHub & LinkedIn URLs and skills
  const partialRes = await request(app)
    .patch('/api/users/profile')
    .set('Authorization', `Bearer ${userA.token}`)
    .send({ targetRole: 'Distributed Systems Engineer' });
  assert.equal(partialRes.status, 200);
  assert.equal(partialRes.body.data.user.targetRole, 'Distributed Systems Engineer');
  assert.equal(partialRes.body.data.user.githubUrl, 'https://github.com/aarav-verma');
  assert.equal(partialRes.body.data.user.linkedinUrl, 'https://www.linkedin.com/in/aarav-verma-dev');
  assert.deepEqual(partialRes.body.data.user.technicalSkills, ['Java', 'React.js', 'SQL', 'Node.js']);

  // Verify persistence in MongoDB directly via GET /api/users/profile and fresh login
  const fetchRes = await request(app)
    .get('/api/users/profile')
    .set('Authorization', `Bearer ${userA.token}`);
  assert.equal(fetchRes.status, 200);
  assert.equal(fetchRes.body.data.user.name, 'Aarav Verma');
  assert.equal(fetchRes.body.data.user.targetRole, 'Distributed Systems Engineer');
  assert.equal(fetchRes.body.data.user.githubUrl, 'https://github.com/aarav-verma');
  assert.equal(fetchRes.body.data.user.linkedinUrl, 'https://www.linkedin.com/in/aarav-verma-dev');
});

test('Profile validation rejects invalid GitHub/LinkedIn URLs, invalid year, and short name', async () => {
  const { token } = await registerTestUser('validator@example.com');

  const badGithubDomain = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ githubUrl: 'https://example.com/user' });
  assert.equal(badGithubDomain.status, 400);
  assert.match(badGithubDomain.body.message, /github\.com/i);

  const badGithubRoot = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ githubUrl: 'https://github.com/' });
  assert.equal(badGithubRoot.status, 400);

  const badLinkedin = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ linkedinUrl: 'not-a-valid-url' });
  assert.equal(badLinkedin.status, 400);
  assert.match(badLinkedin.body.message, /LinkedIn/i);

  const badLinkedinRoot = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ linkedinUrl: 'https://www.linkedin.com/' });
  assert.equal(badLinkedinRoot.status, 400);

  const badName = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ name: 'A' });
  assert.equal(badName.status, 400);

  const badYear = await request(app)
    .put('/api/users/profile')
    .set('Authorization', `Bearer ${token}`)
    .send({ graduationYear: 1990 });
  assert.equal(badYear.status, 400);
});
