import React, { useState, useEffect, useCallback } from 'react';
import { 
  Sparkles, 
  DollarSign, 
  AlertTriangle, 
  Plus, 
  Search, 
  Filter, 
  ChevronDown, 
  Activity, 
  Moon, 
  Sun,
  LogOut
} from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionService } from '../services/api';
import SubscriptionTable from '../components/SubscriptionTable';
import SubscriptionForm from '../components/SubscriptionForm';
import SpendChart from '../components/SpendChart';

const Dashboard = () => {
  // State variables
  const [subscriptions, setSubscriptions] = useState([]);
  const [metrics, setMetrics] = useState({ totalMonthlyBurnRate: 0, upcomingRenewalsCount: 0 });
  const [loading, setLoading] = useState(true);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // Search & Filter state
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All'); // 'All' | 'Active' | 'Paused'
  const [sortBy, setSortBy] = useState('renewalDate'); // 'renewalDate' | 'cost' | 'serviceName'
  const [sortOrder, setSortOrder] = useState('asc'); // 'asc' | 'desc'

  // Toggle Dark Mode
  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.body.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.body.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Load theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.body.classList.add('dark');
    } else {
      setDarkMode(false);
      document.body.classList.remove('dark');
    }
  }, []);

  // Fetch subscriptions and metrics
  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // Build API query parameters
      const params = {};
      if (search) params.search = search;
      if (statusFilter !== 'All') params.status = statusFilter;
      if (sortBy) {
        params.sortBy = sortBy;
        params.sortOrder = sortOrder;
      }

      const [subsData, metricsData] = await Promise.all([
        subscriptionService.getSubscriptions(params),
        subscriptionService.getDashboardMetrics()
      ]);

      setSubscriptions(subsData);
      setMetrics(metricsData);
    } catch (err) {
      toast.error('Failed to load dashboard data');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [search, statusFilter, sortBy, sortOrder]);

  // Run fetch when parameters change
  useEffect(() => {
    // Add a small debounce for search query
    const delayDebounceFn = setTimeout(() => {
      fetchData();
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [fetchData]);

  // Handle addition of a new subscription
  const handleAddSuccess = () => {
    fetchData(); // Reload both table and metrics
  };

  // Handle toggle active/paused status optimistically
  const handleToggleStatus = async (id) => {
    const targetIndex = subscriptions.findIndex(sub => sub._id === id);
    if (targetIndex === -1) return;

    const targetSub = subscriptions[targetIndex];
    const oldStatus = targetSub.status;
    const newStatus = oldStatus === 'Active' ? 'Paused' : 'Active';

    // 1. Snapshot old state for rollback
    const originalSubscriptions = [...subscriptions];
    const originalMetrics = { ...metrics };

    // 2. Compute optimistic updates
    const updatedSubscriptions = [...subscriptions];
    updatedSubscriptions[targetIndex] = {
      ...targetSub,
      status: newStatus
    };

    // Calculate monthly equivalent cost
    const subMonthlyCost = targetSub.billingCycle === 'Monthly' 
      ? targetSub.cost 
      : targetSub.cost / 12;

    let newBurnRate = metrics.totalMonthlyBurnRate;
    if (newStatus === 'Paused') {
      newBurnRate -= subMonthlyCost;
    } else {
      newBurnRate += subMonthlyCost;
    }
    // Prevent float issues
    newBurnRate = Math.max(0, Number(newBurnRate.toFixed(2)));

    let newUpcomingCount = metrics.upcomingRenewalsCount;
    // Only affect alerts if within the 7-day range
    if (targetSub.daysRemaining <= 7) {
      if (newStatus === 'Paused') {
        newUpcomingCount = Math.max(0, newUpcomingCount - 1);
      } else {
        newUpcomingCount = newUpcomingCount + 1;
      }
    }

    // 3. Update state instantly
    setSubscriptions(updatedSubscriptions);
    setMetrics({
      totalMonthlyBurnRate: newBurnRate,
      upcomingRenewalsCount: newUpcomingCount
    });

    // 4. Perform background API request
    try {
      const updatedSub = await subscriptionService.toggleSubscriptionStatus(id);
      // Replace with final backend response
      setSubscriptions(prev => prev.map(s => s._id === id ? updatedSub : s));
      toast.success(`Subscription ${newStatus === 'Active' ? 'Activated' : 'Paused'} Successfully`);
      
      // Update metrics with exact backend calculations
      const freshMetrics = await subscriptionService.getDashboardMetrics();
      setMetrics(freshMetrics);
    } catch (err) {
      // Revert if API failed
      toast.error('Failed to update status. Reverting change.');
      setSubscriptions(originalSubscriptions);
      setMetrics(originalMetrics);
    }
  };

  return (
    <div className="min-h-screen pb-12 bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-slate-50 transition-colors duration-300">
      
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-xl shadow-md shadow-indigo-200 dark:shadow-none text-white">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 dark:text-white leading-none">SubSentry</h1>
              <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400">Subscription & Renewal Tracker</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Theme Toggle */}
            <button
              onClick={toggleDarkMode}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 transition-colors focus:outline-none"
              aria-label="Toggle Dark Mode"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Add New Subscription Button */}
            <button
              onClick={() => setIsFormOpen(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl shadow-lg shadow-indigo-100 dark:shadow-none text-sm font-semibold transition-all hover:scale-[1.01] active:scale-[0.99] focus:outline-none"
            >
              <Plus className="w-4 h-4" />
              <span>Add Subscription</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        
        {/* Metrics Row */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6" aria-label="Dashboard Metrics">
          
          {/* Card 1: Monthly Burn Rate */}
          <div className="relative overflow-hidden p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Total Monthly Burn Rate
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                ${metrics.totalMonthlyBurnRate.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Active monthly spend equivalent. Paused excluded.
              </p>
            </div>
            <div className="p-4 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl">
              <DollarSign className="w-8 h-8" />
            </div>
            {/* Design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 dark:bg-indigo-400/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
          </div>

          {/* Card 2: Upcoming Renewals Alert */}
          <div className="relative overflow-hidden p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm flex items-center justify-between">
            <div>
              <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Upcoming Renewals (7 Days)
              </span>
              <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
                {metrics.upcomingRenewalsCount}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                Active subscriptions renewing within 7 days.
              </p>
            </div>
            <div className={`p-4 rounded-2xl ${
              metrics.upcomingRenewalsCount > 0 
                ? 'bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 animate-pulse' 
                : 'bg-slate-50 dark:bg-slate-800/50 text-slate-400 dark:text-slate-600'
            }`}>
              <AlertTriangle className="w-8 h-8" />
            </div>
            {/* Design accents */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 dark:bg-amber-400/5 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none" />
          </div>

        </section>

        {/* Dynamic Charts Section */}
        <section aria-label="Subscription Insights">
          <SpendChart subscriptions={subscriptions} />
        </section>

        {/* Filter, Search & Table section */}
        <section className="space-y-4" aria-label="Subscriptions List">
          
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 dark:text-slate-600" />
              <input
                type="text"
                placeholder="Search service name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2 text-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 dark:focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950/40 dark:text-white transition-all shadow-sm"
              />
            </div>

            {/* Filter and Sort Group */}
            <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto">
              
              {/* Status Filter */}
              <div className="flex items-center gap-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-sm">
                {['All', 'Active', 'Paused'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setStatusFilter(status)}
                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all ${
                      statusFilter === status 
                        ? 'bg-slate-100 text-slate-900 dark:bg-slate-800 dark:text-white shadow-sm' 
                        : 'text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {status}
                  </button>
                ))}
              </div>

              {/* Sort selector */}
              <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-1 shadow-sm text-xs">
                <span className="px-2 text-slate-400 font-medium">Sort By:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-transparent text-slate-700 dark:text-slate-300 font-semibold outline-none pr-1.5 py-0.5 border-r border-slate-200 dark:border-slate-800 cursor-pointer"
                >
                  <option value="renewalDate">Renewal Date</option>
                  <option value="cost">Cost</option>
                  <option value="serviceName">Service Name</option>
                </select>
                
                {/* Sort Order button */}
                <button
                  onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                  className="px-2 font-bold text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 transition-colors"
                  title={`Sorted ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
                >
                  {sortOrder === 'asc' ? 'ASC' : 'DESC'}
                </button>
              </div>

            </div>
          </div>

          {/* Subscriptions Table */}
          <SubscriptionTable 
            subscriptions={subscriptions}
            loading={loading}
            onToggleStatus={handleToggleStatus}
          />

        </section>

      </main>

      {/* Onboarding Form Modal */}
      <SubscriptionForm
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        onSuccess={handleAddSuccess}
      />

    </div>
  );
};

export default Dashboard;
