import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Search, SlidersHorizontal, X, ChevronDown } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import CategoryCard, { categoryLabels } from '@/components/home/CategoryCard';
import ProviderCard from '@/components/home/ProviderCard';
import FilterDrawer from '@/components/explore/FilterDrawer';

export default function Explore() {
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  
  const [searchQuery, setSearchQuery] = useState(urlParams.get('search') || '');
  const [activeCategory, setActiveCategory] = useState(urlParams.get('category') || null);
  const [showFilters, setShowFilters] = useState(false);
  const [sortBy, setSortBy] = useState(urlParams.get('sort') || 'rating');
  const [filters, setFilters] = useState({
    categories: [],
    priceRanges: [],
    minRating: null,
  });
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: providers = [], isLoading } = useQuery({
    queryKey: ['providers', sortBy],
    queryFn: () => base44.entities.ServiceProvider.list(`-${sortBy === 'rating' ? 'rating' : 'created_date'}`, 50),
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => base44.entities.Favorite.list(),
    enabled: !!user,
  });

  const favoriteMutation = useMutation({
    mutationFn: async (provider) => {
      const existing = favorites.find(f => f.provider_id === provider.id);
      if (existing) {
        await base44.entities.Favorite.delete(existing.id);
      } else {
        await base44.entities.Favorite.create({
          provider_id: provider.id,
          provider_name: provider.name,
          provider_category: provider.category,
          provider_image: provider.cover_image,
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries(['favorites']),
  });

  // Filter and search logic
  const filteredProviders = useMemo(() => {
    let result = [...providers];

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.name?.toLowerCase().includes(query) ||
        p.description?.toLowerCase().includes(query) ||
        p.location?.toLowerCase().includes(query) ||
        categoryLabels[p.category]?.toLowerCase().includes(query)
      );
    }

    // Category filter (from URL or active selection)
    if (activeCategory) {
      result = result.filter(p => p.category === activeCategory);
    } else if (filters.categories.length > 0) {
      result = result.filter(p => filters.categories.includes(p.category));
    }

    // Price filter
    if (filters.priceRanges.length > 0) {
      result = result.filter(p => filters.priceRanges.includes(p.price_range));
    }

    // Rating filter
    if (filters.minRating) {
      result = result.filter(p => (p.rating || 0) >= filters.minRating);
    }

    // Sort
    if (sortBy === 'rating') {
      result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    }

    return result;
  }, [providers, searchQuery, activeCategory, filters, sortBy]);

  const categories = Object.keys(categoryLabels);

  const clearFilters = () => {
    setFilters({ categories: [], priceRanges: [], minRating: null });
    setActiveCategory(null);
    setSearchQuery('');
  };

  const hasActiveFilters = activeCategory || filters.categories.length > 0 || 
    filters.priceRanges.length > 0 || filters.minRating || searchQuery;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] transition-colors">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-[#FAF9F6]/95 dark:bg-[#0a0a0a]/95 backdrop-blur-xl border-b border-stone-200/50 dark:border-stone-800/50">
        <div className="max-w-6xl mx-auto px-4 py-4">
          {/* Search Bar */}
          <div className="flex gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
              <Input
                type="text"
                placeholder="Search services, providers..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-12 py-6 rounded-2xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-sm"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <Button
              variant="outline"
              onClick={() => setShowFilters(true)}
              className="px-4 rounded-2xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white hover:bg-stone-50 dark:hover:bg-stone-700 shadow-sm relative"
            >
              <SlidersHorizontal className="w-5 h-5" />
              {hasActiveFilters && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-[#c9a050] rounded-full" />
              )}
            </Button>
          </div>

          {/* Category Pills */}
          <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide -mx-4 px-4">
            <button
              onClick={() => setActiveCategory(null)}
              className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                !activeCategory 
                  ? 'bg-[#1a1a1a] dark:bg-white text-white dark:text-[#1a1a1a]' 
                  : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700'
              }`}
            >
              All
            </button>
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(activeCategory === cat ? null : cat)}
                className={`shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                  activeCategory === cat 
                    ? 'bg-[#1a1a1a] dark:bg-white text-white dark:text-[#1a1a1a]' 
                    : 'bg-white dark:bg-stone-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-stone-700 border border-stone-200 dark:border-stone-700'
                }`}
              >
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        {/* Results header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-xl font-bold text-[#1a1a1a] dark:text-white">
              {activeCategory ? categoryLabels[activeCategory] : 'All Services'}
            </h1>
            <p className="text-sm text-stone-500 dark:text-stone-400 mt-1">
              {filteredProviders.length} provider{filteredProviders.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="rounded-xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white hover:bg-stone-50 dark:hover:bg-stone-700">
                Sort by
                <ChevronDown className="w-4 h-4 ml-2" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-40 bg-white border-stone-200">
              <DropdownMenuItem onClick={() => setSortBy('rating')}>
                Top Rated
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSortBy('newest')}>
                Newest
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] rounded-2xl bg-stone-200" />
                <Skeleton className="h-4 w-3/4 bg-stone-200" />
                <Skeleton className="h-3 w-1/2 bg-stone-200" />
              </div>
            ))}
          </div>
        ) : filteredProviders.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
              <Search className="w-8 h-8 text-stone-400" />
            </div>
            <h3 className="text-lg font-semibold text-[#1a1a1a] dark:text-white mb-2">No providers found</h3>
            <p className="text-stone-500 dark:text-stone-400 mb-6">Try adjusting your filters or search query</p>
            <Button onClick={clearFilters} variant="outline" className="rounded-full">
              Clear all filters
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            <AnimatePresence mode="popLayout">
              {filteredProviders.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: index * 0.03 }}
                >
                  <ProviderCard
                    provider={provider}
                    onFavorite={(p) => favoriteMutation.mutate(p)}
                    isFavorited={favorites.some(f => f.provider_id === provider.id)}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      {/* Filter Drawer */}
      <FilterDrawer
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        filters={filters}
        onFiltersChange={setFilters}
        onApply={() => setShowFilters(false)}
        onClear={clearFilters}
      />
    </div>
  );
}