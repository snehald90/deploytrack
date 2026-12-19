const Deployment = require('../models/Deployment');
const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');

const toMap = (rows) => Object.fromEntries(rows.map((r) => [r._id, r.count]));

exports.getStats = asyncHandler(async (req, res) => {
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);

  const [depByStatus, weekByStatus, incBySeverity, openIncidents, recentDeployments, recentIncidents] =
    await Promise.all([
      Deployment.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Deployment.aggregate([
        { $match: { deployedAt: { $gte: weekAgo } } },
        { $group: { _id: '$status', count: { $sum: 1 } } },
      ]),
      Incident.aggregate([
        { $match: { status: { $ne: 'resolved' } } },
        { $group: { _id: '$severity', count: { $sum: 1 } } },
      ]),
      Incident.countDocuments({ status: { $ne: 'resolved' } }),
      Deployment.find().sort({ deployedAt: -1 }).limit(5),
      Incident.find().sort({ createdAt: -1 }).limit(5).select('-timeline'),
    ]);

  const week = toMap(weekByStatus);
  const finished = (week.success || 0) + (week.failed || 0) + (week.rolled_back || 0);
  const successRate = finished ? Math.round(((week.success || 0) / finished) * 100) : null;

  res.json({
    deployments: {
      total: Object.values(toMap(depByStatus)).reduce((a, b) => a + b, 0),
      byStatus: toMap(depByStatus),
      successRateLast7Days: successRate,
    },
    incidents: { open: openIncidents, openBySeverity: toMap(incBySeverity) },
    recentDeployments,
    recentIncidents,
  });
});
