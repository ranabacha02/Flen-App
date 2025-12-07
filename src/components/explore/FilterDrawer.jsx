import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { categoryLabels } from '@/components/home/CategoryCard';

const priceRanges = ['$', '$$', '$$$', '$$$$'];

export default function FilterDrawer({ 
  isOpen, 
  onClose, 
  filters, 
  onFiltersChange,
  onApply,
  onClear 
}) {
  const categories = Object.entries(categoryLabels);

  const toggleCategory = (cat) => {
    const current = filters.categories || [];
    const updated = current.includes(cat)
      ? current.filter(c => c !== cat)
      : [...current, cat];
    onFiltersChange({ ...filters, categories: updated });
  };

  const togglePrice = (price) => {
    const current = filters.priceRanges || [];
    const updated = current.includes(price)
      ? current.filter(p => p !== price)
      : [...current, price];
    onFiltersChange({ ...filters, priceRanges: updated });
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
          />

          {/* Drawer */}
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="fixed bottom-0 left-0 right-0 bg-white rounded-t-3xl z-50 max-h-[85vh] overflow-hidden shadow-2xl"
          >
            {/* Handle */}
            <div className="flex justify-center pt-3 pb-2">
              <div className="w-12 h-1.5 bg-stone-300 rounded-full" />
            </div>

            {/* Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
              <h2 className="text-xl font-bold text-[#1a1a1a]">Filters</h2>
              <button
                onClick={onClose}
                className="w-10 h-10 rounded-full bg-stone-100 flex items-center justify-center text-stone-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="overflow-y-auto p-6 space-y-8" style={{ maxHeight: 'calc(85vh - 180px)' }}>
              {/* Categories */}
              <div>
                <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-4">
                  Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categories.map(([key, label]) => (
                    <button
                      key={key}
                      onClick={() => toggleCategory(key)}
                      className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                        (filters.categories || []).includes(key)
                          ? 'bg-[#1a1a1a] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-4">
                  Price Range
                </h3>
                <div className="flex gap-3">
                  {priceRanges.map((price) => (
                    <button
                      key={price}
                      onClick={() => togglePrice(price)}
                      className={`flex-1 py-3 rounded-2xl text-sm font-semibold transition-all ${
                        (filters.priceRanges || []).includes(price)
                          ? 'bg-[#1a1a1a] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {price}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rating */}
              <div>
                <h3 className="text-xs font-semibold text-stone-500 uppercase tracking-wider mb-4">
                  Minimum Rating
                </h3>
                <div className="flex gap-2">
                  {[4.5, 4.0, 3.5, 3.0].map((rating) => (
                    <button
                      key={rating}
                      onClick={() => onFiltersChange({ ...filters, minRating: rating })}
                      className={`flex-1 py-3 rounded-2xl text-sm font-medium transition-all ${
                        filters.minRating === rating
                          ? 'bg-[#1a1a1a] text-white'
                          : 'bg-stone-100 text-stone-600 hover:bg-stone-200'
                      }`}
                    >
                      {rating}+ ★
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-6 border-t border-stone-100 bg-white flex gap-4">
              <Button
                variant="outline"
                onClick={onClear}
                className="flex-1 py-6 rounded-2xl text-base"
              >
                Clear All
              </Button>
              <Button
                onClick={onApply}
                className="flex-1 py-6 rounded-2xl text-base bg-[#1a1a1a] hover:bg-[#2a2a2a] text-white"
              >
                Show Results
              </Button>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}