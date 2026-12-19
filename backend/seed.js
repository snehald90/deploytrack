// Fills the database with sample data for demos/screenshots:  npm run seed
require('dotenv').config();
const mongoose = require('mongoose');
const Deployment = require('./src/models/Deployment');
const Incident = require('./src/models/Incident');

const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000);

(async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/deploytrack');
  await Deployment.deleteMany({});
  await Incident.deleteMany({});

  await Deployment.insertMany([
    { service: 'auth-service', version: 'v2.4.1', environment: 'production', status: 'success', deployedBy: 'Asha', notes: 'Token refresh fix', deployedAt: hoursAgo(3) },
    { service: 'payments-api', version: 'v1.9.0', environment: 'production', status: 'failed', deployedBy: 'Rohan', notes: 'Migration timed out', deployedAt: hoursAgo(8) },
    { service: 'payments-api', version: 'v1.8.9', environment: 'production', status: 'rolled_back', deployedBy: 'Rohan', notes: 'Rolled back after failed v1.9.0', deployedAt: hoursAgo(7) },
    { service: 'web-frontend', version: 'v5.0.0', environment: 'staging', status: 'success', deployedBy: 'Meera', deployedAt: hoursAgo(20) },
    { service: 'notification-worker', version: 'v0.7.2', environment: 'development', status: 'pending', deployedBy: 'Sam', deployedAt: hoursAgo(1) },
    { service: 'search-service', version: 'v3.1.0', environment: 'production', status: 'success', deployedBy: 'Asha', deployedAt: hoursAgo(50) },
  ]);

  await Incident.create([
    {
      title: 'Payments API returning 500 errors',
      description: 'Checkout failing for ~15% of users after the v1.9.0 deploy.',
      service: 'payments-api',
      severity: 'critical',
      status: 'investigating',
      timeline: [
        { message: 'Incident opened', status: 'open' },
        { message: 'Rolled back to v1.8.9, monitoring error rate', status: 'investigating' },
      ],
    },
    {
      title: 'Slow search queries',
      description: 'p95 latency above 2s on search-service.',
      service: 'search-service',
      severity: 'medium',
      status: 'open',
      timeline: [{ message: 'Incident opened', status: 'open' }],
    },
    {
      title: 'Email notifications delayed',
      service: 'notification-worker',
      severity: 'low',
      status: 'resolved',
      resolvedAt: hoursAgo(2),
      timeline: [
        { message: 'Incident opened', status: 'open' },
        { message: 'Queue consumer restarted, backlog cleared', status: 'resolved' },
      ],
    },
  ]);

  console.log('Seeded sample deployments and incidents');
  await mongoose.disconnect();
})();
