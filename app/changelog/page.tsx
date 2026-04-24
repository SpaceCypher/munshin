'use client';

import Link from 'next/link';
import { motion } from 'motion/react';

export default function ChangelogPage() {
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
          <h1 className="text-[40px] font-semibold tracking-tight mb-12">Changelog</h1>

          <div className="space-y-12">
            <section className="relative pl-6 border-l-2 border-[#E8A96A50]">
              <div className="absolute w-3 h-3 bg-[#C8834A] rounded-full -left-[7px] top-1"></div>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-1">Version 1.1.0</h2>
              <p className="text-[13px] text-[#8C7A6B] mb-4">April 25, 2026</p>
              <ul className="list-disc pl-4 text-[15px] text-[#8C7A6B] space-y-2">
                <li>Added History, Templates, and Settings tabs to the popup.</li>
                <li>Live countdown timer now updates accurately per second.</li>
                <li>Expanded the default blocklist to include Instagram and YouTube.</li>
              </ul>
            </section>
            
            <section className="relative pl-6 border-l-2 border-[#E8A96A50]">
              <div className="absolute w-3 h-3 bg-[#E8A96A50] rounded-full -left-[7px] top-1"></div>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-1">Version 1.0.0</h2>
              <p className="text-[13px] text-[#8C7A6B] mb-4">April 24, 2026</p>
              <ul className="list-disc pl-4 text-[15px] text-[#8C7A6B] space-y-2">
                <li>Initial release of Munshin.</li>
                <li>Core Tab Picker and Session Restoration flows.</li>
                <li>Interceptor page implementation.</li>
              </ul>
            </section>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
