const router = require('express').Router();
const controller = require('../controllers/habitController');

// NOTE: '/analytics/weekly' must be declared BEFORE any '/:id' route,
// otherwise Express would treat the word "analytics" as an :id.
router.get('/analytics/weekly', controller.weekly);

router.route('/').get(controller.list).post(controller.create);
router.delete('/:id', controller.remove);
router.post('/:id/toggle', controller.toggle);

module.exports = router;
