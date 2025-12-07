import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, SlidersHorizontal } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';

export default function SearchHeader({ onSearch, showFilters = false, onFilterClick }) {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(createPageUrl('Explore') + `?search=${encodeURIComponent(query)}`);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      className="relative"
    >
      <form onSubmit={handleSearch} className="relative">
        <div className="relative flex items-center">
          <Search className="absolute left-4 w-5 h-5 text-gray-400 pointer-events-none" />
          <Input
            type="text"
            placeholder="Search photographers, makeup artists..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 pr-14 py-6 text-base rounded-2xl border-gray-200 bg-white shadow-sm focus:ring-2 focus:ring-rose-200 focus:border-rose-300 transition-all"
          />
          {showFilters && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={onFilterClick}
              className="absolute right-2 w-10 h-10 rounded-xl hover:bg-gray-100"
            >
              <SlidersHorizontal className="w-5 h-5 text-gray-500" />
            </Button>
          )}
        </div>
      </form>
    </motion.div>
  );
}