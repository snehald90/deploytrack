const request = require('supertest');
const app = require('../src/app');

const valid = { service: 'auth-service', version: 'v1.0.0', environment: 'production', deployedBy: 'Asha' };

describe('Deployments API', () => {
  test('creates a deployment with default status "pending"', async () => {
    const res = await request(app).post('/api/deployments').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('pending');
    expect(res.body._id).toBeDefined();
  });

  test('rejects missing required fields with details', async () => {
    const res = await request(app).post('/api/deployments').send({ service: 'x' });
    expect(res.status).toBe(400);
    expect(res.body.details.length).toBeGreaterThan(0);
  });

  test('rejects an invalid environment', async () => {
    const res = await request(app).post('/api/deployments').send({ ...valid, environment: 'moon' });
    expect(res.status).toBe(400);
  });

  test('lists with filters and pagination metadata', async () => {
    await request(app).post('/api/deployments').send(valid);
    await request(app).post('/api/deployments').send({ ...valid, environment: 'staging', service: 'web' });
    const res = await request(app).get('/api/deployments?environment=staging');
    expect(res.status).toBe(200);
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].service).toBe('web');
    expect(res.body.pages).toBe(1);
  });

  test('caps the list limit at 50', async () => {
    const res = await request(app).get('/api/deployments?limit=1000');
    expect(res.status).toBe(200);
    expect(res.body.limit).toBe(50);
  });

  test('search is case-insensitive and safe with regex characters', async () => {
    await request(app).post('/api/deployments').send(valid);
    const ok = await request(app).get('/api/deployments?search=AUTH');
    expect(ok.body.total).toBe(1);
    const weird = await request(app).get('/api/deployments?search=(');
    expect(weird.status).toBe(200);
  });

  test('returns 400 for a malformed id and 404 for an unknown id', async () => {
    expect((await request(app).get('/api/deployments/abc')).status).toBe(400);
    expect((await request(app).get('/api/deployments/64b7f0f0f0f0f0f0f0f0f0f0')).status).toBe(404);
  });

  test('updates a deployment and validates the update', async () => {
    const { body } = await request(app).post('/api/deployments').send(valid);
    const ok = await request(app).put(`/api/deployments/${body._id}`).send({ status: 'success' });
    expect(ok.status).toBe(200);
    expect(ok.body.status).toBe('success');
    const bad = await request(app).put(`/api/deployments/${body._id}`).send({ status: 'nope' });
    expect(bad.status).toBe(400);
  });

  test('deletes a deployment', async () => {
    const { body } = await request(app).post('/api/deployments').send(valid);
    expect((await request(app).delete(`/api/deployments/${body._id}`)).status).toBe(200);
    expect((await request(app).get(`/api/deployments/${body._id}`)).status).toBe(404);
  });

  test('ignores fields that are not whitelisted', async () => {
    const res = await request(app).post('/api/deployments').send({ ...valid, _id: '64b7f0f0f0f0f0f0f0f0f0f0', hacked: true });
    expect(res.body._id).not.toBe('64b7f0f0f0f0f0f0f0f0f0f0');
    expect(res.body.hacked).toBeUndefined();
  });

  test('returns 400 for malformed JSON', async () => {
    const res = await request(app).post('/api/deployments').set('Content-Type', 'application/json').send('{bad json');
    expect(res.status).toBe(400);
  });
});
