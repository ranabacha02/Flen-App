import React from 'react';
import { Trophy, Award, Crown, Star } from 'lucide-react';

const tierConfig = {
  bronze: {
    icon: Award,
    color: 'from-orange-400 to-amber-600',
    text: 'text-amber-700',
    bg: 'bg-amber-100',
    label: 'Bronze',
    minPoints: 0,
  },
  silver: {
    icon: Trophy,
    color: 'from-gray-400 to-gray-600',
    text: 'text-gray-600',
    bg: 'bg-gray-100',
    label: 'Silver',
    minPoints: 100,
  },
  gold: {
    icon: Crown,
    color: 'from-yellow-400 to-yellow-600',
    text: 'text-yellow-600',
    bg: 'bg-yellow-100',
    label: 'Gold',
    minPoints: 500,
  },
  platinum: {
    icon: Star,
    color: 'from-purple-400 to-purple-600',
    text: 'text-purple-600',
    bg: 'bg-purple-100',
    label: 'Platinum',
    minPoints: 1000,
  },
  regular: {
    icon: Award,
    color: 'from-slate-600 to-slate-800',
    text: 'text-slate-700',
    bg: 'bg-slate-100',
    label: 'Regular',
    minPoints: 0,
  },
  pro: {
    icon: Star,
    color: 'from-blue-600 to-cyan-600',
    text: 'text-blue-700',
    bg: 'bg-blue-100',
    label: 'Pro',
    minPoints: 1000,
  },
};

export function getTierFromPoints(points) {
  if (points >= 1000) return 'pro';
  return 'regular';
}

export default function TierBadge({ tier, compact = false, showLabel = true }) {
  const config = tierConfig[tier] || tierConfig.regular;
  const Icon = config.icon;

  if (compact) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${config.bg}`}>
        <Icon className={`w-3.5 h-3.5 ${config.text}`} />
        {showLabel && <span className={`text-xs font-medium ${config.text}`}>{config.label}</span>}
      </div>
    );
  }

  return (
    <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r ${config.color} text-white`}>
      <Icon className="w-5 h-5" />
      <span className="font-semibold">{config.label}</span>
    </div>
  );
}

export { tierConfig };