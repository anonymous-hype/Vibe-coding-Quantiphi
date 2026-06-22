import axios from 'axios';

// Get backend URL from env or fallback to localhost:5000
const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const subscriptionService = {
  /**
   * Fetch subscriptions list with optional filters (search, status, sortBy, sortOrder)
   */
  getSubscriptions: async (params = {}) => {
    const response = await api.get('/subscriptions', { params });
    return response.data;
  },

  /**
   * Create a new subscription
   */
  createSubscription: async (subscriptionData) => {
    const response = await api.post('/subscriptions', subscriptionData);
    return response.data;
  },

  /**
   * Toggle subscription active/paused status
   */
  toggleSubscriptionStatus: async (id) => {
    const response = await api.patch(`/subscriptions/${id}/toggle`);
    return response.data;
  },

  /**
   * Fetch dashboard metrics (total burn rate, upcoming alerts)
   */
  getDashboardMetrics: async () => {
    const response = await api.get('/dashboard/metrics');
    return response.data;
  },
};

export default api;
