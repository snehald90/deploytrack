const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { notFound, errorHandler } = require('./middleware/error');

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));
app.use('/api/deployments', require('./routes/deployments'));
app.use('/api/incidents', require('./routes/incidents'));
app.use('/api/stats', require('./routes/stats'));

app.use(notFound);
app.use(errorHandler);

module.exports = app;
