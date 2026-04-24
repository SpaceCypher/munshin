'use client';

import { motion, AnimatePresence } from 'motion/react';
import { Clock, CheckCircle } from 'lucide-react';
import { useState, useEffect } from 'react';
import { chromeApi } from '@/lib/chrome';

interface Tab {
  url: string;
  title: string;
  favicon: string;
}

export default function RecoveryPage() {
  const [savedTabs, setSavedTabs] = useState<Tab[]>([]);
  const [sessionDate, setSessionDate] = useState<string>('');
  const [status, setStatus] = useState<'idle' | 'restoring' | 'done' | 'discarded'>('idle');

  useEffect(() => {
    async function loadCrashState() {
      const storage = await chromeApi.getStorage(['savedTabs', 'startTime']);
      if (storage.savedTabs) setSavedTabs(storage.savedTabs);
      if (storage.startTime) {
        const date = new Date(storage.startTime);
        setSessionDate(
          date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) +
          ' at ' +
          date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        );
      }
    }
    loadCrashState();
  }, []);

  const handleRestore = async () => {
    setStatus('restoring');
    try {
      await chromeApi.sendMessage({ action: 'restoreTabs' });
    } catch {
      // Fallback: manually open tabs and clear state if messaging fails
      for (const tab of savedTabs) {
        if (tab.url) window.open(tab.url, '_blank');
      }
      await chromeApi.setStorage({ sessionActive: false, sessionJustCompleted: false, savedTabs: [] });
    }
    setStatus('done');
  };

  const handleDiscard = async () => {
    await chromeApi.setStorage({ sessionActive: false, sessionJustCompleted: false, savedTabs: [] });
    setStatus('discarded');
  };

  return (
    <div className="min-h-screen bg-[#FBF8F3] flex items-center justify-center p-6 selection:bg-[#E8A96A20] selection:text-[#C8834A]">
      <AnimatePresence mode="wait">
        {(status === 'done' || status === 'discarded') ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-md bg-white border border-[rgba(120,80,50,0.12)] rounded-[18px] p-10 shadow-sm flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 bg-[#E8A96A20] text-[#C8834A] rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-8 h-8" />
            </div>
            <h1 className="text-[22px] font-semibold text-[#3D2B1F] tracking-tight mb-3">
              {status === 'done' ? 'Tabs restored' : 'Session cleared'}
            </h1>
            <p className="text-[14px] text-[#8C7A6B] mb-6">
              {status === 'done'
                ? 'Your saved tabs have been reopened. You can close this page.'
                : 'Your session has been discarded. You\'re starting fresh.'}
            </p>
            <button
              onClick={() => window.close()}
              className="text-[12px] text-[#8C7A6B] border border-[rgba(120,80,50,0.2)] px-4 py-2 rounded-[9px] hover:bg-[#F5F0E8] transition-colors"
            >
              Close this tab
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="recovery"
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className="w-full max-w-md bg-white border border-[rgba(120,80,50,0.12)] rounded-[18px] p-10 shadow-sm flex flex-col items-center text-center"
          >
            <div className="w-16 h-16 bg-[#E8A96A20] text-[#C8834A] rounded-full flex items-center justify-center mb-6">
              <Clock className="w-8 h-8" />
            </div>

            <h1 className="text-[24px] font-semibold text-[#3D2B1F] tracking-tight mb-3">
              Your session was interrupted
            </h1>
            <p className="text-[14px] text-[#8C7A6B] mb-4 leading-relaxed">
              You had <strong className="text-[#3D2B1F]">{savedTabs.length}</strong> tabs saved from a session on{' '}
              {sessionDate || 'a previous date'}. What would you like to do?
            </p>

            {/* Saved tab preview */}
            {savedTabs.length > 0 && (
              <div className="w-full mb-6 max-h-32 overflow-y-auto space-y-1.5">
                {savedTabs.slice(0, 5).map((tab, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 bg-[#F5F0E8] rounded-[9px] text-left">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    {tab.favicon && <img src={tab.favicon} alt="" className="w-3.5 h-3.5 flex-shrink-0" />}
                    <span className="text-[11px] text-[#8C7A6B] truncate">{tab.title || tab.url}</span>
                  </div>
                ))}
                {savedTabs.length > 5 && (
                  <p className="text-[10px] text-[#B5A090] text-center">+{savedTabs.length - 5} more tabs</p>
                )}
              </div>
            )}

            <div className="w-full flex flex-col gap-3 mb-6">
              <button
                onClick={handleRestore}
                disabled={status === 'restoring'}
                className="w-full bg-[#C8834A] text-white py-3 rounded-[9px] text-[13px] font-medium hover:bg-opacity-90 transition-all border-none disabled:opacity-60"
              >
                {status === 'restoring' ? 'Restoring...' : `Restore ${savedTabs.length} saved tabs`}
              </button>
              <button
                onClick={handleDiscard}
                disabled={status === 'restoring'}
                className="w-full bg-transparent text-[#8C7A6B] py-3 rounded-[9px] text-[13px] font-medium border border-[rgba(120,80,50,0.22)] hover:bg-[#F5F0E8] transition-colors disabled:opacity-60"
              >
                Discard and start fresh
              </button>
            </div>

            <p className="text-[11px] text-[#B5A090]">
              Your saved tabs are still safe in local storage.
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
