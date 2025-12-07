import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Star, MapPin, Heart } from 'lucide-react';
import { categoryLabels } from './CategoryCard';

export default function ProviderCard({ provider, onFavorite, isFavorited }) {
  return (
    <Link to={createPageUrl('ProviderProfile') + `?id=${provider.id}`}>
      <motion.div
        whileHover={{ y: -4 }}
        whileTap={{ scale: 0.98 }}
        className="group bg-white dark:bg-stone-800 rounded-2xl overflow-hidden shadow-md shadow-stone-200/50 dark:shadow-stone-900/50 hover:shadow-xl hover:shadow-stone-300/50 dark:hover:shadow-stone-900/80 transition-all duration-300"
      >
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={provider.cover_image || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=300&fit=crop'}
            alt={provider.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Favorite button */}
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onFavorite?.(provider);
            }}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center hover:scale-110 transition-transform shadow-sm"
          >
            <Heart 
              className={`w-4 h-4 transition-colors ${
                isFavorited ? 'fill-rose-500 text-rose-500' : 'text-stone-400'
              }`} 
            />
          </button>

          {/* Price badge */}
          {provider.price_range && (
            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-white/90 backdrop-blur-sm text-xs font-medium text-stone-600">
              {provider.price_range}
            </div>
          )}
        </div>

        <div className="p-4">
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-[#1a1a1a] dark:text-white truncate">{provider.name}</h3>
              <p className="text-xs text-stone-400 dark:text-stone-400 truncate">
                {categoryLabels[provider.category] || provider.category}
              </p>
            </div>
            
            {provider.rating > 0 && (
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span className="text-xs font-medium text-stone-600 dark:text-stone-300">
                  {provider.rating?.toFixed(1)}
                </span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-1 mt-2 text-stone-400 dark:text-stone-400">
            <MapPin className="w-3.5 h-3.5" />
            <span className="text-xs truncate">{provider.location}</span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}