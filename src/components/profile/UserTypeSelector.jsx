import React from 'react';
import { motion } from 'framer-motion';
import { User, Briefcase, Check } from 'lucide-react';

export default function UserTypeSelector({ value, onChange, disabled = false }) {
  const options = [
    {
      value: 'customer',
      label: 'Customer',
      description: 'Book services for your events',
      icon: User,
    },
    {
      value: 'provider',
      label: 'Service Provider',
      description: 'Offer your services on Flen',
      icon: Briefcase,
    },
  ];

  return (
    <div className="space-y-3">
      {options.map((option) => {
        const isSelected = value === option.value;
        const Icon = option.icon;

        return (
          <motion.button
            key={option.value}
            whileHover={{ scale: disabled ? 1 : 1.01 }}
            whileTap={{ scale: disabled ? 1 : 0.99 }}
            onClick={() => !disabled && onChange(option.value)}
            disabled={disabled}
            className={`w-full p-4 rounded-2xl border-2 text-left transition-all ${
              isSelected
                ? 'border-rose-500 bg-rose-50'
                : 'border-gray-200 bg-white hover:border-gray-300'
            } ${disabled ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'}`}
          >
            <div className="flex items-center gap-4">
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center ${
                  isSelected ? 'bg-rose-500 text-white' : 'bg-gray-100 text-gray-500'
                }`}
              >
                <Icon className="w-6 h-6" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900">{option.label}</h3>
                <p className="text-sm text-gray-500">{option.description}</p>
              </div>
              {isSelected && (
                <div className="w-6 h-6 rounded-full bg-rose-500 flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
              )}
            </div>
          </motion.button>
        );
      })}
    </div>
  );
}