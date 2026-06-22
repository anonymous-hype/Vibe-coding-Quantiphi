/**
 * Calculate the monthly cost of a subscription based on its billing cycle.
 * @param {number} cost - The cost of the subscription
 * @param {string} billingCycle - "Monthly" | "Yearly"
 * @returns {number} The calculated monthly cost
 */
const calculateMonthlyCost = (cost, billingCycle) => {
  if (billingCycle === 'Monthly') {
    return cost;
  }
  if (billingCycle === 'Yearly') {
    return cost / 12;
  }
  return 0;
};

/**
 * Calculate the total monthly burn rate of all active subscriptions.
 * Paused subscriptions are excluded.
 * @param {Array} subscriptions - Array of subscription objects
 * @returns {number} The total monthly burn rate
 */
const calculateBurnRate = (subscriptions) => {
  return subscriptions
    .filter(sub => sub.status === 'Active')
    .reduce((total, sub) => total + calculateMonthlyCost(sub.cost, sub.billingCycle), 0);
};

/**
 * Calculate the number of days remaining until the next renewal date from today.
 * @param {Date|string} renewalDate - The next renewal date
 * @returns {number} Number of days remaining (can be negative if overdue)
 */
const calculateDaysRemaining = (renewalDate) => {
  const currentDate = new Date();
  currentDate.setHours(0, 0, 0, 0);

  const targetDate = new Date(renewalDate);
  targetDate.setHours(0, 0, 0, 0);

  const diffTime = targetDate.getTime() - currentDate.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  return diffDays;
};

/**
 * Count active subscriptions whose renewal date is within the next 7 days (including overdue).
 * @param {Array} subscriptions - Array of subscription objects
 * @returns {number} The count of upcoming renewals
 */
const calculateUpcomingRenewals = (subscriptions) => {
  return subscriptions.filter(sub => {
    if (sub.status !== 'Active') return false;
    const daysRemaining = calculateDaysRemaining(sub.renewalDate);
    return daysRemaining <= 7;
  }).length;
};

module.exports = {
  calculateMonthlyCost,
  calculateBurnRate,
  calculateDaysRemaining,
  calculateUpcomingRenewals
};
