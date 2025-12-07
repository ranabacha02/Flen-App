import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Star, Gift, Sparkles, Check, Percent,
  DollarSign, Tag, Lock, ChevronRight, Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

import PointsCard from '@/components/profile/PointsCard';

const rewardIcons = {
  percentage: Percent,
  fixed: DollarSign,
  default: Gift,
};

function RewardCard({ reward, userPoints, onRedeem }) {
  const canRedeem = userPoints >= reward.points_required;
  const Icon = rewardIcons[reward.discount_type] || rewardIcons.default;

  return (
    <motion.div
      whileHover={{ scale: canRedeem ? 1.02 : 1 }}
      className={`relative bg-white rounded-2xl p-5 shadow-sm border ${
        canRedeem ? 'border-gray-100' : 'border-gray-100 opacity-60'
      }`}
    >
      {!canRedeem && (
        <div className="absolute top-3 right-3">
          <Lock className="w-4 h-4 text-gray-400" />
        </div>
      )}

      <div className="flex items-start gap-4">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center ${
          canRedeem 
            ? 'bg-gradient-to-br from-amber-400 to-orange-500 text-white' 
            : 'bg-gray-100 text-gray-400'
        }`}>
          <Icon className="w-7 h-7" />
        </div>

        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">{reward.title}</h3>
          <p className="text-sm text-gray-500 mt-0.5">{reward.description}</p>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-amber-500" />
              <span className="font-semibold text-gray-900">
                {reward.points_required.toLocaleString()}
              </span>
              <span className="text-gray-500 text-sm">points</span>
            </div>

            <Button
              size="sm"
              onClick={() => onRedeem(reward)}
              disabled={!canRedeem}
              className={`rounded-full px-4 ${
                canRedeem 
                  ? 'bg-rose-500 hover:bg-rose-600' 
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              Redeem
            </Button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function Rewards() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [selectedReward, setSelectedReward] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: rewards = [], isLoading } = useQuery({
    queryKey: ['rewards'],
    queryFn: () => base44.entities.Reward.filter({ is_active: true }, 'points_required'),
  });

  const redeemMutation = useMutation({
    mutationFn: async (reward) => {
      // Deduct points from user
      const newPoints = (user.points || 0) - reward.points_required;
      await base44.auth.updateMe({ points: newPoints });

      // Create transaction record
      await base44.entities.PointsTransaction.create({
        points: -reward.points_required,
        type: 'redeemed',
        description: `Redeemed: ${reward.title}`,
      });

      return reward;
    },
    onSuccess: async (reward) => {
      const updatedUser = await base44.auth.me();
      setUser(updatedUser);
      setShowConfirm(false);
      setSelectedReward(null);
      toast.success(`You've redeemed ${reward.title}!`);
      queryClient.invalidateQueries(['points-history']);
    },
  });

  const handleRedeem = (reward) => {
    setSelectedReward(reward);
    setShowConfirm(true);
  };

  const userPoints = user?.points || 0;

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
            <h1 className="text-xl font-bold text-gray-900">Rewards</h1>
            <p className="text-sm text-gray-500">Redeem your points for discounts</p>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Points Summary */}
        <PointsCard points={userPoints} totalEarned={user?.total_points_earned || 0} />

        {/* How it works */}
        <div className="mt-8 mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">How it works</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Calendar, label: 'Book', desc: 'Any service' },
              { icon: Star, label: 'Earn', desc: '10 pts/booking' },
              { icon: Gift, label: 'Redeem', desc: 'For rewards' },
            ].map((step, i) => {
              const Icon = step.icon || Star;
              return (
                <div key={i} className="text-center">
                  <div className="w-12 h-12 mx-auto mb-2 rounded-full bg-rose-100 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-rose-500" />
                  </div>
                  <p className="font-medium text-gray-900 text-sm">{step.label}</p>
                  <p className="text-xs text-gray-500">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Available Rewards */}
        <div>
          <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-500" />
            Available Rewards
          </h2>

          {rewards.length > 0 ? (
            <div className="space-y-4">
              {rewards.map((reward) => (
                <RewardCard
                  key={reward.id}
                  reward={reward}
                  userPoints={userPoints}
                  onRedeem={handleRedeem}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-12 bg-white rounded-2xl">
              <Gift className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p className="text-gray-500">No rewards available yet</p>
            </div>
          )}
        </div>

        {/* View History Link */}
        <Link
          to={createPageUrl('PointsHistory')}
          className="mt-6 flex items-center justify-center gap-2 py-4 text-rose-500 font-medium"
        >
          View Points History
          <ChevronRight className="w-4 h-4" />
        </Link>
      </div>

      {/* Confirm Dialog */}
      <Dialog open={showConfirm} onOpenChange={setShowConfirm}>
        <DialogContent className="rounded-3xl max-w-sm mx-4">
          <DialogHeader>
            <DialogTitle>Confirm Redemption</DialogTitle>
            <DialogDescription>
              You're about to redeem <strong>{selectedReward?.title}</strong> for{' '}
              <strong>{selectedReward?.points_required.toLocaleString()} points</strong>.
            </DialogDescription>
          </DialogHeader>

          <div className="pt-4 space-y-3">
            <div className="bg-gray-50 rounded-xl p-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-500">Current Points</span>
                <span className="font-medium">{userPoints.toLocaleString()}</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-2">
                <span className="text-gray-500">After Redemption</span>
                <span className="font-medium text-rose-500">
                  {(userPoints - (selectedReward?.points_required || 0)).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => setShowConfirm(false)}
                className="flex-1 rounded-xl py-6"
              >
                Cancel
              </Button>
              <Button
                onClick={() => redeemMutation.mutate(selectedReward)}
                disabled={redeemMutation.isPending}
                className="flex-1 rounded-xl py-6 bg-rose-500 hover:bg-rose-600"
              >
                {redeemMutation.isPending ? 'Redeeming...' : 'Confirm'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}