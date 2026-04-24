'use client';

import { motion } from 'motion/react';
import { Check } from 'lucide-react';

interface Tab {
  id: number;
  title: string;
  favicon: string;
}

interface SessionCompleteProps {
  tabs: Tab[];
  durationMinutes: number;
  blockedCount: number;
  completionPercentage: number;
  onStartNewSession: () => void;
}

export default function SessionComplete({
  tabs,
  durationMinutes,
  blockedCount,
  completionPercentage,
  onStartNewSession
}: SessionCompleteProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className="flex flex-col h-full p-4"
    >
      <div className="flex flex-col items-center text-center mb-6 pt-4">
        <div className="w-12 h-12 bg-[#C8834A]/10 rounded-full flex items-center justify-center mb-4">
          <Check className="w-6 h-6 text-[#C8834A]" />
        </div>
        
        <div className="inline-flex items-center justify-center bg-[rgba(200,131,74,0.12)] text-[#7A4F2D] px-3 py-1 rounded-[20px] text-[11px] font-medium mb-3">
          Session complete — {durationMinutes} min
        </div>
        <p className="text-[12px] text-[#8C7A6B]">Restoring your tabs...</p>
      </div>
      
      {/* Restored Tabs List */}
      <div className="flex-1 overflow-y-auto mb-6">
        <div className="flex flex-col gap-2">
          {tabs.map((tab, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.15 }}
              className="flex items-center gap-3 px-3 py-2.5 rounded-[12px] bg-[rgba(232,169,106,0.15)] border border-[rgba(200,131,74,0.40)]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={tab.favicon} alt="" className="w-4 h-4 rounded-sm" />
              <p className="text-[12px] text-[#7A4F2D] font-medium truncate flex-1">
                {tab.title}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Session Summary Stats */}
      <div className="grid grid-cols-3 gap-2 mb-6">
        <div className="bg-[#F0E9DC] rounded-[9px] p-2.5 text-center border border-[rgba(120,80,50,0.12)]">
          <div className="text-[18px] font-medium text-[#3D2B1F]">{durationMinutes}</div>
          <div className="text-[9px] text-[#B5A090] uppercase tracking-wider">Minutes</div>
        </div>
        <div className="bg-[#F0E9DC] rounded-[9px] p-2.5 text-center border border-[rgba(120,80,50,0.12)]">
          <div className="text-[18px] font-medium text-[#3D2B1F]">{blockedCount}</div>
          <div className="text-[9px] text-[#B5A090] uppercase tracking-wider">Blocked</div>
        </div>
        <div className="bg-[#F0E9DC] rounded-[9px] p-2.5 text-center border border-[rgba(120,80,50,0.12)]">
          <div className="text-[18px] font-medium text-[#3D2B1F]">{completionPercentage}%</div>
          <div className="text-[9px] text-[#B5A090] uppercase tracking-wider">Focus</div>
        </div>
      </div>

      <button
        onClick={onStartNewSession}
        className="w-full bg-[#C8834A] text-white py-[9px] rounded-[9px] font-medium text-[12px] transition-all flex items-center justify-center hover:bg-opacity-90"
      >
        Start New Session
      </button>
    </motion.div>
  );
}
