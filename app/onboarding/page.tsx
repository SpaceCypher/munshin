'use client';

import { motion } from 'motion/react';
import { Layers, Lock, RotateCcw } from 'lucide-react';
import Link from 'next/link';

export default function OnboardingPage() {
  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#3D2B1F] flex flex-col items-center justify-center p-6 selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-2xl bg-white border border-[rgba(120,80,50,0.12)] rounded-[18px] p-10 md:p-14 shadow-sm"
      >
        <div className="flex items-center gap-2 mb-8">
          <div className="w-[24px] h-[24px] bg-[#C8834A] rounded-[6px] flex items-center justify-center p-[5px]">
            <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none">
              <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
              <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" strokeWidth="10" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" strokeWidth="8" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-[15px] tracking-tight">Munshin</span>
        </div>

        <h1 className="text-[32px] md:text-[40px] font-semibold tracking-tight mb-4 leading-[1.1]">
          Focus on what matters. <br /> We'll hold the rest.
        </h1>
        <p className="text-[16px] text-[#8C7A6B] mb-12">
          Munshin helps you eliminate tab clutter without losing your place.
        </p>

        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="flex flex-col gap-3">
            <div className="w-8 h-8 bg-[#E8A96A20] text-[#C8834A] rounded-[8px] flex items-center justify-center">
              <Layers className="w-4 h-4" />
            </div>
            <h3 className="text-[14px] font-medium text-[#3D2B1F]">1. Pick</h3>
            <p className="text-[13px] text-[#8C7A6B] leading-relaxed">
              Select only the tabs you need for your current task.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-8 h-8 bg-[#E8A96A20] text-[#C8834A] rounded-[8px] flex items-center justify-center">
              <Lock className="w-4 h-4" />
            </div>
            <h3 className="text-[14px] font-medium text-[#3D2B1F]">2. Lock In</h3>
            <p className="text-[13px] text-[#8C7A6B] leading-relaxed">
              We securely hide everything else and start a deep work timer.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <div className="w-8 h-8 bg-[#E8A96A20] text-[#C8834A] rounded-[8px] flex items-center justify-center">
              <RotateCcw className="w-4 h-4" />
            </div>
            <h3 className="text-[14px] font-medium text-[#3D2B1F]">3. Restore</h3>
            <p className="text-[13px] text-[#8C7A6B] leading-relaxed">
              When the timer ends, your tabs come back exactly as they were.
            </p>
          </div>
        </div>

        <div className="bg-[#F0E9DC]/60 rounded-[12px] p-6 border border-[rgba(120,80,50,0.12)] mb-8">
          <h4 className="text-[14px] font-medium text-[#3D2B1F] mb-2">Permissions required</h4>
          <p className="text-[13px] text-[#8C7A6B] mb-4 leading-relaxed">
            To make this work, Munshin needs access to:
          </p>
          <ul className="text-[12px] text-[#8C7A6B] space-y-2 mb-6">
            <li className="flex gap-2">
              <span className="text-[#C8834A]">•</span> 
              <span><strong>Tabs & Storage:</strong> To save your URLs locally and close/reopen them. We never send this data anywhere.</span>
            </li>
            <li className="flex gap-2">
              <span className="text-[#C8834A]">•</span> 
              <span><strong>Site Blocking:</strong> To intercept distracting sites while you are in an active session.</span>
            </li>
          </ul>
          
          <button className="w-full sm:w-auto bg-[#C8834A] text-white px-6 py-2.5 rounded-[9px] text-[13px] font-medium hover:bg-opacity-90 transition-all border-none">
            Grant Permissions
          </button>
        </div>

        <div className="text-center">
          <Link href="/popup" className="text-[13px] text-[#C8834A] font-medium hover:underline">
            Start your first session →
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
