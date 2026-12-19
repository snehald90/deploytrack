const mongoose = require('mongoose');

const ENVIRONMENTS = ['development', 'staging', 'production'];
const STATUSES = ['pending', 'success', 'failed', 'rolled_back'];

const deploymentSchema = new mongoose.Schema(
  {
    service: { type: String, required: [true, 'Service is required'], trim: true, maxlength: [60, 'Service is too long (max 60)'] },
    version: { type: String, required: [true, 'Version is required'], trim: true, maxlength: [30, 'Version is too long (max 30)'] },
    environment: { type: String, enum: { values: ENVIRONMENTS, message: 'Environment must be development, staging or production' }, required: [true, 'Environment is required'] },
    status: { type: String, enum: { values: STATUSES, message: 'Status must be pending, success, failed or rolled_back' }, default: 'pending' },
    deployedBy: { type: String, required: [true, 'Deployed by is required'], trim: true, maxlength: [60, 'Deployed by is too long (max 60)'] },
    notes: { type: String, trim: true, maxlength: [500, 'Notes are too long (max 500)'], default: '' },
    deployedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

deploymentSchema.index({ deployedAt: -1 });

module.exports = mongoose.model('Deployment', deploymentSchema);
module.exports.ENVIRONMENTS = ENVIRONMENTS;
module.exports.STATUSES = STATUSES;
