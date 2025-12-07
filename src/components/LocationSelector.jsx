import React, { useState, useEffect } from 'react';
import { MapPin, Loader2, Navigation } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export default function LocationSelector({ onLocationChange, initialLocation }) {
  const [location, setLocation] = useState(initialLocation || '');
  const [loading, setLoading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser');
      return;
    }

    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
          );
          const data = await response.json();
          const city = data.address?.city || data.address?.town || data.address?.village || 'Unknown';
          const country = data.address?.country || '';
          const detectedLocation = `${city}${country ? ', ' + country : ''}`;
          
          setLocation(detectedLocation);
          onLocationChange?.(detectedLocation);
        } catch (error) {
          alert('Failed to detect location');
        } finally {
          setIsDetecting(false);
        }
      },
      () => {
        alert('Unable to retrieve your location');
        setIsDetecting(false);
      }
    );
  };

  return (
    <div className="flex gap-2">
      <div className="relative flex-1">
        <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-stone-400" />
        <Input
          placeholder="Enter your location..."
          value={location}
          onChange={(e) => {
            setLocation(e.target.value);
            onLocationChange?.(e.target.value);
          }}
          className="w-full pl-12 pr-4 py-6 text-base rounded-2xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white placeholder:text-stone-400 dark:placeholder:text-stone-500 shadow-sm focus:ring-2 focus:ring-stone-200 dark:focus:ring-stone-700"
        />
      </div>
      <Button
        type="button"
        variant="outline"
        onClick={detectLocation}
        disabled={isDetecting}
        className="px-4 rounded-2xl bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-[#1a1a1a] dark:text-white hover:bg-stone-50 dark:hover:bg-stone-700 shadow-sm h-auto"
      >
        {isDetecting ? (
          <Loader2 className="w-5 h-5 animate-spin" />
        ) : (
          <Navigation className="w-5 h-5" />
        )}
      </Button>
    </div>
  );
}