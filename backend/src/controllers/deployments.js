const Deployment = require('../models/Deployment');
const asyncHandler = require('../utils/asyncHandler');
const getPagination = require('../utils/pagination');
const escapeRegex = require('../utils/escapeRegex');
const { ApiError } = require('../middleware/error');

const FIELDS = ['service', 'version', 'environment', 'status', 'deployedBy', 'notes', 'deployedAt'];
// Only copy whitelisted fields so clients cannot set anything else.
const pick = (body) => Object.fromEntries(FIELDS.filter((f) => body[f] !== undefined).map((f) => [f, body[f]]));

exports.list = asyncHandler(async (req, res) => {
  const { environment, status, search } = req.query;
  const filter = {};
  if (environment) filter.environment = environment;
  if (status) filter.status = status;
  if (search && search.trim()) filter.service = new RegExp(escapeRegex(search.trim()), 'i');

  const { page, limit, skip } = getPagination(req.query);
  const [data, total] = await Promise.all([
    Deployment.find(filter).sort({ deployedAt: -1 }).skip(skip).limit(limit),
    Deployment.countDocuments(filter),
  ]);
  res.json({ data, page, limit, total, pages: Math.ceil(total / limit) || 1 });
});

exports.create = asyncHandler(async (req, res) => {
  const deployment = await Deployment.create(pick(req.body));
  res.status(201).json(deployment);
});

exports.getOne = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findById(req.params.id);
  if (!deployment) throw new ApiError(404, 'Deployment not found');
  res.json(deployment);
});

exports.update = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findByIdAndUpdate(req.params.id, pick(req.body), {
    new: true,
    runValidators: true,
  });
  if (!deployment) throw new ApiError(404, 'Deployment not found');
  res.json(deployment);
});

exports.remove = asyncHandler(async (req, res) => {
  const deployment = await Deployment.findByIdAndDelete(req.params.id);
  if (!deployment) throw new ApiError(404, 'Deployment not found');
  res.json({ message: 'Deployment deleted' });
});
