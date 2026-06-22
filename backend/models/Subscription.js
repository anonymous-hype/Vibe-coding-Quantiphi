const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
  serviceName: {
    type: String,
    required: [true, 'Service name is required'],
    trim: true
  },
  cost: {
    type: Number,
    required: [true, 'Cost is required'],
    min: [0, 'Cost must be a positive number']
  },
  billingCycle: {
    type: String,
    required: [true, 'Billing cycle is required'],
    enum: {
      values: ['Monthly', 'Yearly'],
      message: 'Billing cycle must be either Monthly or Yearly'
    }
  },
  renewalDate: {
    type: Date,
    required: [true, 'Next renewal date is required']
  },
  status: {
    type: String,
    enum: ['Active', 'Paused'],
    default: 'Active'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Subscription', subscriptionSchema);
