const subscriptionService = require('../services/subscriptionService');

/**
 * Add a new subscription
 */
const createSubscription = async (req, res, next) => {
  try {
    const { serviceName, cost, billingCycle, renewalDate } = req.body;

    // Core validation (also handled by Mongoose schema, but useful to validate early)
    if (!serviceName) {
      return res.status(400).json({ error: 'Service Name is required' });
    }
    if (cost === undefined || cost === null) {
      return res.status(400).json({ error: 'Cost is required' });
    }
    if (Number(cost) <= 0) {
      return res.status(400).json({ error: 'Cost must be a positive number' });
    }
    if (!billingCycle) {
      return res.status(400).json({ error: 'Billing cycle is required' });
    }
    if (!['Monthly', 'Yearly'].includes(billingCycle)) {
      return res.status(400).json({ error: 'Billing cycle must be Monthly or Yearly' });
    }
    if (!renewalDate) {
      return res.status(400).json({ error: 'Next renewal date is required' });
    }

    const parsedDate = new Date(renewalDate);
    if (isNaN(parsedDate.getTime())) {
      return res.status(400).json({ error: 'Invalid renewal date format' });
    }

    const subscription = await subscriptionService.createSubscription({
      serviceName,
      cost: Number(cost),
      billingCycle,
      renewalDate: parsedDate,
      status: 'Active' // Default status is Active
    });

    res.status(201).json(subscription);
  } catch (error) {
    next(error);
  }
};

/**
 * Get all subscriptions with optional search, filter, and sort
 */
const getSubscriptions = async (req, res, next) => {
  try {
    const { search, status, sortBy, sortOrder } = req.query;
    const subscriptions = await subscriptionService.getSubscriptions({
      search,
      status,
      sortBy,
      sortOrder
    });
    res.status(200).json(subscriptions);
  } catch (error) {
    next(error);
  }
};

/**
 * Toggle the status of a subscription between Active and Paused
 */
const toggleSubscriptionStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!id) {
      return res.status(400).json({ error: 'Subscription ID is required' });
    }

    const updatedSubscription = await subscriptionService.toggleSubscriptionStatus(id);
    res.status(200).json(updatedSubscription);
  } catch (error) {
    next(error);
  }
};

/**
 * Get dashboard metrics
 */
const getDashboardMetrics = async (req, res, next) => {
  try {
    const metrics = await subscriptionService.getDashboardMetrics();
    res.status(200).json(metrics);
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createSubscription,
  getSubscriptions,
  toggleSubscriptionStatus,
  getDashboardMetrics
};
