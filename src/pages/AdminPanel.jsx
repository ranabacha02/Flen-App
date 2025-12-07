import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { ArrowLeft, User, Briefcase, Shield, Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminPanel() {
  const queryClient = useQueryClient();
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(() => {});
  }, []);

  const { data: users = [], isLoading } = useQuery({
    queryKey: ['all-users'],
    queryFn: async () => {
      const allUsers = await base44.asServiceRole.entities.User.list('-created_date');
      return allUsers;
    },
    enabled: currentUser?.role === 'admin',
  });

  const updateUserMutation = useMutation({
    mutationFn: async ({ userId, data }) => {
      await base44.asServiceRole.entities.User.update(userId, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['all-users']);
      toast.success('User updated successfully');
    },
  });

  if (currentUser?.role !== 'admin') {
    return (
      <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] flex items-center justify-center p-4">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-red-500" />
          <h2 className="text-2xl font-bold text-stone-900 dark:text-white mb-2">Admin Access Only</h2>
          <p className="text-stone-600 dark:text-stone-400 mb-6">
            You don't have permission to access this page.
          </p>
          <Link to={createPageUrl('Profile')}>
            <Button variant="outline" className="rounded-xl">
              Back to Profile
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] pb-24">
      <div className="bg-gradient-to-br from-stone-100 to-stone-200 dark:from-stone-800 dark:to-stone-900 pt-12 pb-8 px-4">
        <div className="max-w-4xl mx-auto">
          <Link to={createPageUrl('Profile')} className="inline-flex items-center gap-2 text-stone-600 dark:text-stone-400 mb-6 hover:text-stone-900 dark:hover:text-white">
            <ArrowLeft className="w-4 h-4" />
            Back
          </Link>
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-rose-100 dark:bg-rose-900/30 flex items-center justify-center">
              <Shield className="w-6 h-6 text-rose-600 dark:text-rose-400" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-stone-900 dark:text-white">Admin Panel</h1>
              <p className="text-stone-600 dark:text-stone-400">Manage user accounts</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 mt-6">
        {isLoading ? (
          <div className="text-center py-12 text-stone-500">Loading users...</div>
        ) : users.length === 0 ? (
          <div className="text-center py-12 text-stone-500">No users found</div>
        ) : (
          <div className="space-y-3">
            {users.map((user) => (
              <motion.div
                key={user.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white dark:bg-stone-900 rounded-2xl p-4 border border-stone-100 dark:border-stone-800"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center flex-shrink-0">
                    {user.user_type === 'provider' ? (
                      <Briefcase className="w-5 h-5 text-stone-600 dark:text-stone-400" />
                    ) : (
                      <User className="w-5 h-5 text-stone-600 dark:text-stone-400" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-semibold text-stone-900 dark:text-white truncate">
                        {user.full_name || 'Unnamed User'}
                      </h3>
                      {user.role === 'admin' && (
                        <span className="px-2 py-0.5 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 text-xs font-medium rounded-full">
                          Admin
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-stone-500 dark:text-stone-400 truncate">{user.email}</p>
                  </div>

                  <div className="flex flex-col gap-2 min-w-[200px]">
                    <Select
                      value={user.user_type || 'customer'}
                      onValueChange={(value) => {
                        const updates = { user_type: value };
                        if (value === 'customer') {
                          updates.provider_status = null;
                        }
                        updateUserMutation.mutate({ userId: user.id, data: updates });
                      }}
                    >
                      <SelectTrigger className="h-9 rounded-xl">
                        <SelectValue placeholder="Account Type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="customer">Customer</SelectItem>
                        <SelectItem value="provider">Service Provider</SelectItem>
                      </SelectContent>
                    </Select>

                    {user.user_type === 'provider' && (
                      <Select
                        value={user.provider_status || 'pending'}
                        onValueChange={(value) => {
                          updateUserMutation.mutate({ userId: user.id, data: { provider_status: value } });
                        }}
                      >
                        <SelectTrigger className="h-9 rounded-xl">
                          <SelectValue placeholder="Status" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pending">
                            <div className="flex items-center gap-2">
                              Pending
                            </div>
                          </SelectItem>
                          <SelectItem value="approved">
                            <div className="flex items-center gap-2">
                              Approved
                            </div>
                          </SelectItem>
                          <SelectItem value="rejected">
                            <div className="flex items-center gap-2">
                              Rejected
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}