import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { User, Briefcase, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export default function Onboarding() {
  const navigate = useNavigate();
  const [selectedType, setSelectedType] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkUserType();
  }, []);

  const checkUserType = async () => {
    try {
      const user = await base44.auth.me();
      if (user.user_type) {
        navigate(createPageUrl('Home'));
      }
    } catch (e) {
      navigate(createPageUrl('Home'));
    }
  };

  const handleContinue = async () => {
    if (!selectedType) {
      toast.error('Please select an account type');
      return;
    }

    setLoading(true);
    try {
      const updateData = {
        user_type: selectedType,
      };

      if (selectedType === 'provider') {
        updateData.provider_status = 'pending';
      }

      await base44.auth.updateMe(updateData);
      
      if (selectedType === 'provider') {
        toast.success('Application submitted! Awaiting admin approval.');
        navigate(createPageUrl('ProviderDashboard'));
      } else {
        navigate(createPageUrl('Home'));
      }
    } catch (e) {
      toast.error('Failed to save account type');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-stone-50 to-stone-100 dark:from-stone-900 dark:to-black flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-2xl w-full"
      >
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-stone-900 dark:text-white mb-3">Welcome to Flen</h1>
          <p className="text-stone-600 dark:text-stone-400">Choose how you'd like to use the platform</p>
        </div>

        <div className="grid md:grid-cols-2 gap-4 mb-8">
          {/* Customer */}
          <motion.button
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedType('customer')}
            className={`relative p-8 rounded-3xl border-2 transition-all text-left ${
              selectedType === 'customer'
                ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-300 dark:hover:border-stone-700'
            }`}
          >
            {selectedType === 'customer' && (
              <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-rose-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            )}
            <div className="w-14 h-14 rounded-2xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center mb-4">
              <User className="w-7 h-7 text-rose-600 dark:text-rose-400" />
            </div>
            <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">Customer Account</h3>
            <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
              Browse and book services from verified providers. Earn rewards and manage your bookings.
            </p>
          </motion.button>

          {/* Provider */}
          <motion.button
            whileHover={{ scale: 1.02, y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setSelectedType('provider')}
            className={`relative p-8 rounded-3xl border-2 transition-all text-left ${
              selectedType === 'provider'
                ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900 hover:border-stone-300 dark:hover:border-stone-700'
            }`}
          >
            {selectedType === 'provider' && (
              <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-blue-500 flex items-center justify-center">
                <div className="w-2 h-2 rounded-full bg-white" />
              </div>
            )}
            <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-4">
              <Briefcase className="w-7 h-7 text-blue-600 dark:text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-stone-900 dark:text-white mb-2">Service Provider</h3>
            <p className="text-stone-600 dark:text-stone-400 text-sm leading-relaxed">
              Showcase your services and connect with clients. Requires admin approval.
            </p>
            <div className="mt-3 px-3 py-1.5 rounded-full bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400 text-xs font-medium inline-block">
              Approval Required
            </div>
          </motion.button>
        </div>

        <Button
          onClick={handleContinue}
          disabled={!selectedType || loading}
          className="w-full py-7 rounded-2xl bg-stone-900 dark:bg-white hover:bg-stone-800 dark:hover:bg-stone-100 text-white dark:text-stone-900 text-base font-semibold"
        >
          {loading ? 'Saving...' : 'Continue'}
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
      </motion.div>
    </div>
  );
}