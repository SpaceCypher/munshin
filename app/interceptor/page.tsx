'use client';

import { motion } from 'motion/react';
import { ShieldAlert } from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import { chromeApi } from '@/lib/chrome';

export default function InterceptorPage() {
  const [blockedDomain, setBlockedDomain] = useState('a blocked site');
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [elapsedLabel, setElapsedLabel] = useState('');
  const [redirecting, setRedirecting] = useState(false);
  const reported = useRef(false);
  const blockedDomainRef = useRef('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const blocked = params.get('blocked') || '';
    if (blocked) {
      setBlockedDomain(blocked);
      blockedDomainRef.current = blocked;
    }

    const loadSessionState = async () => {
      const storage = await chromeApi.getStorage(['startTime', 'durationMinutes', 'sessionActive']);

      // ── If session is already over when this page loads, redirect immediately ──
      if (!storage.sessionActive) {
        redirectToSite(blocked);
        return;
      }

      if (storage.startTime && storage.durationMinutes) {
        const elapsed = Date.now() - storage.startTime;
        const total = storage.durationMinutes * 60 * 1000;
        const remaining = Math.max(0, total - elapsed);
        setTimeLeft(Math.floor(remaining / 1000));
        const elapsedMins = Math.floor(elapsed / 60000);
        setElapsedLabel(`${elapsedMins} min into deep work`);
      } else {
        const remainingParam = params.get('remaining');
        setTimeLeft(remainingParam ? parseInt(remainingParam, 10) : 25 * 60);
      }
    };

    loadSessionState();

    // ── Notify background to increment blockedCount ──
    if (!reported.current) {
      reported.current = true;
      chromeApi.sendMessage({ action: 'intercepted' }).catch(() => {});
    }

    // ── Poll every 2 seconds — redirect when session ends ──
    const poll = setInterval(async () => {
      const storage = await chromeApi.getStorage(['sessionActive']);
      if (!storage.sessionActive) {
        clearInterval(poll);
        redirectToSite(blockedDomainRef.current);
      }
    }, 2000);

    return () => clearInterval(poll);
  }, []);

  const redirectToSite = (domain: string) => {
    // ── Security: Basic validation to prevent Open Redirects or javascript: XSS ──
    if (!domain || domain.includes('javascript:') || domain.includes('data:')) {
      console.warn('Invalid redirect domain blocked:', domain);
      return;
    }

    setRedirecting(true);
    const url = domain.startsWith('http') ? domain : `https://${domain}`;
    
    // Small delay so the user sees "Session ended" transition
    setTimeout(() => {
      window.location.replace(url);
    }, 800);
  };

  // Count down every second
  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const interval = setInterval(() =>
      setTimeLeft(prev => (prev !== null && prev > 0 ? prev - 1 : 0)), 1000);
    return () => clearInterval(interval);
  }, [timeLeft]);

  const formatTime = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${s.toString().padStart(2, '0')}`;
  };

  // ── Redirect / session-ended state ──
  if (redirecting) {
    return (
      <div className="min-h-screen bg-[#3D2B1F]/55 flex items-center justify-center p-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-lg bg-[rgba(251,248,243,0.88)] backdrop-blur-[16px] rounded-[18px] p-[28px] border border-[rgba(200,160,120,0.30)] flex flex-col items-center text-center shadow-2xl"
        >
          <div className="w-12 h-12 bg-[#E8A96A20] rounded-full flex items-center justify-center mb-4">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#C8834A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <p className="text-[15px] font-medium text-[#3D2B1F] mb-1">Session ended</p>
          <p className="text-[12px] text-[#8C7A6B]">Redirecting you to {blockedDomain}…</p>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#3D2B1F]/55 flex items-center justify-center p-6 selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <motion.div
        initial={{ opacity: 0, scale: 0.98, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg bg-[rgba(251,248,243,0.92)] backdrop-blur-[20px] rounded-[24px] p-[32px] border border-[rgba(200,160,120,0.35)] flex flex-col items-center text-center shadow-[0_20px_50px_rgba(61,43,31,0.15)]"
      >
        <div className="bg-[rgba(232,169,106,0.15)] text-[#7A4F2D] px-3.5 py-1.5 rounded-[20px] text-[11px] font-semibold mb-8 inline-flex items-center gap-2 tracking-wide uppercase">
          <ShieldAlert className="w-3.5 h-3.5" />
          {elapsedLabel || 'Deep work session active'}
        </div>

        <h1 className="text-[36px] font-bold text-[#3D2B1F] tracking-tight mb-3">
          {blockedDomain}
        </h1>
        <p className="text-[17px] text-[#8C7A6B] font-medium mb-3">
          is outside your session workspace.
        </p>
        <p className="text-[10px] text-[#C8834A] font-bold mb-12 bg-[#C8834A]/10 px-3 py-1.5 rounded-[8px] tracking-wider uppercase">
          Intentional Block Active
        </p>

        <div className="mb-12 flex flex-col items-center">
          <div className="text-[56px] font-bold text-[#C8834A] tracking-tighter leading-none mb-4">
            {timeLeft !== null ? formatTime(timeLeft) : '–:––'}
          </div>
          <div className="text-[11px] text-[#B5A090] uppercase tracking-[0.2em] font-bold">
            until your session ends
          </div>
        </div>

        <p className="text-[15px] text-[#8C7A6B] italic mb-10 leading-relaxed max-w-xs">
          &ldquo;Are you stuck, or just bored?&rdquo;
        </p>

        <p className="text-[12px] text-[#B5A090] font-medium opacity-80">Close this tab to return to focus.</p>
      </motion.div>
    </div>
  );
}
