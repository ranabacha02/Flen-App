import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { 
  Scissors, Sparkles, Camera, Palette, Music, 
  Cake, Flower2, Users, MapPin, Star
} from 'lucide-react';

const iconMap = {
  hairdresser: Scissors,
  nail_technician: Sparkles,
  makeup_artist: Palette,
  dress_designer: Star,
  barber: Scissors,
  spa_facial: Sparkles,
  florist: Flower2,
  photographer: Camera,
  videographer: Camera,
  cake_designer: Cake,
  event_planner: Users,
  dj_entertainment: Music,
  venue: MapPin
};

const categoryLabels = {
  hairdresser: 'Hairdressers',
  nail_technician: 'Nail Artists',
  makeup_artist: 'Makeup Artists',
  dress_designer: 'Dress Designers',
  barber: 'Barbers',
  spa_facial: 'Spa & Facial',
  florist: 'Florists',
  photographer: 'Photographers',
  videographer: 'Videographers',
  cake_designer: 'Cake Designers',
  event_planner: 'Event Planners',
  dj_entertainment: 'DJs & Entertainment',
  venue: 'Venues'
};

const categoryColors = {
  hairdresser: 'from-pink-400 to-rose-500',
  nail_technician: 'from-purple-400 to-violet-500',
  makeup_artist: 'from-amber-400 to-orange-500',
  dress_designer: 'from-blue-400 to-indigo-500',
  barber: 'from-cyan-400 to-teal-500',
  spa_facial: 'from-emerald-400 to-green-500',
  florist: 'from-lime-400 to-green-500',
  photographer: 'from-sky-400 to-blue-500',
  videographer: 'from-violet-400 to-purple-500',
  cake_designer: 'from-rose-400 to-pink-500',
  event_planner: 'from-fuchsia-400 to-pink-500',
  dj_entertainment: 'from-orange-400 to-red-500',
  venue: 'from-indigo-400 to-purple-500'
};

const iconColors = {
  hairdresser: 'text-pink-500',
  nail_technician: 'text-purple-500',
  makeup_artist: 'text-amber-500',
  dress_designer: 'text-blue-500',
  barber: 'text-cyan-500',
  spa_facial: 'text-emerald-500',
  florist: 'text-lime-500',
  photographer: 'text-sky-500',
  videographer: 'text-violet-500',
  cake_designer: 'text-rose-500',
  event_planner: 'text-fuchsia-500',
  dj_entertainment: 'text-orange-500',
  venue: 'text-indigo-500'
};

export default function CategoryCard({ category, count = 0, compact = false }) {
  const Icon = iconMap[category] || Star;
  const label = categoryLabels[category] || category;
  const gradient = categoryColors[category] || 'from-gray-400 to-gray-600';
  const iconColor = iconColors[category] || 'text-stone-600';

  if (compact) {
    return (
      <Link to={createPageUrl('Explore') + `?category=${category}`}>
        <motion.div
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.98 }}
          className="flex flex-col items-center gap-2"
        >
          <div className="w-14 h-14 rounded-2xl bg-white dark:bg-stone-800 shadow-sm flex items-center justify-center hover:shadow-md transition-all border border-stone-100 dark:border-stone-700">
            <Icon className={`w-5 h-5 ${iconColor}`} />
          </div>
          <span className="text-[10px] font-medium text-stone-500 dark:text-stone-400 text-center leading-tight">
            {label}
          </span>
        </motion.div>
      </Link>
    );
  }

  return (
    <Link to={createPageUrl('Explore') + `?category=${category}`}>
      <motion.div
        whileHover={{ scale: 1.02, y: -4 }}
        whileTap={{ scale: 0.98 }}
        className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${gradient} dark:opacity-90 p-6 h-32 shadow-xl dark:shadow-2xl`}
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 dark:bg-white/5 rounded-full -translate-y-8 translate-x-8" />
        <div className="relative z-10 h-full flex flex-col justify-between">
          <Icon className="w-8 h-8 text-white/90" />
          <div>
            <h3 className="text-white font-semibold text-lg">{label}</h3>
            {count > 0 && (
              <p className="text-white/70 dark:text-white/60 text-sm">{count} providers</p>
            )}
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

export { categoryLabels, iconMap, categoryColors };