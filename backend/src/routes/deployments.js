const router = require('express').Router();
const c = require('../controllers/deployments');
const validateId = require('../middleware/validateId');

router.route('/').get(c.list).post(c.create);
router.route('/:id').get(validateId, c.getOne).put(validateId, c.update).delete(validateId, c.remove);

module.exports = router;
