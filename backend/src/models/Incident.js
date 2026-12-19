const mongoose = require('mongoose');

const SEVERITIES = ['low', 'medium', 'high', 'critical'];
const STATUSES = ['open', 'investigating', 'resolved'];

const timelineSchema = new mongoose.Schema(
  {
    message: { type: String, required: [true, 'Update message is required'], trim: true, maxlength: [500, 'Update is too long (max 500)'] },
    status: { type: String, enum: STATUSES },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const incidentSchema = new mongoose.Schema(
  {
    title: { type: String, required: [true, 'Title is required'], trim: true, maxlength: [120, 'Title is too long (max 120)'] },
    description: { type: String, trim: true, maxlength: [1000, 'Description is too long (max 1000)'], default: '' },
    service: { type: String, required: [true, 'Service is required'], trim: true, maxlength: [60, 'Service is too long (max 60)'] },
    assignee: { type: String, trim: true, maxlength: [60, 'Assignee is too long (max 60)'] },
    severity: { type: String, enum: { values: SEVERITIES, message: 'Severity must be low, medium, high or critical' }, default: 'medium' },
    status: { type: String, enum: { values: STATUSES, message: 'Status must be open, investigating or resolved' }, default: 'open' },
    timeline: [timelineSchema],
    resolvedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

incidentSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Incident', incidentSchema);
module.exports.SEVERITIES = SEVERITIES;
module.exports.STATUSES = STATUSES;
