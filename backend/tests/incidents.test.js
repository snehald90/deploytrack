const request = require('supertest');
const app = require('../src/app');

const valid = { title: 'API down', service: 'payments-api', severity: 'high' };

describe('Incidents API', () => {
  test('creates an incident with an initial timeline entry', async () => {
    const res = await request(app).post('/api/incidents').send(valid);
    expect(res.status).toBe(201);
    expect(res.body.status).toBe('open');
    expect(res.body.timeline).toHaveLength(1);
    expect(res.body.assignee).toBeUndefined();
  });

  test('saves and updates an optional assignee', async () => {
    const created = await request(app).post('/api/incidents').send({ ...valid, assignee: 'Asha' });
    expect(created.status).toBe(201);
    expect(created.body.assignee).toBe('Asha');

    const updated = await request(app).put(`/api/incidents/${created.body._id}`).send({ assignee: 'Mina' });
    expect(updated.status).toBe(200);
    expect(updated.body.assignee).toBe('Mina');
  });

  test('rejects an assignee longer than 60 characters', async () => {
    const res = await request(app).post('/api/incidents').send({ ...valid, assignee: 'a'.repeat(61) });
    expect(res.status).toBe(400);
  });

  test('rejects an incident without a title', async () => {
    const res = await request(app).post('/api/incidents').send({ service: 'x' });
    expect(res.status).toBe(400);
  });

  test('changing status to resolved sets resolvedAt; reopening clears it', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const resolved = await request(app).patch(`/api/incidents/${body._id}/status`).send({ status: 'resolved', message: 'Fixed' });
    expect(resolved.status).toBe(200);
    expect(resolved.body.resolvedAt).not.toBeNull();
    expect(resolved.body.timeline).toHaveLength(2);

    const reopened = await request(app).patch(`/api/incidents/${body._id}/status`).send({ status: 'investigating' });
    expect(reopened.body.resolvedAt).toBeNull();
  });

  test('rejects an invalid status', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const res = await request(app).patch(`/api/incidents/${body._id}/status`).send({ status: 'bogus' });
    expect(res.status).toBe(400);
  });

  test('adds a timeline update and rejects an empty one', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    const ok = await request(app).post(`/api/incidents/${body._id}/updates`).send({ message: 'Looking into logs' });
    expect(ok.status).toBe(201);
    expect(ok.body.timeline).toHaveLength(2);
    const bad = await request(app).post(`/api/incidents/${body._id}/updates`).send({ message: '' });
    expect(bad.status).toBe(400);
  });

  test('lists incidents filtered by status without the timeline payload', async () => {
    const { body } = await request(app).post('/api/incidents').send(valid);
    await request(app).post('/api/incidents').send({ ...valid, title: 'Other' });
    await request(app).patch(`/api/incidents/${body._id}/status`).send({ status: 'resolved' });
    const res = await request(app).get('/api/incidents?status=open');
    expect(res.body.total).toBe(1);
    expect(res.body.data[0].timeline).toBeUndefined();
  });

  test('returns 404 for an unknown incident and deletes an existing one', async () => {
    expect((await request(app).get('/api/incidents/64b7f0f0f0f0f0f0f0f0f0f0')).status).toBe(404);
    const { body } = await request(app).post('/api/incidents').send(valid);
    expect((await request(app).delete(`/api/incidents/${body._id}`)).status).toBe(200);
  });
});
