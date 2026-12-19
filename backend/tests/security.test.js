import { beforeAll, afterAll, beforeEach, describe, expect, it } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import mongoose from 'mongoose';
import request from 'supertest';
import app from '../app.js';
import User from '../models/User.js';
import Task from '../models/Task.js';

let mongo, agentA, agentB, taskA;
const csrf = { 'X-Requested-With': 'XMLHttpRequest' };
async function createUser(agent, name, email) {
  return agent.post('/api/auth/register').set(csrf).send({ name, email, password: 'StrongPass123', confirmPassword: 'StrongPass123' });
}
describe('private task ownership', () => {
  beforeAll(async () => {
    process.env.JWT_SECRET = 'security-tests-use-a-long-secret-123456789';
    process.env.CLIENT_ORIGIN = 'http://localhost:5173';
    mongo = await MongoMemoryServer.create(); await mongoose.connect(mongo.getUri());
  });
  beforeEach(async () => {
    await Promise.all([User.deleteMany({}), Task.deleteMany({})]);
    agentA = request.agent(app); agentB = request.agent(app);
  });
  afterAll(async () => { await mongoose.disconnect(); await mongo.stop(); });
  it('allows two users to register and keeps every task operation isolated', async () => {
    expect((await createUser(agentA, 'User A', 'a@example.com')).status).toBe(201);
    expect((await createUser(agentB, 'User B', 'b@example.com')).status).toBe(201);
    const owned = await Promise.all(['Alpha', 'Beta', 'Gamma'].map(title => agentA.post('/api/tasks').set(csrf).send({ title, priority: 'High' })));
    taskA = owned[0].body.task;
    const bTask = await agentB.post('/api/tasks').set(csrf).send({ title: 'Only B' });
    const list = await agentB.get('/api/tasks');
    expect(list.status).toBe(200); expect(list.body.tasks).toHaveLength(1); expect(list.body.tasks[0].title).toBe('Only B');
    expect((await agentB.get(`/api/tasks/${taskA._id}`)).status).toBe(404);
    expect((await agentB.put(`/api/tasks/${taskA._id}`).set(csrf).send({ title: 'Stolen' })).status).toBe(404);
    expect((await agentB.delete(`/api/tasks/${taskA._id}`).set(csrf)).status).toBe(404);
    expect((await agentB.patch(`/api/tasks/${taskA._id}/complete`).set(csrf)).status).toBe(404);
    expect((await agentB.patch(`/api/tasks/${taskA._id}/reopen`).set(csrf)).status).toBe(404);
    const original = await Task.findById(taskA._id);
    expect(original.title).toBe('Alpha'); expect(original.completed).toBe(false);
    expect(await Task.countDocuments({ userId: original.userId })).toBe(3);
    expect(bTask.status).toBe(201);
  });
  it('rejects unauthenticated task access and malformed writes', async () => {
    expect((await request(app).get('/api/tasks')).status).toBe(401);
    await createUser(agentA, 'Filter User', 'filter@example.com');
    expect((await agentA.get('/api/tasks?priority=urgent')).status).toBe(400);
    const login = await request(app).post('/api/auth/login').set(csrf).send({ email: 'nobody@example.com', password: 'none' });
    expect(login.status).toBe(401);
  });
  it('returns helpful registration validation messages', async () => {
    const invalidEmail = await request(app).post('/api/auth/register').set(csrf).send({ name: 'Test Person', email: 'not-an-email', password: 'StrongPass123', confirmPassword: 'StrongPass123' });
    expect(invalidEmail.status).toBe(400);
    expect(invalidEmail.body.message).toBe('Enter a valid email address.');
    const weakPassword = await request(app).post('/api/auth/register').set(csrf).send({ name: 'Test Person', email: 'valid@example.com', password: 'short', confirmPassword: 'short' });
    expect(weakPassword.status).toBe(400);
    expect(weakPassword.body.message).toContain('8 and 128 characters');
  });
  it('never includes the password hash in account responses', async () => {
    const result = await createUser(agentA, 'Private User', 'private@example.com');
    expect(result.body.user).not.toHaveProperty('password');
    expect((await User.findOne({ email: 'private@example.com' }).select('+password')).password).not.toBe('StrongPass123');
  });
});
