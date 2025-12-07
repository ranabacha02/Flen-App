import React from 'react';
import { motion } from 'framer-motion';
import { Star, Gift, ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { tierConfig } from '@/components/TierBadge';

export default function PointsCard({ points = 0, totalEarned = 0, tier = 'bronze', compact = false }) {
  const config = tierConfig[tier] || tierConfig.bronze;
  if (compact) {
    return (
      <Link to={createPageUrl('Rewards')}>
        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className={`bg-gradient-to-br ${config.color} rounded-2xl p-4 flex items-center justify-between text-white`}
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
              <Star className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-white/60 text-xs">Your Points</p>
              <p className="text-2xl font-bold text-white">{points.toLocaleString()}</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-white/40" />
        </motion.div>
      </Link>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative overflow-hidden bg-gradient-to-br ${config.color} rounded-2xl p-6 text-white shadow-lg`}
    >
      <div className="relative z-10">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center">
            <Star className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-white/60 text-xs">Rewards</p>
            <p className="font-medium text-white">Points Balance</p>
          </div>
        </div>

        <div className="mb-5">
          <p className="text-4xl font-bold text-white">{points.toLocaleString()}</p>
          <p className="text-white/60 text-sm mt-1">
            {totalEarned.toLocaleString()} earned lifetime
          </p>
        </div>

        <Link
          to={createPageUrl('Rewards')}
          className="inline-flex items-center gap-2 bg-white text-[#1a1a1a] px-4 py-2 rounded-full font-medium text-sm hover:bg-white/90 transition-colors"
        >
          <Gift className="w-4 h-4" />
          Redeem
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>
    </motion.div>
  );
}