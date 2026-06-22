const express = require('express');
const router = express.Router();
const { getDashboardMetrics } = require('../controllers/subscriptionController');

router.get('/metrics', getDashboardMetrics);

module.exports = router;
