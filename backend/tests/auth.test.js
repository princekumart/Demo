const request = require('supertest');
const mongoose = require('mongoose');
let app;

beforeAll(async ()=>{
  process.env.MONGO_URI = 'mongodb://127.0.0.1:27017/mini-crm-test';
  app = require('../server');
  // allow time for connection
  await new Promise(res => setTimeout(res, 1000));
});

afterAll(async ()=>{
  await mongoose.connection.db.dropDatabase();
  await mongoose.disconnect();
});

test('register endpoint works', async ()=>{
  const res = await request(app).post('/api/auth/register').send({
    name: 'Test User',
    email: 'testuser@example.com',
    password: 'password123'
  }).expect(200);
  expect(res.body.token).toBeDefined();
}, 20000);
