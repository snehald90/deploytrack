const router = require('express').Router();
const { getStats } = require('../controllers/stats');

router.get('/', getStats);

module.exports = router;
