import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Heart, Trash2, ChevronRight, Inbox } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { categoryLabels } from '@/components/home/CategoryCard';

function FavoriteCard({ favorite, onRemove }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="group bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-gray-100 dark:border-stone-800 overflow-hidden"
    >
      <Link to={createPageUrl('ProviderProfile') + `?id=${favorite.provider_id}`}>
        <div className="flex items-center gap-4 p-4">
          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0">
            <img
              src={favorite.provider_image || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=200&h=200&fit=crop'}
              alt={favorite.provider_name}
              className="w-full h-full object-cover"
            />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="font-semibold text-gray-900 dark:text-white truncate">{favorite.provider_name}</h3>
            <p className="text-sm text-gray-500 dark:text-stone-400">
              {categoryLabels[favorite.provider_category] || favorite.provider_category}
            </p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-300 group-hover:text-gray-500 transition-colors" />
        </div>
      </Link>
      <div className="px-4 pb-4">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onRemove(favorite)}
          className="w-full justify-center text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-xl"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Remove from favorites
        </Button>
      </div>
    </motion.div>
  );
}

export default function Favorites() {
  const queryClient = useQueryClient();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => base44.entities.Favorite.list('-created_date'),
  });

  const removeMutation = useMutation({
    mutationFn: (favorite) => base44.entities.Favorite.delete(favorite.id),
    onSuccess: () => queryClient.invalidateQueries(['favorites']),
  });

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-stone-900 border-b dark:border-stone-800 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-rose-100 flex items-center justify-center">
              <Heart className="w-5 h-5 text-rose-500" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Favorites</h1>
              <p className="text-gray-500 dark:text-stone-400 text-sm">{favorites.length} saved providers</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <AnimatePresence mode="popLayout">
          {favorites.length > 0 ? (
            <div className="space-y-4">
              {favorites.map((favorite) => (
                <FavoriteCard
                  key={favorite.id}
                  favorite={favorite}
                  onRemove={removeMutation.mutate}
                />
              ))}
            </div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-center py-16"
            >
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 dark:bg-stone-800 flex items-center justify-center">
                <Heart className="w-7 h-7 text-gray-400" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No favorites yet</h3>
              <p className="text-gray-500 dark:text-stone-400 mb-6">Save providers you love to find them easily later</p>
              <Link to={createPageUrl('Explore')}>
                <Button className="rounded-full px-6 bg-rose-500 hover:bg-rose-600">
                  Explore Services
                </Button>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}