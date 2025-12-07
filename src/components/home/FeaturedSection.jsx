import React from 'react';
import { motion } from 'framer-motion';
import { ChevronRight, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import ProviderCard from './ProviderCard';

export default function FeaturedSection({ 
  title, 
  providers, 
  onFavorite, 
  favorites = [],
  viewAllLink,
  icon: Icon = Sparkles 
}) {
  if (!providers?.length) return null;

  return (
    <section className="py-6">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <Icon className="w-5 h-5 text-rose-500" />
          <h2 className="text-xl font-bold text-gray-900">{title}</h2>
        </div>
        {viewAllLink && (
          <Link 
            to={viewAllLink}
            className="flex items-center gap-1 text-sm font-medium text-rose-500 hover:text-rose-600 transition-colors"
          >
            View all
            <ChevronRight className="w-4 h-4" />
          </Link>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {providers.slice(0, 4).map((provider, index) => (
          <motion.div
            key={provider.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <ProviderCard
              provider={provider}
              onFavorite={onFavorite}
              isFavorited={favorites.some(f => f.provider_id === provider.id)}
            />
          </motion.div>
        ))}
      </div>
    </section>
  );
}