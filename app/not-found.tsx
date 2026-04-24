'use client';

import Link from 'next/link';
import { motion } from 'motion/react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-[#3D2B1F]/90 flex items-center justify-center p-6 selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center text-center"
      >
        <h1 className="text-[120px] font-bold text-[rgba(251,248,243,0.1)] tracking-tighter leading-none mb-6">
          404
        </h1>
        
        <h2 className="text-[28px] font-semibold text-[#FBF8F3] tracking-tight mb-3">
          This page is outside your session.
        </h2>
        <p className="text-[16px] text-[#B5A090] mb-10">
          It doesn't exist — but your focus does.
        </p>

        <Link 
          href="/" 
          className="text-[13px] text-[#E8A96A] font-medium hover:text-[#C8834A] transition-colors flex items-center gap-2"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="19" y1="12" x2="5" y2="12"></line>
            <polyline points="12 19 5 12 12 5"></polyline>
          </svg>
          Back to homepage
        </Link>
      </motion.div>
    </div>
  );
}
