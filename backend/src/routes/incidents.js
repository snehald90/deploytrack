const router = require('express').Router();
const c = require('../controllers/incidents');
const validateId = require('../middleware/validateId');

router.route('/').get(c.list).post(c.create);
router.route('/:id').get(validateId, c.getOne).put(validateId, c.update).delete(validateId, c.remove);
router.patch('/:id/status', validateId, c.changeStatus);
router.post('/:id/updates', validateId, c.addUpdate);

module.exports = router;
