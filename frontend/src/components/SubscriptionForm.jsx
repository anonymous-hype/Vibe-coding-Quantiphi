import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import DatePicker from 'react-datepicker';
import { X, DollarSign, Calendar, Sparkles } from 'lucide-react';
import toast from 'react-hot-toast';
import { subscriptionService } from '../services/api';
import "react-datepicker/dist/react-datepicker.css";

const SubscriptionForm = ({ isOpen, onClose, onSuccess }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, control, reset, formState: { errors } } = useForm({
    defaultValues: {
      serviceName: '',
      cost: '',
      billingCycle: 'Monthly',
      renewalDate: null
    }
  });

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    const loadingToast = toast.loading('Adding subscription...');
    try {
      // Ensure cost is a number
      const payload = {
        ...data,
        cost: parseFloat(data.cost)
      };
      
      const newSub = await subscriptionService.createSubscription(payload);
      toast.success('Subscription Added Successfully', { id: loadingToast });
      reset();
      onSuccess(newSub);
      onClose();
    } catch (err) {
      const errMsg = err.response?.data?.error || err.message || 'Failed to create subscription';
      toast.error(errMsg, { id: loadingToast });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-fade-in">
      <div 
        className="w-full max-w-md p-6 bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-100 dark:border-slate-800/80 animate-scale-up"
        role="dialog"
        aria-modal="true"
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-slate-100 dark:border-slate-800/80">
          <div className="flex items-center gap-2">
            <div className="p-2 text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 rounded-lg">
              <Sparkles className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
              Add New Subscription
            </h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          
          {/* Service Name */}
          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              Service Name
            </label>
            <input
              type="text"
              placeholder="e.g., Netflix, Spotify, AWS"
              {...register('serviceName', { 
                required: 'Service name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' }
              })}
              className={`w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/50 border rounded-xl outline-none transition-all dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 ${
                errors.serviceName 
                  ? 'border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-950/40' 
                  : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950/40'
              }`}
            />
            {errors.serviceName && (
              <span className="block mt-1 text-xs text-red-500">{errors.serviceName.message}</span>
            )}
          </div>

          {/* Cost & Billing Cycle Group */}
          <div className="grid grid-cols-2 gap-4">
            
            {/* Cost */}
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                Cost
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400 dark:text-slate-600">
                  <DollarSign className="w-4 h-4" />
                </div>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  {...register('cost', { 
                    required: 'Cost is required',
                    validate: {
                      positive: value => parseFloat(value) > 0 || 'Cost must be positive'
                    }
                  })}
                  className={`w-full pl-9 pr-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/50 border rounded-xl outline-none transition-all dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 ${
                    errors.cost 
                      ? 'border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-950/40' 
                      : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950/40'
                  }`}
                />
              </div>
              {errors.cost && (
                <span className="block mt-1 text-xs text-red-500">{errors.cost.message}</span>
              )}
            </div>

            {/* Billing Cycle */}
            <div>
              <label className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
                Billing Cycle
              </label>
              <select
                {...register('billingCycle', { required: 'Billing cycle is required' })}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-800 rounded-xl outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950/40 dark:text-white transition-all"
              >
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>
              {errors.billingCycle && (
                <span className="block mt-1 text-xs text-red-500">{errors.billingCycle.message}</span>
              )}
            </div>

          </div>

          {/* Next Renewal Date */}
          <div>
            <label className="block mb-1.5 text-sm font-medium text-slate-700 dark:text-slate-300">
              Next Renewal Date
            </label>
            <div className="relative">
              <Controller
                control={control}
                name="renewalDate"
                rules={{ required: 'Next renewal date is required' }}
                render={({ field }) => (
                  <div className="w-full">
                    <DatePicker
                      selected={field.value}
                      onChange={(date) => field.onChange(date)}
                      minDate={new Date()} // Prevent past dates for new entries
                      placeholderText="Select renewal date"
                      dateFormat="MMMM d, yyyy"
                      className={`w-full px-3.5 py-2 text-sm bg-slate-50 dark:bg-slate-800/50 border rounded-xl outline-none transition-all dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-600 ${
                        errors.renewalDate 
                          ? 'border-red-500 focus:ring-2 focus:ring-red-200 dark:focus:ring-red-950/40' 
                          : 'border-slate-200 dark:border-slate-800 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 dark:focus:ring-indigo-950/40'
                      }`}
                      wrapperClassName="w-full"
                    />
                  </div>
                )}
              />
              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400 dark:text-slate-600">
                <Calendar className="w-4 h-4" />
              </div>
            </div>
            {errors.renewalDate && (
              <span className="block mt-1 text-xs text-red-500">{errors.renewalDate.message}</span>
            )}
          </div>

          {/* Submit Action */}
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-300 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700/80 rounded-xl transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 dark:disabled:bg-indigo-800/80 rounded-xl shadow-lg shadow-indigo-200 dark:shadow-none transition-all"
            >
              {isSubmitting ? 'Saving...' : 'Add Subscription'}
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default SubscriptionForm;
