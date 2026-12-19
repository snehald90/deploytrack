const mongoose = require('mongoose');
const { ApiError } = require('./error');

module.exports = (req, res, next) => {
  if (!mongoose.isValidObjectId(req.params.id)) return next(new ApiError(400, 'Invalid id'));
  next();
};
