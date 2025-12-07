import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Crown, Sparkles, TrendingUp, Target, Lock, CheckCircle2, Zap } from 'lucide-react';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import TierBadge, { getTierFromPoints, tierConfig } from '@/components/TierBadge';

const tierOrder = ['regular', 'pro'];

const tierBenefits = {
  regular: [
    'Earn 2 points per $1 spent',
    'Access to exclusive events',
    '10% discount on select services',
    'Birthday bonus points',
    'Standard booking support',
  ],
  pro: [
    'Earn 3 points per $1 spent',
    'Priority booking guarantee',
    'Skip the waitlist',
    'Instant booking confirmations',
    '20% discount on all services',
    'Complimentary premium services',
    'VIP event invitations',
    'Personal account manager',
    'Free cancellations anytime',
  ],
};

const tierPricing = {
  pro: 99.99,
};

export default function RoyalClub() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: transactions = [] } = useQuery({
    queryKey: ['points-transactions'],
    queryFn: () => base44.entities.PointsTransaction.list('-created_date'),
    enabled: !!user,
  });

  const { data: bookings = [] } = useQuery({
    queryKey: ['user-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
    enabled: !!user,
  });

  const { data: rewards = [] } = useQuery({
    queryKey: ['rewards'],
    queryFn: () => base44.entities.Reward.filter({ is_active: true }),
  });

  if (!user) {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <Crown className="w-16 h-16 mx-auto mb-4 text-[#c9a050]" />
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-2">Join the Royal Club</h2>
          <p className="text-stone-500 dark:text-stone-400 mb-6">Sign in to unlock exclusive rewards</p>
          <Button onClick={() => base44.auth.redirectToLogin()} className="bg-[#c9a050] hover:bg-[#b8923f]">
            Sign In
          </Button>
        </div>
      </div>
    );
  }

  const currentTier = user.tier || 'regular';
  const currentIndex = tierOrder.indexOf(currentTier);
  const nextTier = tierOrder[currentIndex + 1];
  const nextTierConfig = nextTier ? tierConfig[nextTier] : null;
  const pointsToNext = nextTierConfig ? nextTierConfig.minPoints - (user.total_points_earned || 0) : 0;
  const progressPercent = nextTierConfig 
    ? ((user.total_points_earned || 0) - tierConfig[currentTier].minPoints) / (nextTierConfig.minPoints - tierConfig[currentTier].minPoints) * 100
    : 100;

  // Calculate quest progress
  const completedBookings = bookings.filter(b => b.status === 'completed').length;
  const questTarget = 4;
  const questProgress = Math.min(completedBookings, questTarget);

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] pb-24">
      {/* Hero Header */}
      <div className="relative bg-gradient-to-br from-[#c9a050] to-[#8b6914] text-white pt-12 pb-32 px-4 overflow-hidden">
        <div className="absolute top-10 right-10 opacity-20">
          <Crown className="w-32 h-32" />
        </div>
        <div className="max-w-lg mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <h1 className="text-3xl font-bold mb-2">Hi, {user.full_name?.split(' ')[0] || 'Member'}!</h1>
            <p className="text-white/80 text-lg">Unlock rewards and exclusive benefits</p>
          </motion.div>
        </div>
      </div>

      {/* Points Card - Overlapping */}
      <div className="max-w-lg mx-auto px-4 -mt-20 relative z-20">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white dark:bg-stone-900 rounded-3xl p-6 shadow-xl"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-[#c9a050]/10 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-[#c9a050]" />
              </div>
              <div>
                <p className="text-sm text-stone-500 dark:text-stone-400">Your Balance</p>
                <p className="text-3xl font-bold text-[#1a1a1a] dark:text-white">{user.points || 0} <span className="text-lg text-[#c9a050]">coins</span></p>
              </div>
            </div>
            <TierBadge tier={currentTier} compact />
          </div>
          
          {/* Progress to Next Tier */}
          {nextTier && (
            <div className="mt-4 pt-4 border-t border-stone-100 dark:border-stone-800">
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-stone-600 dark:text-stone-400">Progress to {tierConfig[nextTier].label}</span>
                <span className="font-medium text-[#1a1a1a] dark:text-white">{pointsToNext} points needed</span>
              </div>
              <Progress value={progressPercent} className="h-2" />
            </div>
          )}
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="max-w-lg mx-auto px-4 mt-6">
        <Tabs defaultValue="transactions" className="w-full">
          <TabsList className="w-full bg-white dark:bg-stone-900 border border-stone-200 dark:border-stone-800">
            <TabsTrigger value="transactions" className="flex-1">Transactions</TabsTrigger>
            <TabsTrigger value="redeem" className="flex-1">Redeem</TabsTrigger>
          </TabsList>

          {/* Transactions Tab */}
          <TabsContent value="transactions" className="mt-4 space-y-4">
            {transactions.length > 0 ? (
              transactions.map((transaction) => (
                <motion.div
                  key={transaction.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-100 dark:border-stone-800"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-[#1a1a1a] dark:text-white">{transaction.description}</h3>
                      {transaction.provider_name && (
                        <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{transaction.provider_name}</p>
                      )}
                      <p className="text-xs text-stone-400 dark:text-stone-500 mt-1">
                        {new Date(transaction.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </div>
                    <div className={`text-lg font-bold ${transaction.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {transaction.points > 0 ? '+' : ''}{transaction.points}
                    </div>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="text-center py-12">
                <TrendingUp className="w-12 h-12 mx-auto mb-3 text-stone-300 dark:text-stone-600" />
                <p className="text-stone-500 dark:text-stone-400">No transactions yet</p>
              </div>
            )}
          </TabsContent>

          {/* Redeem Tab */}
          <TabsContent value="redeem" className="mt-4 space-y-4">
            {rewards.map((reward) => {
              const canRedeem = (user.points || 0) >= reward.points_required;
              return (
                <motion.div
                  key={reward.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`bg-white dark:bg-stone-900 rounded-2xl p-4 border ${
                    canRedeem ? 'border-[#c9a050]' : 'border-stone-100 dark:border-stone-800'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-medium text-[#1a1a1a] dark:text-white">{reward.title}</h3>
                      <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">{reward.description}</p>
                      <p className="text-sm font-medium text-[#c9a050] mt-2">{reward.points_required} coins</p>
                    </div>
                    <Link to={createPageUrl('Rewards')}>
                      <Button
                        size="sm"
                        disabled={!canRedeem}
                        className={canRedeem ? 'bg-[#c9a050] hover:bg-[#b8923f]' : ''}
                      >
                        {canRedeem ? 'Redeem' : <Lock className="w-4 h-4" />}
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              );
            })}
          </TabsContent>
        </Tabs>

        {/* Tier Showcase */}
        <div className="mt-8">
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">Membership Tiers</h2>
          <div className="space-y-3">
            {tierOrder.map((tier) => {
              const config = tierConfig[tier];
              const Icon = config.icon;
              const isCurrentTier = tier === currentTier;
              const isPremiumTier = tier === 'pro';
              const canUpgrade = !isCurrentTier && tierOrder.indexOf(tier) > currentIndex;
              
              return (
                <motion.div
                  key={tier}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`relative overflow-hidden rounded-2xl border-2 p-5 ${
                    isCurrentTier
                      ? 'border-[#c9a050] bg-[#c9a050]/5 dark:bg-[#c9a050]/10'
                      : 'border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-900'
                  }`}
                >
                  {isCurrentTier && (
                    <div className="absolute top-2 right-2">
                      <span className="px-2 py-1 bg-[#c9a050] text-white text-xs font-medium rounded-full">Current</span>
                    </div>
                  )}
                  
                  <div className="flex items-start gap-4">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg text-[#1a1a1a] dark:text-white">{config.label}</h3>
                        {isPremiumTier && (
                          <span className="px-2 py-0.5 bg-gradient-to-r from-amber-400 to-orange-500 text-white text-xs font-bold rounded-full flex items-center gap-1">
                            <Zap className="w-3 h-3" />
                            PREMIUM
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-stone-500 dark:text-stone-400 mb-3">
                        {isPremiumTier ? (
                          <span className="font-semibold text-[#c9a050]">${tierPricing[tier]}/month</span>
                        ) : (
                          'Free Membership'
                        )}
                      </p>
                      
                      <div className="space-y-2 mb-4">
                        {tierBenefits[tier].map((benefit, idx) => (
                          <div key={idx} className="flex items-start gap-2 text-sm">
                            <CheckCircle2 className={`w-4 h-4 shrink-0 mt-0.5 ${isCurrentTier ? 'text-[#c9a050]' : 'text-stone-400'}`} />
                            <span className="text-stone-600 dark:text-stone-300">{benefit}</span>
                          </div>
                        ))}
                      </div>

                      {isPremiumTier && canUpgrade && (
                        <Button 
                          className="w-full bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white"
                          onClick={() => {
                            // TODO: Implement payment flow
                            alert(`Upgrade to ${config.label} for $${tierPricing[tier]}/month`);
                          }}
                        >
                          <Zap className="w-4 h-4 mr-2" />
                          Upgrade to {config.label}
                        </Button>
                      )}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Quests */}
        <div className="mt-8 mb-8">
          <h2 className="text-xl font-bold text-[#1a1a1a] dark:text-white mb-4">Active Quests</h2>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl p-5 text-white"
          >
            <div className="flex items-start gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                <Target className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg">Complete Bookings</h3>
                <p className="text-white/80 text-sm">Book and complete services to earn bonus coins</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span>Progress: {questProgress} of {questTarget} bookings</span>
                <span className="font-bold">+200 coins</span>
              </div>
              <Progress value={(questProgress / questTarget) * 100} className="h-2 bg-white/20" />
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}