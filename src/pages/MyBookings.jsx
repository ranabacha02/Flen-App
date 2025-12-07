import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import {
  Calendar, Clock, MapPin, Phone, X, Check, AlertCircle,
  ChevronRight, CalendarDays, Inbox
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { format, parseISO, isAfter, isBefore } from 'date-fns';

const statusConfig = {
  pending: {
    label: 'Pending',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    icon: Clock,
  },
  confirmed: {
    label: 'Confirmed',
    color: 'bg-green-100 text-green-700 border-green-200',
    icon: Check,
  },
  completed: {
    label: 'Completed',
    color: 'bg-gray-100 text-gray-700 border-gray-200',
    icon: Check,
  },
  cancelled: {
    label: 'Cancelled',
    color: 'bg-red-100 text-red-700 border-red-200',
    icon: X,
  },
};

function BookingCard({ booking, onCancel }) {
  const config = statusConfig[booking.status] || statusConfig.pending;
  const StatusIcon = config.icon;
  const eventDate = booking.event_date ? parseISO(booking.event_date) : null;
  const isPast = eventDate && isBefore(eventDate, new Date());

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="bg-white dark:bg-stone-900 rounded-2xl shadow-sm border border-gray-100 dark:border-stone-800 overflow-hidden"
    >
      <div className="p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1 min-w-0">
            <Link
              to={createPageUrl('ProviderProfile') + `?id=${booking.provider_id}`}
              className="font-semibold text-gray-900 dark:text-white hover:text-rose-500 transition-colors"
            >
              {booking.provider_name}
            </Link>
            <p className="text-sm text-gray-500 dark:text-stone-400 mt-0.5">{booking.service_name}</p>
          </div>
          <Badge variant="outline" className={`${config.color} border shrink-0`}>
            <StatusIcon className="w-3 h-3 mr-1" />
            {config.label}
          </Badge>
        </div>

        <div className="mt-4 space-y-2">
          {eventDate && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Calendar className="w-4 h-4 text-gray-400" />
              <span>{format(eventDate, 'EEEE, MMMM d, yyyy')}</span>
            </div>
          )}
          {booking.event_time && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-4 h-4 text-gray-400" />
              <span>{booking.event_time}</span>
            </div>
          )}
          {booking.event_type && (
            <div className="flex items-center gap-2 text-sm">
              <span className="px-2 py-0.5 bg-rose-50 text-rose-600 rounded-full text-xs font-medium">
                {booking.event_type}
              </span>
            </div>
          )}
        </div>

        {booking.status === 'pending' && !isPast && (
          <div className="mt-4 pt-4 border-t flex gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCancel(booking)}
              className="flex-1 rounded-xl text-red-500 border-red-200 hover:bg-red-50"
            >
              Cancel Request
            </Button>
          </div>
        )}
      </div>
    </motion.div>
  );
}

export default function MyBookings() {
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState('upcoming');

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['my-bookings'],
    queryFn: () => base44.entities.Booking.list('-created_date'),
  });

  const cancelMutation = useMutation({
    mutationFn: (booking) => base44.entities.Booking.update(booking.id, { status: 'cancelled' }),
    onSuccess: () => queryClient.invalidateQueries(['my-bookings']),
  });

  const now = new Date();
  const upcomingBookings = bookings.filter(
    (b) => b.event_date && isAfter(parseISO(b.event_date), now) && b.status !== 'cancelled'
  );
  const pastBookings = bookings.filter(
    (b) => !b.event_date || isBefore(parseISO(b.event_date), now) || b.status === 'cancelled'
  );

  const EmptyState = ({ title, description }) => (
    <div className="text-center py-16">
      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-gray-100 flex items-center justify-center">
        <Inbox className="w-7 h-7 text-gray-400" />
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">{title}</h3>
      <p className="text-gray-500 mb-6">{description}</p>
      <Link to={createPageUrl('Explore')}>
        <Button className="rounded-full px-6 bg-rose-500 hover:bg-rose-600">
          Explore Services
        </Button>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0a0a0a] transition-colors">
      {/* Header */}
      <div className="bg-white dark:bg-stone-900 border-b dark:border-stone-800 sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Bookings</h1>
          <p className="text-gray-500 dark:text-stone-400 mt-1">Track your appointments and requests</p>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 py-6">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="w-full bg-gray-100 dark:bg-stone-800 rounded-2xl p-1 mb-6">
            <TabsTrigger value="upcoming" className="flex-1 rounded-xl py-3">
              Upcoming ({upcomingBookings.length})
            </TabsTrigger>
            <TabsTrigger value="past" className="flex-1 rounded-xl py-3">
              Past ({pastBookings.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="upcoming" className="mt-0">
            <AnimatePresence mode="popLayout">
              {upcomingBookings.length > 0 ? (
                <div className="space-y-4">
                  {upcomingBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onCancel={cancelMutation.mutate}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No upcoming bookings"
                  description="Your future appointments will appear here"
                />
              )}
            </AnimatePresence>
          </TabsContent>

          <TabsContent value="past" className="mt-0">
            <AnimatePresence mode="popLayout">
              {pastBookings.length > 0 ? (
                <div className="space-y-4">
                  {pastBookings.map((booking) => (
                    <BookingCard
                      key={booking.id}
                      booking={booking}
                      onCancel={cancelMutation.mutate}
                    />
                  ))}
                </div>
              ) : (
                <EmptyState
                  title="No past bookings"
                  description="Your booking history will appear here"
                />
              )}
            </AnimatePresence>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}