import React from 'react';
import { motion } from 'framer-motion';

export default function SplashScreen({ onComplete }) {
  return (
    <motion.div
      className="fixed inset-0 bg-[#1a1a1a] flex items-center justify-center z-[100]"
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ delay: 1.5, duration: 0.5 }}
      onAnimationComplete={onComplete}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="text-center"
      >
        <h1 className="text-5xl font-bold text-white tracking-tight">
          Flen
        </h1>
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: 60 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="h-0.5 bg-white/30 mx-auto mt-3"
        />
      </motion.div>
    </motion.div>
  );
}