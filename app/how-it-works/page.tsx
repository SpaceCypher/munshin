'use client';

import Link from 'next/link';
import { motion } from 'motion/react';

export default function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-[#FBF8F3] text-[#3D2B1F] selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <nav className="py-8 px-12 flex items-center justify-between z-50">
        <Link href="/" className="flex items-center gap-2">
          <div className="w-[22px] h-[22px] bg-[#C8834A] rounded-[6px] flex items-center justify-center p-[4px]">
            <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none">
                <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
                <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" strokeWidth="10" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" strokeWidth="8" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-[13px] text-[#3D2B1F] tracking-tight">Munshin</span>
        </Link>
      </nav>

      <main className="pt-10 pb-20 px-6 max-w-3xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h1 className="text-[40px] font-semibold tracking-tight mb-4">How It Works</h1>
          <p className="text-[20px] text-[#8C7A6B] font-medium mb-12">
            The psychology of deep work, applied to your browser.
          </p>

          <div className="space-y-10">
            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">1. Pick what you need</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                Instead of trying to block the entire internet, you start by explicitly selecting the tabs you need for your current task. This is the Principle of Least Privilege applied to human attention.
              </p>
            </section>
            
            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">2. Lock in</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                When you click "Lock In", Munshin takes all unselected tabs, saves them to your local storage, and closes them. It also engages the blocklist to prevent you from opening new distracting sites. 
              </p>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">3. Urge Surfing</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                If you habitually open Reddit or Twitter out of boredom, you'll be greeted by the Interceptor Page. It doesn't yell at you; it simply asks: <em>"Are you stuck, or just bored?"</em> This small friction is usually enough to break the loop.
              </p>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">4. Restore</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                When your timer ends, your saved tabs are instantly reopened exactly as you left them. You haven't lost your place in your research or your reading list.
              </p>
            </section>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
