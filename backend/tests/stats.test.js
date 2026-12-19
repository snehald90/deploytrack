const request = require('supertest');
const app = require('../src/app');

describe('Stats API', () => {
  test('returns zeroed stats on an empty database', async () => {
    const res = await request(app).get('/api/stats');
    expect(res.status).toBe(200);
    expect(res.body.deployments.total).toBe(0);
    expect(res.body.deployments.successRateLast7Days).toBeNull();
    expect(res.body.incidents.open).toBe(0);
  });

  test('computes success rate and open incidents', async () => {
    const base = { service: 's', version: 'v1', environment: 'production', deployedBy: 'me' };
    await request(app).post('/api/deployments').send({ ...base, status: 'success' });
    await request(app).post('/api/deployments').send({ ...base, status: 'failed' });
    await request(app).post('/api/incidents').send({ title: 't', service: 's', severity: 'critical' });
    const res = await request(app).get('/api/stats');
    expect(res.body.deployments.successRateLast7Days).toBe(50);
    expect(res.body.incidents.open).toBe(1);
    expect(res.body.incidents.openBySeverity.critical).toBe(1);
  });
});
