import React from 'react';
import { Calendar, AlertTriangle, Eye, EyeOff, Loader2 } from 'lucide-react';

const SubscriptionTable = ({ subscriptions, loading, onToggleStatus }) => {
  
  // Format Date beautifully
  const formatDate = (dateStr) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateStr).toLocaleDateString(undefined, options);
  };

  // Helper to determine warning status
  const isUpcoming = (daysRemaining, status) => {
    return status === 'Active' && daysRemaining <= 7;
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">Loading subscriptions...</p>
      </div>
    );
  }

  if (subscriptions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl text-center px-4">
        <div className="p-4 mb-4 text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-2xl">
          <Calendar className="w-8 h-8" />
        </div>
        <h4 className="text-base font-semibold text-slate-900 dark:text-white">No subscriptions found</h4>
        <p className="max-w-xs mt-1 text-sm text-slate-500 dark:text-slate-400">
          Get started by adding your first subscription using the button above.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full overflow-hidden bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/50">
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Service Name
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Cost
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Billing Cycle
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Next Renewal Date
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Days Remaining
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase">
                Status
              </th>
              <th className="px-6 py-4 text-xs font-semibold tracking-wider text-slate-500 dark:text-slate-400 uppercase text-right">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {subscriptions.map((sub) => {
              const warning = isUpcoming(sub.daysRemaining, sub.status);
              const isPaused = sub.status === 'Paused';

              return (
                <tr 
                  key={sub._id} 
                  className={`transition-all duration-200 hover:bg-slate-50/60 dark:hover:bg-slate-800/30 ${
                    warning 
                      ? 'bg-amber-50/30 dark:bg-amber-950/5 border-l-4 border-l-amber-500' 
                      : isPaused 
                        ? 'opacity-55 bg-slate-50/20 dark:bg-slate-900/20' 
                        : ''
                  }`}
                >
                  {/* Service Name */}
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-sm ${
                        isPaused 
                          ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400' 
                          : warning 
                            ? 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400'
                            : 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400'
                      }`}>
                        {sub.serviceName.charAt(0).toUpperCase()}
                      </div>
                      <span className={`font-medium text-sm ${
                        isPaused 
                          ? 'text-slate-500 dark:text-slate-400 line-through' 
                          : 'text-slate-900 dark:text-white'
                      }`}>
                        {sub.serviceName}
                      </span>
                    </div>
                  </td>

                  {/* Cost */}
                  <td className="px-6 py-4 text-sm font-semibold text-slate-900 dark:text-white">
                    ${sub.cost.toFixed(2)}
                  </td>

                  {/* Billing Cycle */}
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-xs font-medium ${
                      isPaused
                        ? 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                        : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-400'
                    }`}>
                      {sub.billingCycle}
                    </span>
                  </td>

                  {/* Next Renewal */}
                  <td className="px-6 py-4 text-sm text-slate-600 dark:text-slate-400">
                    {formatDate(sub.renewalDate)}
                  </td>

                  {/* Days Remaining */}
                  <td className="px-6 py-4">
                    {isPaused ? (
                      <span className="text-sm text-slate-400 dark:text-slate-600">—</span>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        {warning && <AlertTriangle className="w-4 h-4 text-amber-500 animate-bounce" />}
                        <span className={`text-sm font-semibold ${
                          sub.daysRemaining < 0 
                            ? 'text-red-600 dark:text-red-400' 
                            : warning 
                              ? 'text-amber-600 dark:text-amber-400' 
                              : 'text-slate-700 dark:text-slate-300'
                        }`}>
                          {sub.daysRemaining < 0 
                            ? `Overdue by ${Math.abs(sub.daysRemaining)}d` 
                            : sub.daysRemaining === 0 
                              ? 'Today!' 
                              : sub.daysRemaining === 1 
                                ? 'Tomorrow' 
                                : `${sub.daysRemaining} days`}
                        </span>
                      </div>
                    )}
                  </td>

                  {/* Status Badge */}
                  <td className="px-6 py-4">
                    {warning ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200/50 dark:border-amber-800/30 soft-pulse">
                        Renewing Soon
                      </span>
                    ) : (
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                        isPaused 
                          ? 'bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800/60 dark:text-slate-400 dark:border-slate-800' 
                          : 'bg-emerald-100 text-emerald-800 border-emerald-200/50 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30'
                      }`}>
                        {sub.status}
                      </span>
                    )}
                  </td>

                  {/* Action Toggle Switch */}
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <span className="text-xs text-slate-400 dark:text-slate-600">
                        {isPaused ? 'Pause' : 'Active'}
                      </span>
                      <button
                        onClick={() => onToggleStatus(sub._id)}
                        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:ring-offset-2 dark:focus:ring-offset-slate-900 ${
                          isPaused 
                            ? 'bg-slate-200 dark:bg-slate-800' 
                            : 'bg-emerald-500 dark:bg-emerald-600'
                        }`}
                        title={isPaused ? 'Activate subscription' : 'Pause subscription'}
                      >
                        <span
                          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform duration-300 ${
                            isPaused ? 'translate-x-1' : 'translate-x-6'
                          }`}
                        />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SubscriptionTable;
