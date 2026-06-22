import React, { useMemo } from 'react';
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell, 
  Legend 
} from 'recharts';

const COLORS = [
  '#4f46e5', // Indigo
  '#06b6d4', // Cyan
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#8b5cf6', // Violet
  '#ef4444', // Red
  '#3b82f6'  // Blue
];

const SpendChart = ({ subscriptions }) => {
  
  // Memoize data calculation to avoid recalculating on every render
  const chartData = useMemo(() => {
    const activeSubs = subscriptions.filter(sub => sub.status === 'Active');
    
    return activeSubs.map(sub => {
      const monthlyCost = sub.billingCycle === 'Monthly' 
        ? sub.cost 
        : sub.cost / 12;
      
      return {
        name: sub.serviceName,
        value: Number(monthlyCost.toFixed(2)),
        rawCost: sub.cost,
        cycle: sub.billingCycle
      };
    }).sort((a, b) => b.value - a.value); // Sort highest to lowest spending
  }, [subscriptions]);

  const totalMonthlySpend = useMemo(() => {
    return chartData.reduce((sum, item) => sum + item.value, 0);
  }, [chartData]);

  // Custom Tooltip for premium look
  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl shadow-xl">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            {data.name}
          </p>
          <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
            ${data.value.toFixed(2)}/mo
          </p>
          {data.cycle === 'Yearly' && (
            <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
              Original: ${data.rawCost.toFixed(2)}/yr
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  if (chartData.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl p-6 text-center text-slate-400 dark:text-slate-600 text-sm">
        No active subscriptions to chart. Spending charts will populate when subscriptions are active.
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      
      {/* Spending Breakdown Pie Chart */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm">
        <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
          Spending Share
        </h4>
        <div className="h-64 flex items-center justify-center relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                cx="50%"
                cy="50%"
                innerRadius={65}
                outerRadius={85}
                paddingAngle={4}
                dataKey="value"
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<CustomTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          {/* Inner circle text */}
          <div className="absolute flex flex-col items-center justify-center">
            <span className="text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider font-semibold">
              Total Active
            </span>
            <span className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-0.5">
              ${totalMonthlySpend.toFixed(2)}
            </span>
            <span className="text-[10px] text-slate-400 dark:text-slate-500 mt-0.5">
              /month
            </span>
          </div>
        </div>
        {/* Customized Legend */}
        <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 mt-4 max-h-16 overflow-y-auto">
          {chartData.map((entry, index) => (
            <div key={entry.name} className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400">
              <div 
                className="w-2.5 h-2.5 rounded-full" 
                style={{ backgroundColor: COLORS[index % COLORS.length] }} 
              />
              <span className="truncate max-w-[80px]">{entry.name}</span>
              <span className="font-semibold">({((entry.value / totalMonthlySpend) * 100).toFixed(0)}%)</span>
            </div>
          ))}
        </div>
      </div>

      {/* Spending Distribution Bar Chart */}
      <div className="p-6 bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800/80 rounded-2xl shadow-sm">
        <h4 className="text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-4">
          Monthly Cost Breakdown
        </h4>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -20, bottom: 20 }}
            >
              <XAxis 
                dataKey="name" 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis 
                tick={{ fill: '#94a3b8', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(val) => `$${val}`}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar 
                dataKey="value" 
                radius={[8, 8, 0, 0]}
              >
                {chartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

    </div>
  );
};

export default SpendChart;
