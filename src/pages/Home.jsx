import React, { useState, useEffect, useMemo } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Sparkles, TrendingUp, ChevronRight, Search, ArrowRight, Bell, MapPin } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { Input } from '@/components/ui/input';

import CategoryCard, { categoryLabels } from '@/components/home/CategoryCard';
import ProviderCard from '@/components/home/ProviderCard';
import LocationSelector from '@/components/LocationSelector';

export default function Home() {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [userLocation, setUserLocation] = useState('');

  useEffect(() => {
    base44.auth.me().then((userData) => {
      setUser(userData);
      setUserLocation(userData.location || '');
    }).catch(() => {});
  }, []);

  const { data: providers = [], isLoading } = useQuery({
    queryKey: ['providers'],
    queryFn: () => base44.entities.ServiceProvider.list('-rating', 20),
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

  const nearbyProviders = useMemo(() => {
    if (!userLocation) return [];
    return providers.filter(p => 
      p.location?.toLowerCase().includes(userLocation.toLowerCase())
    ).slice(0, 4);
  }, [providers, userLocation]);

  const featuredProviders = providers.filter(p => p.is_featured);
  const topRated = [...providers].sort((a, b) => (b.rating || 0) - (a.rating || 0)).slice(0, 4);
  const categories = Object.keys(categoryLabels);

  const handleLocationChange = async (location) => {
    setUserLocation(location);
    if (user) {
      try {
        await base44.auth.updateMe({ location });
      } catch (e) {}
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = createPageUrl('Explore') + `?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] transition-colors">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Gradient mesh background */}
        <div className="absolute inset-0 bg-gradient-to-br from-stone-100 via-[#FAF9F6] to-stone-50 dark:from-stone-900 dark:via-[#0a0a0a] dark:to-stone-900" />
        
        <div className="relative px-5 pt-14 pb-8">
          <div className="max-w-lg mx-auto">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 flex items-start justify-between"
            >
              <div>
                <h1 className="text-4xl font-bold tracking-tight text-[#1a1a1a] dark:text-white">
                  Flen
                </h1>
                <p className="text-stone-500 dark:text-stone-400 text-sm mt-1">
                  Discover & book services
                </p>
              </div>
              <Link
                to={createPageUrl('Notifications')}
                className="w-10 h-10 rounded-full bg-white dark:bg-stone-800 border border-stone-200 dark:border-stone-700 flex items-center justify-center shadow-sm hover:bg-stone-50 dark:hover:bg-stone-700 transition-colors"
              >
                <Bell className="w-5 h-5 text-stone-600 dark:text-stone-300" />
              </Link>
            </motion.div>

            {/* Location */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.05 }}
              className="mb-3"
            >
              <LocationSelector 
                initialLocation={userLocation}
                onLocationChange={handleLocationChange}
              />
            </motion.div>

            {/* Search */}
            <motion.form
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              onSubmit={handleSearch}
            >
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
                <Input
                  type="text"
                  placeholder="Search services..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-6 text-base rounded-2xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-sm focus:ring-2 focus:ring-stone-200 dark:focus:ring-stone-700"
                />
              </div>
            </motion.form>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-5 pb-28">
        {/* Nearby Section */}
        {nearbyProviders.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-900 flex items-center justify-center">
                  <MapPin className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                </div>
                <h2 className="text-lg font-bold text-[#1a1a1a] dark:text-white">Near You</h2>
              </div>
              <Link 
                to={createPageUrl('Explore') + `?location=${encodeURIComponent(userLocation)}`}
                className="flex items-center gap-1 text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 transition-colors"
              >
                View all <ChevronRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {nearbyProviders.map((provider, index) => (
                <motion.div
                  key={provider.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <ProviderCard
                    provider={provider}
                    onFavorite={(p) => favoriteMutation.mutate(p)}
                    isFavorited={favorites.some(f => f.provider_id === provider.id)}
                  />
                </motion.div>
              ))}
            </div>
          </section>
        )}

        {/* Categories */}
        <section className="mb-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-[#1a1a1a] dark:text-white">Categories</h2>
            <Link 
              to={createPageUrl('Explore')}
              className="flex items-center gap-1 text-sm font-medium text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 transition-colors"
            >
              See all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          
          <div className="grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4">
            {categories.slice(0, 8).map((category, index) => (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <CategoryCard category={category} compact />
              </motion.div>
            ))}
          </div>
        </section>

        {/* Featured */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[4/3] rounded-2xl bg-stone-200" />
                <Skeleton className="h-4 w-3/4 bg-stone-200" />
                <Skeleton className="h-3 w-1/2 bg-stone-200" />
              </div>
            ))}
          </div>
        ) : (
          <>
            {/* Featured Section */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-[#1a1a1a] flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-white" />
                  </div>
                  <h2 className="text-lg font-bold text-[#1a1a1a]">Featured</h2>
                </div>
                <Link 
                  to={createPageUrl('Explore') + '?featured=true'}
                  className="flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-700 transition-colors"
                >
                  View all <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {(featuredProviders.length > 0 ? featuredProviders : providers).slice(0, 4).map((provider, index) => (
                  <motion.div
                    key={provider.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ProviderCard
                      provider={provider}
                      onFavorite={(p) => favoriteMutation.mutate(p)}
                      isFavorited={favorites.some(f => f.provider_id === provider.id)}
                    />
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Top Rated */}
            <section className="mb-12">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-xl bg-stone-200 flex items-center justify-center">
                    <TrendingUp className="w-4 h-4 text-stone-600" />
                  </div>
                  <h2 className="text-lg font-bold text-[#1a1a1a]">Top Rated</h2>
                </div>
                <Link 
                  to={createPageUrl('Explore') + '?sort=rating'}
                  className="flex items-center gap-1 text-sm font-medium text-stone-500 hover:text-stone-700 transition-colors"
                >
                  View all <ChevronRight className="w-4 h-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
                {topRated.map((provider, index) => (
                  <motion.div
                    key={provider.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <ProviderCard
                      provider={provider}
                      onFavorite={(p) => favoriteMutation.mutate(p)}
                      isFavorited={favorites.some(f => f.provider_id === provider.id)}
                    />
                  </motion.div>
                ))}
              </div>
            </section>
          </>
        )}

        {/* CTA Banner */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-2xl bg-[#1a1a1a] p-6"
        >
          <div className="relative z-10">
            <h3 className="text-xl font-semibold text-white mb-2">
              Planning an event?
            </h3>
            <p className="text-white/60 mb-4 text-sm">
              Find the best service providers for your special day.
            </p>
            <Link
              to={createPageUrl('Explore')}
              className="inline-flex items-center gap-2 bg-white text-[#1a1a1a] font-medium px-5 py-2.5 rounded-full hover:bg-stone-100 transition-colors text-sm"
            >
              Explore
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </motion.div>
      </div>
    </div>
  );
}