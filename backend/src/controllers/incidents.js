const Incident = require('../models/Incident');
const asyncHandler = require('../utils/asyncHandler');
const getPagination = require('../utils/pagination');
const escapeRegex = require('../utils/escapeRegex');
const { ApiError } = require('../middleware/error');

const FIELDS = ['title', 'description', 'service', 'assignee', 'severity'];
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

const findOr404 = async (id) => {
  const incident = await Incident.findById(id);
  if (!incident) throw new ApiError(404, 'Incident not found');
  return incident;
};

exports.list = asyncHandler(async (req, res) => {
  const { status, severity, search } = req.query;
  const filter = {};
  if (status) filter.status = status;
  if (severity) filter.severity = severity;
  if (search && search.trim()) {
    const rx = new RegExp(escapeRegex(search.trim()), 'i');
    filter.$or = [{ title: rx }, { service: rx }];
  }

  const { page, limit, skip } = getPagination(req.query);
  const [data, total] = await Promise.all([
    Incident.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).select('-timeline'),
    Incident.countDocuments(filter),
  ]);
  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) || 1 });
});

exports.create = asyncHandler(async (req, res) => {
  const incident = await Incident.create({
    ...pick(req.body),
    timeline: [{ message: 'Incident opened', status: 'open' }],
  });
  res.status(201).json(incident);
});

exports.getOne = asyncHandler(async (req, res) => {
  res.json(await findOr404(req.params.id));
});

exports.update = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!incident) throw new ApiError(404, 'Incident not found');
  res.json(incident);
});

// PATCH /:id/status  { status, message? } -> changes status and logs it on the timeline
exports.changeStatus = asyncHandler(async (req, res) => {
  const { status, message } = req.body;
  if (!Incident.STATUSES.includes(status)) {
    throw new ApiError(400, `Status must be one of: ${Incident.STATUSES.join(', ')}`);
  }
  const incident = await findOr404(req.params.id);
  incident.status = status;
  incident.resolvedAt = status === 'resolved' ? new Date() : null;
  incident.timeline.push({ message: (message && message.trim()) || `Status changed to ${status}`, status });
  await incident.save();
  res.json(incident);
});

// POST /:id/updates  { message } -> adds a note to the timeline
exports.addUpdate = asyncHandler(async (req, res) => {
  const incident = await findOr404(req.params.id);
  incident.timeline.push({ message: req.body.message, status: incident.status });
  await incident.save(); // schema validation rejects empty / too long messages
  res.status(201).json(incident);
});

exports.remove = asyncHandler(async (req, res) => {
  const incident = await Incident.findByIdAndDelete(req.params.id);
  if (!incident) throw new ApiError(404, 'Incident not found');
  res.json({ message: 'Incident deleted' });
});
