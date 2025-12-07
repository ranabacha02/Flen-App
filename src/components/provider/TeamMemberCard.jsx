import React from 'react';
import { motion } from 'framer-motion';
import { User, Star, Sparkles } from 'lucide-react';

export default function TeamMemberCard({ member, selected, onSelect }) {
  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => member.is_available && onSelect(member)}
      disabled={!member.is_available}
      className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
        selected?.id === member.id
          ? 'border-rose-500 bg-rose-50 dark:bg-rose-900/20'
          : member.is_available
          ? 'border-stone-200 dark:border-stone-700 hover:border-stone-300 dark:hover:border-stone-600'
          : 'border-stone-200 dark:border-stone-700 opacity-50'
      }`}
    >
      <div className="flex items-start gap-3">
        <div className="relative flex-shrink-0">
          {member.photo ? (
            <img 
              src={member.photo} 
              alt={member.name}
              className="w-14 h-14 rounded-xl object-cover"
            />
          ) : (
            <div className="w-14 h-14 rounded-xl bg-stone-100 dark:bg-stone-800 flex items-center justify-center">
              <User className="w-6 h-6 text-stone-400" />
            </div>
          )}
          {selected?.id === member.id && (
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-rose-500 flex items-center justify-center">
              <Star className="w-3 h-3 text-white fill-white" />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-stone-900 dark:text-white truncate">
              {member.name}
            </h4>
            {!member.is_available && (
              <span className="text-xs text-stone-500 dark:text-stone-400">(Unavailable)</span>
            )}
          </div>
          {member.role && (
            <p className="text-sm text-stone-600 dark:text-stone-400 mb-2">{member.role}</p>
          )}
          {member.specialties?.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {member.specialties.slice(0, 3).map((specialty, i) => (
                <span
                  key={i}
                  className="inline-flex items-center gap-1 text-xs px-2 py-0.5 bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 rounded-full"
                >
                  <Sparkles className="w-3 h-3" />
                  {specialty}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.button>
  );
}