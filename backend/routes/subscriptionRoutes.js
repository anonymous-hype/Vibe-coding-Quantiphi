const express = require('express');
const router = express.Router();
const {
  createSubscription,
  getSubscriptions,
  toggleSubscriptionStatus
} = require('../controllers/subscriptionController');

router.post('/', createSubscription);
router.get('/', getSubscriptions);
router.patch('/:id/toggle', toggleSubscriptionStatus);

module.exports = router;
