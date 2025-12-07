import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  ArrowLeft, Star, MapPin, Phone, Instagram, Heart, Share2,
  Clock, DollarSign, ChevronRight, MessageCircle, Users as UsersIcon
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix leaflet marker icon issue
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';

import { categoryLabels } from '@/components/home/CategoryCard';
import PortfolioGallery from '@/components/provider/PortfolioGallery';
import ReviewCard from '@/components/provider/ReviewCard';
import BookingModal from '@/components/provider/BookingModal';
import ReviewSubmitModal from '@/components/provider/ReviewSubmitModal';
import TeamMemberCard from '@/components/provider/TeamMemberCard';

export default function ProviderProfile() {
  const queryClient = useQueryClient();
  const urlParams = new URLSearchParams(window.location.search);
  const providerId = urlParams.get('id');

  const [showBooking, setShowBooking] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {});
  }, []);

  const { data: provider, isLoading } = useQuery({
    queryKey: ['provider', providerId],
    queryFn: async () => {
      const providers = await base44.entities.ServiceProvider.filter({ id: providerId });
      return providers[0];
    },
    enabled: !!providerId,
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', providerId],
    queryFn: () => base44.entities.Review.filter({ provider_id: providerId }, '-created_date'),
    enabled: !!providerId,
  });

  const { data: teamMembers = [] } = useQuery({
    queryKey: ['team', providerId],
    queryFn: () => base44.entities.TeamMember.filter({ provider_id: providerId }),
    enabled: !!providerId,
  });

  const { data: favorites = [] } = useQuery({
    queryKey: ['favorites'],
    queryFn: () => base44.entities.Favorite.list(),
    enabled: !!user,
  });

  const isFavorited = favorites.some(f => f.provider_id === providerId);

  const favoriteMutation = useMutation({
    mutationFn: async () => {
      const existing = favorites.find(f => f.provider_id === providerId);
      if (existing) {
        await base44.entities.Favorite.delete(existing.id);
      } else {
        await base44.entities.Favorite.create({
          provider_id: providerId,
          provider_name: provider.name,
          provider_category: provider.category,
          provider_image: provider.cover_image,
        });
      }
    },
    onSuccess: () => queryClient.invalidateQueries(['favorites']),
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0a0a0a]">
        <Skeleton className="h-72 w-full" />
        <div className="p-6 space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-20 w-full" />
        </div>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="min-h-screen bg-white dark:bg-[#0a0a0a] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Provider not found</h2>
          <Link to={createPageUrl('Explore')} className="text-rose-500 hover:underline">
            Back to explore
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#0a0a0a] pb-32 transition-colors">
      {/* Hero Image */}
      <div className="relative h-72 md:h-96">
        <img
          src={provider.cover_image || 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=800&h=600&fit=crop'}
          alt={provider.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

        {/* Top Navigation */}
        <div className="absolute top-4 left-4 right-4 flex justify-between">
          <Link
            to={createPageUrl('Explore')}
            className="w-10 h-10 rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur flex items-center justify-center shadow-lg text-gray-700 dark:text-white"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div className="flex gap-2">
            <button
              onClick={() => favoriteMutation.mutate()}
              className="w-10 h-10 rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur flex items-center justify-center shadow-lg"
            >
              <Heart className={`w-5 h-5 ${isFavorited ? 'fill-rose-500 text-rose-500' : 'text-gray-700 dark:text-white'}`} />
            </button>
            <button className="w-10 h-10 rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur flex items-center justify-center shadow-lg text-gray-700 dark:text-white">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Price Badge */}
        {provider.price_range && (
          <div className="absolute bottom-4 right-4 px-4 py-2 rounded-full bg-white/90 dark:bg-stone-800/90 backdrop-blur font-semibold text-gray-900 dark:text-white">
            {provider.price_range}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="relative -mt-8 bg-white dark:bg-stone-900 rounded-t-3xl transition-colors">
        <div className="px-6 pt-8">
          {/* Header */}
          <div className="mb-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{provider.name}</h1>
                <p className="text-gray-500 dark:text-stone-400 mt-1">
                  {categoryLabels[provider.category] || provider.category}
                </p>
              </div>
              {provider.rating > 0 && (
                <div className="flex items-center gap-1 px-3 py-1.5 bg-amber-50 dark:bg-amber-900/20 rounded-full">
                  <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
                  <span className="font-semibold text-gray-900 dark:text-amber-400">{provider.rating?.toFixed(1)}</span>
                  <span className="text-gray-500 dark:text-amber-500 text-sm">({provider.review_count || reviews.length})</span>
                </div>
              )}
            </div>

            {/* Location & Contact */}
            <div className="flex flex-wrap gap-4 mt-4">
              <div className="flex items-center gap-2 text-gray-600 dark:text-stone-400">
                <MapPin className="w-4 h-4" />
                <span>{provider.location}</span>
              </div>
              {provider.phone && (
                <a href={`tel:${provider.phone}`} className="flex items-center gap-2 text-gray-600 dark:text-stone-400 hover:text-rose-500">
                  <Phone className="w-4 h-4" />
                  <span>{provider.phone}</span>
                </a>
              )}
              {provider.instagram && (
                <a 
                  href={`https://instagram.com/${provider.instagram.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-gray-600 dark:text-stone-400 hover:text-rose-500"
                >
                  <Instagram className="w-4 h-4" />
                  <span>{provider.instagram}</span>
                </a>
              )}
            </div>
          </div>

          {/* Description */}
          {provider.description && (
            <p className="text-gray-600 dark:text-stone-400 leading-relaxed mb-8">{provider.description}</p>
          )}

          {/* Tabs */}
          <Tabs defaultValue="portfolio" className="w-full">
            <div className="overflow-x-auto scrollbar-hide mb-6">
              <TabsList className="inline-flex gap-3 bg-gray-100 dark:bg-stone-800 rounded-2xl p-1 min-w-full w-max">
                <TabsTrigger value="portfolio" className="rounded-xl py-3 px-6 whitespace-nowrap flex-shrink-0 text-center">
                  Portfolio
                </TabsTrigger>
                <TabsTrigger value="services" className="rounded-xl py-3 px-6 whitespace-nowrap flex-shrink-0 text-center">
                  Services
                </TabsTrigger>
                <TabsTrigger value="team" className="rounded-xl py-3 px-6 whitespace-nowrap flex-shrink-0 text-center">
                  Team
                </TabsTrigger>
                <TabsTrigger value="about" className="rounded-xl py-3 px-6 whitespace-nowrap flex-shrink-0 text-center">
                  About
                </TabsTrigger>
                <TabsTrigger value="reviews" className="rounded-xl py-3 px-6 whitespace-nowrap flex-shrink-0 text-center">
                  Reviews
                </TabsTrigger>
              </TabsList>
            </div>

            <TabsContent value="portfolio" className="mt-0">
              {provider.portfolio_images?.length > 0 ? (
                <PortfolioGallery images={provider.portfolio_images} />
              ) : (
                <div className="text-center py-12 text-gray-500 dark:text-stone-400">
                  No portfolio images yet
                </div>
              )}
            </TabsContent>

            <TabsContent value="services" className="mt-0">
              {provider.services_offered?.length > 0 ? (
                <div className="space-y-3">
                  {provider.services_offered.map((service, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 bg-gray-50 dark:bg-stone-800 rounded-2xl"
                    >
                      <div>
                        <h4 className="font-medium text-gray-900 dark:text-white">{service.name}</h4>
                        {service.duration && (
                          <p className="text-sm text-gray-500 dark:text-stone-400 flex items-center gap-1 mt-1">
                            <Clock className="w-3.5 h-3.5" />
                            {service.duration}
                          </p>
                        )}
                      </div>
                      {service.price && (
                        <span className="font-semibold text-gray-900 dark:text-white">${service.price}</span>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 dark:text-stone-400">
                  Contact for pricing information
                </div>
              )}
            </TabsContent>

            <TabsContent value="team" className="mt-0">
              {teamMembers.length > 0 ? (
                <div className="space-y-3">
                  {teamMembers.map((member) => (
                    <TeamMemberCard 
                      key={member.id} 
                      member={member}
                      selected={null}
                      onSelect={() => {}}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 dark:text-stone-400">
                  <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                  <p>No team members listed yet</p>
                </div>
              )}
            </TabsContent>

            <TabsContent value="about" className="mt-0 space-y-6">
              {/* Opening Hours */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Opening Hours</h3>
                {provider.opening_hours ? (
                  <div className="space-y-2">
                    {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map(day => (
                      <div key={day} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-stone-800 rounded-xl">
                        <span className="font-medium text-gray-900 dark:text-white capitalize">{day}</span>
                        <span className="text-gray-600 dark:text-stone-400">
                          {provider.opening_hours[day] || 'Closed'}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500 dark:text-stone-400">
                    <Clock className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Opening hours not set</p>
                  </div>
                )}
              </div>

              {/* Location Map */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">Location</h3>
                {provider.latitude && provider.longitude && 
                 parseFloat(provider.latitude) !== 0 && parseFloat(provider.longitude) !== 0 ? (
                  <div className="rounded-2xl overflow-hidden border border-stone-200 dark:border-stone-700 h-80">
                    <MapContainer
                      center={[parseFloat(provider.latitude), parseFloat(provider.longitude)]}
                      zoom={15}
                      style={{ height: '100%', width: '100%' }}
                      scrollWheelZoom={false}
                    >
                      <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      />
                      <Marker position={[parseFloat(provider.latitude), parseFloat(provider.longitude)]}>
                        <Popup>{provider.name}</Popup>
                      </Marker>
                    </MapContainer>
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500 dark:text-stone-400">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Location map not available</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="reviews" className="mt-0">
              <Button
                onClick={() => setShowReviewModal(true)}
                className="w-full mb-4 py-6 rounded-2xl bg-rose-500 hover:bg-rose-600"
              >
                Write a Review
              </Button>
              {reviews.length > 0 ? (
                <div className="space-y-4">
                  {reviews.map((review) => (
                    <ReviewCard key={review.id} review={review} />
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500 dark:text-stone-400">
                  No reviews yet. Be the first to review!
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Fixed Bottom CTA */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-stone-900 border-t dark:border-stone-800 p-4 safe-area-bottom transition-colors">
        <div className="max-w-lg mx-auto flex gap-3">
          {provider.phone && (
            <a
              href={`tel:${provider.phone}`}
              className="flex-1 py-4 rounded-2xl border border-gray-200 dark:border-stone-700 flex items-center justify-center gap-2 font-medium hover:bg-gray-50 dark:hover:bg-stone-800 transition-colors text-gray-900 dark:text-white"
            >
              <Phone className="w-5 h-5" />
              Call
            </a>
          )}
          <Button
            onClick={() => setShowBooking(true)}
            className="flex-[2] py-7 rounded-2xl bg-rose-500 hover:bg-rose-600 text-base font-semibold"
          >
            Book Now
          </Button>
        </div>
      </div>

      {/* Booking Modal */}
      <BookingModal
        isOpen={showBooking}
        onClose={() => setShowBooking(false)}
        provider={provider}
        teamMembers={teamMembers}
        onSuccess={() => queryClient.invalidateQueries(['bookings'])}
      />

      {/* Review Modal */}
      <ReviewSubmitModal
        isOpen={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        provider={provider}
        onSuccess={() => queryClient.invalidateQueries(['reviews', providerId])}
      />
    </div>
  );
}