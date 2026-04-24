'use client';

import { motion } from 'motion/react';
import Link from 'next/link';

export default function PrivacyPage() {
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
          <h1 className="text-[40px] font-semibold tracking-tight mb-4">Privacy Policy</h1>
          <p className="text-[20px] text-[#C8834A] font-medium mb-12">
            Everything stays in your browser. We collect nothing.
          </p>

          <div className="space-y-10">
            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">What is stored</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                We use your browser's local storage (`chrome.storage.local`) to save the data required for the extension to function. This data never leaves your device:
              </p>
              <ul className="list-disc pl-5 text-[15px] text-[#8C7A6B] space-y-2">
                <li>Saved tab URLs (only the tabs you choose to hide during a session)</li>
                <li>Session history and statistics</li>
                <li>Your saved templates and settings</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">What is NOT stored</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                We strictly limit what we look at. Munshin does <strong>not</strong> access or store:
              </p>
              <ul className="list-disc pl-5 text-[15px] text-[#8C7A6B] space-y-2">
                <li>Your general browsing history</li>
                <li>The content of your tabs or web pages</li>
                <li>Any personal or identifiable data</li>
              </ul>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">No Accounts, No Servers</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                Munshin has no backend servers. There are no user accounts to create, and we do not use any analytics trackers. The extension operates entirely offline.
              </p>
            </section>

            <section>
              <h2 className="text-[18px] font-semibold text-[#3D2B1F] mb-4">When data is deleted</h2>
              <p className="text-[15px] text-[#8C7A6B] leading-relaxed mb-4">
                Your data is automatically wiped if you uninstall the extension. You can also manually clear all data at any time via the Settings tab in the extension.
              </p>
            </section>

            <section className="pt-8 border-t border-[rgba(120,80,50,0.12)]">
              <p className="text-[14px] text-[#8C7A6B]">
                Questions? Reach out to us at <a href="mailto:privacy@focusforge.app" className="text-[#C8834A] hover:underline">privacy@focusforge.app</a>.
              </p>
            </section>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
