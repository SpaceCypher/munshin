'use client';

import { ShieldCheck, Zap, Layers, Chrome, Maximize2 } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';

export default function MarketingSite() {
  return (
    <div className="min-h-screen selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 py-8 px-12 flex items-center justify-between z-50">
        <div className="flex items-center gap-2">
          <div className="w-[22px] h-[22px] bg-[#C8834A] rounded-[6px] flex items-center justify-center p-[4px]">
            <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none">
              <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
              <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" strokeWidth="10" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" strokeWidth="8" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-semibold text-[13px] text-[#3D2B1F] tracking-tight">Munshin</span>
        </div>
        <div className="hidden md:flex gap-8 text-[11px] font-medium uppercase tracking-[0.08em] text-[#8C7A6B]">
          <span className="cursor-pointer hover:text-[#C8834A] transition-colors">How it works</span>
          <span className="cursor-pointer hover:text-[#C8834A] transition-colors">Privacy</span>
          <span className="cursor-pointer hover:text-[#C8834A] transition-colors">Changelog</span>
          <Link href="/popup" className="text-[#C8834A] hover:opacity-80 transition-opacity">
            Popup Demo
          </Link>
        </div>
      </nav>

      <main className="pt-32 pb-20 px-12 max-w-7xl mx-auto">
        {/* Hero Section */}
        <section className="text-center md:text-left flex flex-col items-center md:items-start justify-center py-20 max-w-3xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-block px-3 py-1 rounded-full bg-[#E8A96A20] text-[#C8834A] text-[10px] font-semibold uppercase tracking-wider mb-6">
              For professionals & deep workers
            </div>
            <h1 className="text-[48px] md:text-[64px] font-semibold text-[#3D2B1F] tracking-tight leading-[1.05] mb-8">
              Munshin<br className="hidden md:block"/> — Flow State by Design.
            </h1>
            <p className="text-[18px] text-[#8C7A6B] max-w-xl mb-12 leading-relaxed">
              A Chrome extension that temporarily hides distracting tabs so you can reach the &ldquo;No Mind&rdquo; state. When you&apos;re done, everything comes back exactly as you left it.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
              <a href="#" className="w-full sm:w-auto bg-[#C8834A] text-white px-8 py-3 rounded-[9px] text-[14px] font-medium hover:bg-opacity-90 transition-all flex items-center justify-center gap-2 border-none">
                <Chrome className="w-4 h-4" />
                Add to Browser
              </a>
              <span className="text-[11px] text-[#B5A090]">
                Free and privacy-first. Always.
              </span>
            </div>
          </motion.div>
        </section>

        {/* Features / Value Props */}
        <section className="py-20">
          <div className="grid md:grid-cols-3 gap-8">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="flex flex-col items-start bg-[rgba(251,248,243,0.72)] border border-[rgba(120,80,50,0.12)] p-8 rounded-[18px]"
            >
              <div className="w-10 h-10 bg-[#E8A96A20] text-[#C8834A] rounded-xl flex items-center justify-center mb-6">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-medium text-[#3D2B1F] mb-3">Distraction Free</h3>
              <p className="text-[14px] text-[#8C7A6B] leading-relaxed">
                Select only the resources you need for your current task. We securely hide the rest out of sight.
              </p>
            </motion.div>
            
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="flex flex-col items-start bg-[rgba(251,248,243,0.72)] border border-[rgba(120,80,50,0.12)] p-8 rounded-[18px]"
            >
              <div className="w-10 h-10 bg-[#E8A96A20] text-[#C8834A] rounded-xl flex items-center justify-center mb-6">
                <Zap className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-medium text-[#3D2B1F] mb-3">Instant Context Switching</h3>
              <p className="text-[14px] text-[#8C7A6B] leading-relaxed">
                Ending a focus session instantly restores your workspace. Switch between intense work and research fluidly.
              </p>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col items-start bg-[rgba(251,248,243,0.72)] border border-[rgba(120,80,50,0.12)] p-8 rounded-[18px]"
            >
              <div className="w-10 h-10 bg-[#E8A96A20] text-[#C8834A] rounded-xl flex items-center justify-center mb-6">
                <Layers className="w-5 h-5" />
              </div>
              <h3 className="text-[16px] font-medium text-[#3D2B1F] mb-3">Minimal Mental Load</h3>
              <p className="text-[14px] text-[#8C7A6B] leading-relaxed">
                Stop worrying about losing your place. Everything is exactly where you left it, guaranteed.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Full Tab & Ambient Demo Links */}
        <section className="py-20 mt-10 p-12 bg-white/50 border border-[rgba(120,80,50,0.12)] rounded-[24px] text-center relative flex flex-col items-center">
          <div className="max-w-2xl mx-auto relative z-10">
            <h2 className="text-3xl md:text-[40px] font-medium mb-6 text-[#3D2B1F] tracking-tight">Experience the screens.</h2>
            <p className="text-[#8C7A6B] mb-10 text-[16px]">
              Explore the rest of the 18 surfaces designed for this application.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/popup" className="bg-[#C8834A] text-white px-8 py-3 rounded-[9px] text-[14px] font-medium hover:bg-opacity-90 transition-all inline-flex items-center gap-2 border-none">
                <Maximize2 className="w-4 h-4" />
                Extension Popup UI
              </Link>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[rgba(120,80,50,0.12)] py-10 px-12 mt-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-[13px] font-medium text-[#3D2B1F]">
            <div className="w-[18px] h-[18px] bg-[#C8834A] rounded-[6px] flex items-center justify-center p-[3px]">
            <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none">
                <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
                <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" strokeWidth="10" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" strokeWidth="8" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            </div>
            Munshin
          </div>
          <p className="text-[#B5A090] text-[11px] uppercase tracking-wider">
            © {new Date().getFullYear()} Munshin. A Flow State project.
          </p>
        </div>
      </footer>
    </div>
  );
}
