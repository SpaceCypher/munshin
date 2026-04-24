'use client';

import { motion } from 'motion/react';
import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';

export default function PermissionsErrorPage() {
  return (
    <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center p-6 selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full max-w-md bg-white border border-[rgba(120,80,50,0.12)] rounded-[18px] p-10 shadow-sm flex flex-col items-center text-center"
      >
        <div className="w-16 h-16 bg-[#E8A96A20] text-[#C8834A] rounded-full flex items-center justify-center mb-6">
          <AlertTriangle className="w-8 h-8" />
        </div>
        
        <h1 className="text-[24px] font-semibold text-[#3D2B1F] tracking-tight mb-3">
          Munshin needs permissions to work
        </h1>
        <p className="text-[14px] text-[#8C7A6B] mb-6 leading-relaxed">
          It looks like you denied or revoked necessary permissions. We need access to your active tabs to hide them, and declarative net request to block distracting sites.
        </p>

        <div className="bg-[#F0E9DC40] text-left p-4 rounded-[12px] w-full mb-8 border border-[rgba(120,80,50,0.1)]">
          <h3 className="text-[12px] font-semibold text-[#3D2B1F] uppercase tracking-wider mb-2">How do I know it's safe?</h3>
          <p className="text-[12px] text-[#8C7A6B] leading-relaxed mb-2">
            Munshin operates entirely offline. Your browsing history is never analyzed, sent to a server, or shared. 
          </p>
          <Link href="/privacy" className="text-[12px] text-[#C8834A] hover:underline">Read our Privacy Policy</Link>
        </div>

        <button 
          onClick={() => window.location.href = '/onboarding'}
          className="w-full bg-[#C8834A] text-white py-3 rounded-[9px] text-[13px] font-medium hover:bg-opacity-90 transition-all border-none"
        >
          Re-grant Permissions
        </button>
      </motion.div>
    </div>
  );
}
