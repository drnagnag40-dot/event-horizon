import React from 'react';
import { motion } from 'framer-motion';
import { Search, X } from 'lucide-react';

interface ConferenceSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  resultCount: number;
  totalCount: number;
}

export default function ConferenceSearchBar({ 
  value, 
  onChange, 
  resultCount, 
  totalCount 
}: ConferenceSearchBarProps) {
  const handleClear = () => {
    onChange('');
  };

  return (
    <motion.div 
      className="relative z-10 -mt-8 sm:-mt-12 mx-4 sm:mx-6 lg:mx-8 mb-8"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="max-w-2xl mx-auto">
        <div className="relative group">
          {/* Glass background with border */}
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xl rounded-2xl border border-border/50 shadow-2xl" />
          
          {/* Search icon */}
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-foreground transition-colors">
            <Search className="w-5 h-5" />
          </div>
          
          {/* Input field */}
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Search conferences by name, location, specialty..."
            className="relative w-full pl-12 pr-20 py-4 bg-transparent rounded-2xl text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all duration-200"
          />
          
          {/* Clear button */}
          {value && (
            <motion.button
              onClick={handleClear}
              className="absolute right-12 top-1/2 -translate-y-1/2 p-1 text-muted-foreground hover:text-foreground transition-colors"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
            >
              <X className="w-4 h-4" />
            </motion.button>
          )}
          
          {/* Results counter */}
          {value && (
            <motion.div
              className="absolute right-4 top-1/2 -translate-y-1/2 text-sm text-muted-foreground"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {resultCount}/{totalCount}
            </motion.div>
          )}
        </div>
        
        {/* Search hint when empty */}
        {!value && (
          <motion.p 
            className="text-center text-sm text-muted-foreground mt-3"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
          >
            Try searching for "orthodontics", "New York", or "implants"
          </motion.p>
        )}
      </div>
    </motion.div>
  );
}