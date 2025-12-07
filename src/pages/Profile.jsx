import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  User, Settings, ChevronRight, LogOut, Heart, Calendar,
  Star, Gift, MapPin, Phone, Camera, Briefcase, Edit2, Crown, Moon, Sun
} from 'lucide-react';
import { useDarkMode } from './Layout';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

import WalletCard from '@/components/profile/WalletCard';

import TierBadge, { getTierFromPoints } from '@/components/TierBadge';

export default function Profile() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [darkMode, setDarkMode] = useDarkMode();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      const userData = await base44.auth.me();
      setUser(userData);
      setEditForm({
        full_name: userData.full_name || '',
        phone: userData.phone || '',
        location: userData.location || '',
      });
    } catch (e) {
      // Not logged in
    }
    setLoading(false);
  };

  const { data: bookings = [] } = useQuery({
    queryKey: ['user-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
    enabled: !!user,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => base44.entities.Favorite.list(),
    enabled: !!user,
  });

  const updateMutation = useMutation({
    mutationFn: async (data) => {
      const tier = getTierFromPoints(user.total_points_earned || 0);
      await base44.auth.updateMe({ ...data, tier });
    },
    onSuccess: () => {
      loadUser();
      setShowEditModal(false);
    },
  });

  const handleLogout = () => {
    base44.auth.logout();
  };

  const menuItems = [
    {
      icon: Calendar,
      label: 'My Bookings',
      sublabel: `${bookings.length} booking${bookings.length !== 1 ? 's' : ''}`,
      page: 'MyBookings',
    },
    {
      icon: Heart,
      label: 'Favorites',
      sublabel: `${favorites.length} saved`,
      page: 'Favorites',
    },
  ];

  const settingsItems = [
    {
      icon: darkMode ? Sun : Moon,
      label: 'Dark Mode',
      sublabel: darkMode ? 'Switch to light' : 'Switch to dark',
      action: () => setDarkMode(!darkMode),
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-lg mx-auto space-y-4">
          <Skeleton className="h-32 rounded-3xl" />
          <Skeleton className="h-48 rounded-3xl" />
          <Skeleton className="h-64 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-rose-100 flex items-center justify-center">
            <User className="w-10 h-10 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Flen</h2>
          <p className="text-gray-500 mb-6">Sign in to access your profile and rewards</p>
          <Button
            onClick={() => base44.auth.redirectToLogin()}
            className="rounded-full px-8 py-6 bg-rose-500 hover:bg-rose-600 text-base"
          >
            Sign In
          </Button>
        </motion.div>
      </div>
    );
  }

  const isProvider = user.user_type === 'provider';

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] pb-24 transition-colors">
      {/* Header */}
      <div className="bg-gradient-to-br from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900 pt-12 pb-20 px-4">
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-stone-800 dark:text-white">Profile</h1>
            <button
              onClick={() => setShowEditModal(true)}
              className="w-9 h-9 rounded-full bg-stone-800/10 dark:bg-white/10 flex items-center justify-center text-stone-800 dark:text-white"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-4 mb-4">
            <div className="relative">
              <div className="w-16 h-16 rounded-full bg-stone-800/10 dark:bg-white/10 flex items-center justify-center overflow-hidden">
                {user.avatar_url ? (
                  <img src={user.avatar_url} alt="" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-8 h-8 text-stone-600 dark:text-white/70" />
                )}
              </div>
              {isProvider && (
                <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-white flex items-center justify-center">
                  <Briefcase className="w-3 h-3 text-[#1a1a1a]" />
                </div>
              )}
            </div>
            <div className="text-stone-800 dark:text-white">
              <h2 className="text-lg font-semibold">{user.full_name || 'User'}</h2>
              <p className="text-stone-600 dark:text-white/50 text-sm">{user.email}</p>
            </div>
          </div>
          
          <TierBadge tier={
            user.total_points_earned >= 1000 ? 'pro' : 'regular'
          } />
        </div>
      </div>

      {/* Wallet Card - Overlapping */}
      <div className="max-w-lg mx-auto px-4 -mt-12">
        <WalletCard 
          balance={user.wallet_balance || 0}
          onTopUp={(amount) => console.log('Top up:', amount)}
          onTransfer={(amount, to) => console.log('Transfer:', amount, to)}
        />
      </div>

      {/* Menu Items */}
      <div className="max-w-lg mx-auto px-4 mt-6">
        <div className="bg-white dark:bg-stone-900 rounded-2xl overflow-hidden border border-stone-100 dark:border-stone-800 transition-colors">
          {menuItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.page}
                to={createPageUrl(item.page)}
                className={`flex items-center gap-3 p-4 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors ${
                  index !== menuItems.length - 1 ? 'border-b border-stone-100 dark:border-stone-800' : ''
                }`}
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-stone-600 dark:text-stone-300" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-[#1a1a1a] dark:text-white text-sm">{item.label}</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{item.sublabel}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-300 dark:text-stone-600" />
              </Link>
            );
          })}
        </div>

        {/* Settings */}
        <div className="bg-white dark:bg-stone-900 rounded-2xl overflow-hidden border border-stone-100 dark:border-stone-800 mt-4 transition-colors">
          {settingsItems.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={item.action}
                className="w-full flex items-center gap-3 p-4 hover:bg-stone-50 dark:hover:bg-stone-800 transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-stone-600 dark:text-stone-300" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-[#1a1a1a] dark:text-white text-sm">{item.label}</h3>
                  <p className="text-xs text-stone-500 dark:text-stone-400">{item.sublabel}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-stone-300 dark:text-stone-600" />
              </button>
            );
          })}
        </div>

        {/* Provider Link */}
        {isProvider && user.provider_status === 'approved' && (
          <Link
            to={createPageUrl('ProviderDashboard')}
            className="mt-4 block"
          >
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="bg-gradient-to-r from-violet-500 to-purple-600 rounded-2xl p-4 text-white flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Crown className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Provider Dashboard</h3>
                <p className="text-white/80 text-sm">Manage your services & bookings</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white/70" />
            </motion.div>
          </Link>
        )}

        {/* Admin Panel Link */}
        {user.role === 'admin' && (
          <Link
            to={createPageUrl('AdminPanel')}
            className="mt-4 block"
          >
            <motion.div
              whileHover={{ scale: 1.01 }}
              className="bg-gradient-to-r from-rose-500 to-pink-600 rounded-2xl p-4 text-white flex items-center gap-4"
            >
              <div className="w-12 h-12 rounded-xl bg-white/20 flex items-center justify-center">
                <Settings className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold">Admin Panel</h3>
                <p className="text-white/80 text-sm">Manage users & approvals</p>
              </div>
              <ChevronRight className="w-5 h-5 text-white/70" />
            </motion.div>
          </Link>
        )}

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full mt-6 flex items-center justify-center gap-2 py-4 text-red-500 font-medium hover:bg-red-50 rounded-2xl transition-colors"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>

      {/* Edit Profile Modal */}
      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="rounded-3xl max-w-md mx-auto left-1/2 -translate-x-1/2">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
          </DialogHeader>

          <div className="space-y-5 pt-4">
            <div className="space-y-2">
              <Label>Full Name</Label>
              <Input
                value={editForm.full_name}
                onChange={(e) => setEditForm({ ...editForm, full_name: e.target.value })}
                placeholder="Your name"
                className="rounded-xl py-6"
              />
            </div>

            <div className="space-y-2">
              <Label>Phone Number</Label>
              <Input
                value={editForm.phone}
                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                placeholder="+216 XX XXX XXX"
                className="rounded-xl py-6"
              />
            </div>

            <div className="space-y-2">
              <Label>Location</Label>
              <Input
                value={editForm.location}
                onChange={(e) => setEditForm({ ...editForm, location: e.target.value })}
                placeholder="City, Country"
                className="rounded-xl py-6"
              />
            </div>



            <Button
              onClick={() => updateMutation.mutate(editForm)}
              disabled={updateMutation.isPending}
              className="w-full py-6 rounded-2xl bg-rose-500 hover:bg-rose-600"
            >
              {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}