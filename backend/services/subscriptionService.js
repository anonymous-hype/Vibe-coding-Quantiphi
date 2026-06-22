const Subscription = require('../models/Subscription');
const {
  calculateDaysRemaining,
  calculateBurnRate,
  calculateUpcomingRenewals
} = require('../utils/calculations');

/**
 * Create a new subscription
 */
const createSubscription = async (data) => {
  const subscription = new Subscription(data);
  await subscription.save();
  
  // Return the saved subscription with daysRemaining calculated
  const subObj = subscription.toObject();
  subObj.daysRemaining = calculateDaysRemaining(subObj.renewalDate);
  return subObj;
};

/**
 * Retrieve subscriptions with optional search, filter, and sort
 */
const getSubscriptions = async (query = {}) => {
  const { search, status, sortBy, sortOrder } = query;
  const mongoQuery = {};

  // Search by service name (case-insensitive)
  if (search) {
    mongoQuery.serviceName = { $regex: search, $options: 'i' };
  }

  // Filter by status (Active/Paused)
  if (status && (status === 'Active' || status === 'Paused')) {
    mongoQuery.status = status;
  }

  // Build query
  let dbQuery = Subscription.find(mongoQuery);

  // Sorting
  if (sortBy) {
    const order = sortOrder === 'desc' ? -1 : 1;
    dbQuery = dbQuery.sort({ [sortBy]: order });
  } else {
    // Default sort by createdAt descending
    dbQuery = dbQuery.sort({ createdAt: -1 });
  }

  const subscriptions = await dbQuery;

  // Map to include calculated daysRemaining
  return subscriptions.map(sub => {
    const subObj = sub.toObject();
    subObj.daysRemaining = calculateDaysRemaining(subObj.renewalDate);
    return subObj;
  });
};

/**
 * Toggle the active/paused status of a subscription
 */
const toggleSubscriptionStatus = async (id) => {
  const subscription = await Subscription.findById(id);
  if (!subscription) {
    throw new Error('Subscription not found');
  }

  subscription.status = subscription.status === 'Active' ? 'Paused' : 'Active';
  await subscription.save();

  const subObj = subscription.toObject();
  subObj.daysRemaining = calculateDaysRemaining(subObj.renewalDate);
  return subObj;
};

/**
 * Get dashboard metrics (Total monthly burn rate and upcoming renewals count)
 */
const getDashboardMetrics = async () => {
  const subscriptions = await Subscription.find();
  
  const totalMonthlyBurnRate = calculateBurnRate(subscriptions);
  const upcomingRenewalsCount = calculateUpcomingRenewals(subscriptions);

  return {
    totalMonthlyBurnRate: Number(totalMonthlyBurnRate.toFixed(2)),
    upcomingRenewalsCount
  };
};

module.exports = {
  createSubscription,
  getSubscriptions,
  toggleSubscriptionStatus,
  getDashboardMetrics
};
