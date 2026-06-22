const {
  calculateMonthlyCost,
  calculateBurnRate,
  calculateDaysRemaining,
  calculateUpcomingRenewals
} = require('./calculations');

describe('Subscription Calculations Business Logic', () => {
  
  describe('calculateMonthlyCost', () => {
    test('should return exact cost for Monthly cycle', () => {
      expect(calculateMonthlyCost(29.99, 'Monthly')).toBe(29.99);
    });

    test('should return cost divided by 12 for Yearly cycle', () => {
      expect(calculateMonthlyCost(120, 'Yearly')).toBe(10);
    });

    test('should return 0 for unknown cycles', () => {
      expect(calculateMonthlyCost(50, 'Quarterly')).toBe(0);
    });
  });

  describe('calculateBurnRate', () => {
    test('should sum monthly cost for Active subscriptions and ignore Paused ones', () => {
      const subs = [
        { cost: 15, billingCycle: 'Monthly', status: 'Active' },
        { cost: 120, billingCycle: 'Yearly', status: 'Active' }, // 10/mo
        { cost: 50, billingCycle: 'Monthly', status: 'Paused' },  // ignored
      ];
      expect(calculateBurnRate(subs)).toBe(25);
    });

    test('should return 0 if no active subscriptions', () => {
      const subs = [
        { cost: 15, billingCycle: 'Monthly', status: 'Paused' },
      ];
      expect(calculateBurnRate(subs)).toBe(0);
    });
  });

  describe('calculateDaysRemaining', () => {
    test('should return correct positive days remaining for future dates', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5);
      
      const days = calculateDaysRemaining(futureDate.toISOString());
      expect(days).toBe(5);
    });

    test('should return 0 for today', () => {
      const today = new Date();
      const days = calculateDaysRemaining(today.toISOString());
      expect(days).toBe(0);
    });

    test('should return negative days for past/overdue dates', () => {
      const pastDate = new Date();
      pastDate.setDate(pastDate.getDate() - 3);
      
      const days = calculateDaysRemaining(pastDate.toISOString());
      expect(days).toBe(-3);
    });
  });

  describe('calculateUpcomingRenewals', () => {
    test('should count active subscriptions renewing in 7 days or less', () => {
      const today = new Date();
      
      const sub1 = new Date(today);
      sub1.setDate(today.getDate() + 3); // 3 days remaining (upcoming)
      
      const sub2 = new Date(today);
      sub2.setDate(today.getDate() + 10); // 10 days remaining (not upcoming)

      const sub3 = new Date(today);
      sub3.setDate(today.getDate() + 5); // 5 days remaining (but paused)
      
      const subs = [
        { renewalDate: sub1.toISOString(), status: 'Active' },
        { renewalDate: sub2.toISOString(), status: 'Active' },
        { renewalDate: sub3.toISOString(), status: 'Paused' }
      ];

      expect(calculateUpcomingRenewals(subs)).toBe(1);
    });
  });
});
