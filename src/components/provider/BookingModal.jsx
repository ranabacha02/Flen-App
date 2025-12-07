import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, Clock, MessageSquare, User, Phone, Check, Users as UsersIcon, Info, Bell, Star } from 'lucide-react';
import TeamMemberCard from './TeamMemberCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { base44 } from '@/api/base44Client';
import { format } from 'date-fns';

export default function BookingModal({ isOpen, onClose, provider, teamMembers = [], onSuccess }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedTeamMember, setSelectedTeamMember] = useState(null);
  const [formData, setFormData] = useState({
    service_name: '',
    event_date: '',
    event_time: '',
    event_type: '',
    guest_count: '1',
    client_name: '',
    client_phone: '',
    special_requirements: '',
    notes: '',
    team_member_id: '',
    team_member_name: '',
  });

  useEffect(() => {
    const loadUserInfo = async () => {
      try {
        const user = await base44.auth.me();
        setFormData(prev => ({
          ...prev,
          client_name: user.full_name || '',
          client_phone: user.phone || '',
        }));
      } catch (e) {}
    };
    if (isOpen) {
      loadUserInfo();
      setSelectedTeamMember(null);
      setStep(1);
    }
  }, [isOpen]);

  const handleSubmit = async () => {
    setLoading(true);
    
    const pointsEarned = 10;
    await base44.entities.Booking.create({
      ...formData,
      provider_id: provider.id,
      provider_name: provider.name,
      status: 'pending',
      points_earned: pointsEarned,
      team_member_id: formData.team_member_id,
      team_member_name: formData.team_member_name,
    });

    try {
      const user = await base44.auth.me();
      const currentPoints = user.points || 0;
      const totalEarned = user.total_points_earned || 0;
      
      await base44.auth.updateMe({
        points: currentPoints + pointsEarned,
        total_points_earned: totalEarned + pointsEarned,
      });

      await base44.entities.PointsTransaction.create({
        points: pointsEarned,
        type: 'earned',
        description: `Booking with ${provider.name}`,
        provider_name: provider.name,
      });
    } catch (e) {}

    setLoading(false);
    setStep(4);
    onSuccess?.();
  };

  const serviceStep = 2;
  const contactStep = 3;
  
  const isServiceStepValid = formData.service_name && formData.event_date && formData.event_time && formData.event_type && formData.guest_count;
  const isContactStepValid = formData.client_name && formData.client_phone;

  const guestOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10+'];

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50"
          />

          <motion.div
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            className="fixed bottom-0 left-0 right-0 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-lg md:rounded-2xl bg-white dark:bg-stone-900 rounded-t-3xl z-50 max-h-[90vh] overflow-hidden transition-colors"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-5 border-b border-stone-100 dark:border-stone-800">
              <div>
                <h2 className="text-lg font-semibold text-[#1a1a1a] dark:text-white">Book Appointment</h2>
                <p className="text-sm text-stone-500 dark:text-stone-400">{provider.name}</p>
              </div>
              <button
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-stone-100 dark:bg-stone-800 flex items-center justify-center dark:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Progress */}
            {step < 4 && (
              <div className="flex gap-2 px-5 pt-4">
                {[1, 2, 3].map((s) => (
                  <div
                    key={s}
                    className={`flex-1 h-1 rounded-full transition-colors ${
                      s <= step ? 'bg-[#1a1a1a]' : 'bg-stone-200'
                    }`}
                  />
                ))}
              </div>
            )}

            {/* Content */}
            <div className="p-5 overflow-y-auto" style={{ maxHeight: 'calc(90vh - 180px)' }}>
              {/* Step 1: Team Member Selection */}
              {step === 1 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div>
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 mb-3 block">
                      Who would you like to book with? (Optional)
                    </Label>
                    {teamMembers.length > 0 ? (
                      <div className="space-y-2">
                        {teamMembers.map((member) => (
                          <TeamMemberCard
                            key={member.id}
                            member={member}
                            selected={selectedTeamMember}
                            onSelect={(m) => {
                              setSelectedTeamMember(m);
                              setFormData({
                                ...formData,
                                team_member_id: m.id,
                                team_member_name: m.name,
                              });
                            }}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-8 text-stone-500 dark:text-stone-400">
                        No team members available. You'll be booked with anyone available.
                      </div>
                    )}
                  </div>
                  {teamMembers.length > 0 && selectedTeamMember && (
                    <button
                      onClick={() => {
                        setSelectedTeamMember(null);
                        setFormData({
                          ...formData,
                          team_member_id: '',
                          team_member_name: '',
                        });
                      }}
                      className="text-sm text-stone-500 dark:text-stone-400 hover:text-stone-700 dark:hover:text-stone-300 underline"
                    >
                      Clear selection
                    </button>
                  )}
                </motion.div>
              )}

              {/* Step 2: Service & Date */}
              {step === 2 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300">Service</Label>
                    <Select
                      value={formData.service_name}
                      onValueChange={(v) => setFormData({ ...formData, service_name: v })}
                    >
                      <SelectTrigger className="rounded-xl h-12">
                        <SelectValue placeholder="Select a service" />
                      </SelectTrigger>
                      <SelectContent>
                        {provider.services_offered?.length > 0 ? (
                          provider.services_offered.map((service, i) => (
                            <SelectItem key={i} value={service.name}>
                              {service.name} {service.price && `- $${service.price}`}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem value="consultation">General Consultation</SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300">Event Type</Label>
                    <Select
                      value={formData.event_type}
                      onValueChange={(v) => setFormData({ ...formData, event_type: v })}
                    >
                      <SelectTrigger className="rounded-xl h-12">
                        <SelectValue placeholder="What's the occasion?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="wedding">Wedding</SelectItem>
                        <SelectItem value="engagement">Engagement</SelectItem>
                        <SelectItem value="birthday">Birthday</SelectItem>
                        <SelectItem value="party">Party</SelectItem>
                        <SelectItem value="graduation">Graduation</SelectItem>
                        <SelectItem value="photoshoot">Photoshoot</SelectItem>
                        <SelectItem value="dinner">Dinner</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                      <UsersIcon className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                      Number of Guests
                    </Label>
                    <Select
                      value={formData.guest_count}
                      onValueChange={(v) => setFormData({ ...formData, guest_count: v })}
                    >
                      <SelectTrigger className="rounded-xl h-12">
                        <SelectValue placeholder="How many people?" />
                      </SelectTrigger>
                      <SelectContent>
                        {guestOptions.map((num) => (
                          <SelectItem key={num} value={num}>
                            {num} {num === '1' ? 'person' : 'people'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                        Date
                      </Label>
                      <Input
                        type="date"
                        value={formData.event_date}
                        onChange={(e) => setFormData({ ...formData, event_date: e.target.value })}
                        className="rounded-xl h-12"
                        min={format(new Date(), 'yyyy-MM-dd')}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                        Time
                      </Label>
                      <Input
                        type="time"
                        value={formData.event_time}
                        onChange={(e) => setFormData({ ...formData, event_time: e.target.value })}
                        className="rounded-xl h-12"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300">Special Requirements (Optional)</Label>
                    <Textarea
                      placeholder="Dietary restrictions, accessibility needs, etc..."
                      value={formData.special_requirements}
                      onChange={(e) => setFormData({ ...formData, special_requirements: e.target.value })}
                      className="rounded-xl min-h-[80px] resize-none"
                    />
                  </div>
                </motion.div>
              )}

              {/* Step 3: Contact Info */}
              {step === 3 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                      <User className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                      Your Name
                    </Label>
                    <Input
                      placeholder="Enter your name"
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                      className="rounded-xl h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                      <Phone className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                      Phone Number
                    </Label>
                    <Input
                      placeholder="Enter your phone number"
                      value={formData.client_phone}
                      onChange={(e) => setFormData({ ...formData, client_phone: e.target.value })}
                      className="rounded-xl h-12"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label className="text-sm font-medium text-stone-700 dark:text-stone-300 flex items-center gap-2">
                      <MessageSquare className="w-4 h-4 text-stone-400 dark:text-stone-500" />
                      Additional Notes (Optional)
                    </Label>
                    <Textarea
                      placeholder="Any other details..."
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      className="rounded-xl min-h-[80px] resize-none"
                    />
                  </div>

                  {/* Info notice */}
                  <div className="bg-stone-50 dark:bg-stone-800 rounded-xl p-4 flex gap-3">
                    <Info className="w-5 h-5 text-stone-400 dark:text-stone-500 shrink-0 mt-0.5" />
                    <div className="text-sm text-stone-600 dark:text-stone-300">
                      <p className="font-medium mb-1">How it works</p>
                      <p className="text-stone-500 dark:text-stone-400 text-xs leading-relaxed">
                        Your booking request will be sent to {provider.name}. They will review and confirm your booking. You'll receive a notification once confirmed. If they're currently closed, they'll respond when they reopen.
                      </p>
                    </div>
                  </div>

                  {/* Points Reward Notice */}
                  <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 rounded-xl p-4 flex gap-3 border border-amber-100 dark:border-amber-800">
                    <Star className="w-5 h-5 text-amber-600 dark:text-amber-500 shrink-0 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-amber-900 dark:text-amber-400 mb-1">Earn Rewards</p>
                      <p className="text-amber-700 dark:text-amber-500 text-xs leading-relaxed">
                        You'll earn <span className="font-semibold">10 points</span> when this booking is completed. Keep booking to unlock higher tiers and exclusive rewards!
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Step 4: Success */}
              {step === 4 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-6"
                >
                  <div className="w-16 h-16 mx-auto mb-5 rounded-full bg-green-100 flex items-center justify-center">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-[#1a1a1a] dark:text-white mb-2">Booking Request Sent!</h3>
                  <p className="text-stone-500 dark:text-stone-400 text-sm mb-5 max-w-xs mx-auto">
                    {provider.name} will review your request and confirm shortly. We'll notify you once it's confirmed.
                  </p>
                  
                  <div className="bg-stone-50 dark:bg-stone-800 rounded-xl p-4 mb-5 text-left">
                    <div className="flex items-center gap-2 text-stone-600 dark:text-stone-300 text-sm mb-2">
                      <Bell className="w-4 h-4" />
                      <span className="font-medium">What happens next?</span>
                    </div>
                    <ul className="text-xs text-stone-500 dark:text-stone-400 space-y-1.5 ml-6">
                      <li>• The service provider will receive your request</li>
                      <li>• They'll confirm availability and respond</li>
                      <li>• You'll get a notification when confirmed</li>
                    </ul>
                  </div>

                  <Button onClick={onClose} className="rounded-full px-8 bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white">
                    Done
                  </Button>
                </motion.div>
              )}
            </div>

            {/* Footer */}
            {step < 4 && (
              <div className="p-5 border-t border-stone-100 dark:border-stone-800 flex gap-3">
                {step > 1 && (
                  <Button
                    variant="outline"
                    onClick={() => setStep(step - 1)}
                    className="flex-1 h-12 rounded-xl"
                  >
                    Back
                  </Button>
                )}
                <Button
                  onClick={() => {
                    if (step === contactStep) {
                      handleSubmit();
                    } else {
                      setStep(step + 1);
                    }
                  }}
                  disabled={
                    (step === serviceStep && !isServiceStepValid) || 
                    (step === contactStep && !isContactStepValid) || 
                    loading
                  }
                  className="flex-1 h-12 rounded-xl bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white"
                >
                  {loading ? 'Sending...' : step === contactStep ? 'Book Now' : 'Continue'}
                </Button>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}