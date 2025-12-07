import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Star, Plus, Minus, Gift, Calendar, Sparkles, Inbox
} from 'lucide-react';
import { format } from 'date-fns';

import PointsCard from '@/components/profile/PointsCard';

const typeConfig = {
  earned: {
    icon: Plus,
    color: 'text-green-600 bg-green-100',
    label: 'Earned',
  },
  redeemed: {
    icon: Minus,
    color: 'text-rose-600 bg-rose-100',
    label: 'Redeemed',
  },
  bonus: {
    icon: Sparkles,
    color: 'text-amber-600 bg-amber-100',
    label: 'Bonus',
  },
  expired: {
    icon: Calendar,
    color: 'text-gray-600 bg-gray-100',
    label: 'Expired',
  },
};

function TransactionItem({ transaction }) {
  const config = typeConfig[transaction.type] || typeConfig.earned;
  const Icon = config.icon;
  const isPositive = transaction.points > 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-4 py-4 border-b border-gray-100 last:border-0"
    >
      <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${config.color}`}>
        <Icon className="w-5 h-5" />
      </div>

      <div className="flex-1 min-w-0">
        <h4 className="font-medium text-gray-900 truncate">{transaction.description}</h4>
        <p className="text-sm text-gray-500">
          {transaction.created_date && format(new Date(transaction.created_date), 'MMM d, yyyy • h:mm a')}
        </p>
      </div>

      <div className={`text-right ${isPositive ? 'text-green-600' : 'text-rose-600'}`}>
        <span className="font-semibold">
          {isPositive ? '+' : ''}{transaction.points}
        </span>
        <p className="text-xs text-gray-400">points</p>
      </div>
    </motion.div>
  );
}

export default function PointsHistory() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: transactions = [], isLoading } = useQuery({
    queryKey: ['points-history'],
    queryFn: () => base44.entities.PointsTransaction.list('-created_date'),
    enabled: !!user,
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] pb-24">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <Link
            to={createPageUrl('Profile')}
            className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Points History</h1>
            <p className="text-sm text-gray-500">Your rewards activity</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Points Summary */}
        <PointsCard 
          points={user?.points || 0} 
          totalEarned={user?.total_points_earned || 0} 
          compact 
        />

        {/* Transactions */}
        <div className="mt-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Activity</h2>

          {isLoading ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse flex gap-4 py-4">
                  <div className="w-11 h-11 rounded-xl bg-gray-200" />
                  <div className="flex-1">
                    <div className="h-4 bg-gray-200 rounded w-2/3 mb-2" />
                    <div className="h-3 bg-gray-200 rounded w-1/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : transactions.length > 0 ? (
            <div className="bg-white rounded-2xl px-4">
              {transactions.map((transaction) => (
                <TransactionItem key={transaction.id} transaction={transaction} />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
                <Inbox className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No activity yet</h3>
              <p className="text-gray-500 mb-6">Start booking services to earn points!</p>
              <Link to={createPageUrl('Explore')}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className="px-6 py-3 bg-rose-500 text-white rounded-full font-medium"
                >
                  Explore Services
                </motion.button>
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}