'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

import { chromeApi } from '@/lib/chrome';

interface Tab {
  id: number;
  title: string;
  url: string;
  favicon: string;
  selected?: boolean;
}

const DURATION_OPTIONS = [
  { label: '25 min — Pomodoro', value: 25 },
  { label: '45 min — Deep work', value: 45 },
  { label: '60 min — Long session', value: 60 },
  { label: 'Custom...', value: -1 },
];

export default function PopupPage() {
  const [tabs, setTabs] = useState<Tab[]>([]);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionJustCompleted, setSessionJustCompleted] = useState(false);
  const [loading, setLoading] = useState(true);

  const [durationMinutes, setDurationMinutes] = useState(25);
  const [customMinutes, setCustomMinutes] = useState(25);
  const [isCustomDuration, setIsCustomDuration] = useState(false);
  const [savedTabsData, setSavedTabsData] = useState<Tab[]>([]);
  const [blockedCount, setBlockedCount] = useState(0);
  const [startTime, setStartTime] = useState<number | null>(null);
  const [keptTabDomains, setKeptTabDomains] = useState<string[]>([]);
  const [blockedSites, setBlockedSites] = useState<{id: number, domain: string}[]>([]);
  const [newSite, setNewSite] = useState('');

  // Timer state
  const [timeLeftStr, setTimeLeftStr] = useState<string>('25:00');
  const [progressPercent, setProgressPercent] = useState<number>(0);

  // Nav
  const [activeTab, setActiveTab] = useState<'tabs' | 'templates' | 'history' | 'settings'>('tabs');
  const [sessionHistory, setSessionHistory] = useState<any[]>([]);

  useEffect(() => {
    loadState();
  }, []);

  // Listen for storage changes in real time (more efficient than polling)
  useEffect(() => {
    const handleStorageChange = (changes: any) => {
      if (changes.blockedCount) setBlockedCount(changes.blockedCount.newValue);
      if (changes.sessionActive) setSessionActive(changes.sessionActive.newValue);
      if (changes.sessionJustCompleted) setSessionJustCompleted(changes.sessionJustCompleted.newValue);
    };

    chrome.storage.onChanged.addListener(handleStorageChange);
    return () => chrome.storage.onChanged.removeListener(handleStorageChange);
  }, []);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (sessionActive && startTime && durationMinutes) {
      const updateTimer = () => {
        const now = Date.now();
        const elapsed = now - startTime;
        const totalMs = durationMinutes * 60 * 1000;
        const remaining = totalMs - elapsed;

        if (remaining <= 0) {
          setTimeLeftStr('0:00');
          setProgressPercent(100);
          loadState();
        } else {
          const m = Math.floor(remaining / 60000);
          const s = Math.floor((remaining % 60000) / 1000);
          setTimeLeftStr(`${m}:${s.toString().padStart(2, '0')}`);
          setProgressPercent((elapsed / totalMs) * 100);
        }
      };
      updateTimer();
      interval = setInterval(updateTimer, 1000);
    }
    return () => { if (interval) clearInterval(interval); };
  }, [sessionActive, startTime, durationMinutes]);

  const loadState = async () => {
    setLoading(true);
    const storage = await chromeApi.getStorage([
      'sessionActive', 'sessionJustCompleted', 'savedTabs',
      'durationMinutes', 'blockedCount', 'startTime', 'sessionHistory', 'keptTabDomains', 'blockedSites'
    ]);

    setSessionActive(!!storage.sessionActive);
    setSessionJustCompleted(!!storage.sessionJustCompleted);
    if (storage.durationMinutes) {
      setDurationMinutes(storage.durationMinutes);
      // If it's not in our standard list, set custom
      if (![25, 45, 60].includes(storage.durationMinutes)) {
        setCustomMinutes(storage.durationMinutes);
        setIsCustomDuration(true);
      }
    }
    if (storage.savedTabs) setSavedTabsData(storage.savedTabs);
    if (storage.blockedCount !== undefined) setBlockedCount(storage.blockedCount);
    if (storage.startTime) setStartTime(storage.startTime);
    if (storage.sessionHistory) setSessionHistory(storage.sessionHistory);
    if (storage.keptTabDomains) setKeptTabDomains(storage.keptTabDomains);
    if (storage.blockedSites) setBlockedSites(storage.blockedSites);

    if (!storage.sessionActive && !storage.sessionJustCompleted) {
      const currentTabs = await chromeApi.getTabs();
      setTabs(currentTabs.map((t: any) => ({
        id: t.id!,
        title: t.title || 'Unknown Tab',
        url: t.url || '',
        favicon: t.favIconUrl || '',
        selected: false
      })));
    }
    setLoading(false);
  };

  const toggleTab = (id: number) => {
    if (sessionActive || sessionJustCompleted) return;
    setTabs(tabs.map(t => t.id === id ? { ...t, selected: !t.selected } : t));
  };

  const startSession = async () => {
    const selectedTabs = tabs.filter(t => t.selected);
    const tabsToKeep = selectedTabs.map(t => t.id);
    // Save kept-tab domains for display during active session
    const domains = selectedTabs.map(t => {
      try { return new URL(t.url).hostname.replace('www.', ''); } catch { return t.url; }
    }).filter(Boolean);
    await chromeApi.setStorage({ keptTabDomains: domains });
    const finalDuration = isCustomDuration ? customMinutes : durationMinutes;
    await chromeApi.sendMessage({ action: 'startSession', tabsToKeep, durationMinutes: finalDuration });
    await loadState();
  };

  const endSession = async () => {
    setSessionActive(false);
    setSessionJustCompleted(true);
    try {
      await chromeApi.sendMessage({ action: 'endSessionEarly' });
      await loadState();
    } catch (e) {
      console.error('Failed to end session:', e);
    }
  };

  const addSite = () => {
    if (!newSite) return;
    const clean = newSite.replace(/https?:\/\//, '').split('/')[0].trim();
    if (!clean) return;
    // Check if already exists
    if (blockedSites.some(s => s.domain === clean)) return;
    const id = blockedSites.length > 0 ? Math.max(...blockedSites.map(s => s.id)) + 1 : 1;
    const updated = [...blockedSites, { id, domain: clean }];
    setBlockedSites(updated);
    chromeApi.setStorage({ blockedSites: updated });
    setNewSite('');
  };

  const startNewSession = async () => {
    setSessionJustCompleted(false);
    await chromeApi.setStorage({ sessionJustCompleted: false });
    setActiveTab('tabs');
    await loadState();
  };

  const selectedCount = tabs.filter(t => t.selected).length;
  const unselectedCount = tabs.length - selectedCount;
  const strokeDashoffset = 251.2 - (251.2 * progressPercent) / 100;

  if (loading) {
    return (
      <div className="p-4 flex items-center justify-center h-full">
        <div className="flex items-center gap-2 text-[#8C7A6B] text-[12px]">
          <div className="w-3 h-3 rounded-full bg-[#C8834A] animate-pulse"></div>
          Loading...
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full relative font-sans text-[#3D2B1F] bg-[#FBF8F3]">
      {/* Header */}
      <header className="px-4 py-3.5 border-b border-[rgba(120,80,50,0.1)] flex items-center justify-between bg-white/60 z-10">
        <div className="flex items-center gap-2">
          <div className="w-[20px] h-[20px] bg-[#C8834A] rounded-[6px] flex items-center justify-center p-[4px]">
            <svg width="100%" height="100%" viewBox="0 0 100 118" fill="none">
              <ellipse cx="50" cy="10" rx="5.5" ry="7" fill="white" transform="rotate(-6 50 10)"/>
              <path d="M24,34 C23,46 20,58 16,72 C13,83 14,93 21,98 C25,101 29,99 31,94" stroke="white" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M50,22 C50,38 48,58 45,76 C43,89 44,100 50,107 C54,111 59,109 61,103" stroke="white" strokeWidth="10" opacity="0.9" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M74,32 C79,47 83,62 84,76 C85,89 82,100 74,107" stroke="white" strokeWidth="8" opacity="0.7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <span className="font-medium text-[13px] tracking-tight">Munshin</span>
        </div>
        {sessionActive ? (
          <div className="flex items-center gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-[#C8834A] animate-pulse"></div>
            <span className="text-[10px] font-medium text-[#C8834A]">Live</span>
          </div>
        ) : sessionJustCompleted ? (
          <button onClick={startNewSession} className="text-[10px] font-medium text-[#C8834A] hover:underline transition-all">Done</button>
        ) : null}
      </header>

      {/* Internal Navigation (idle only) */}
      {!sessionActive && !sessionJustCompleted && (
        <div className="flex px-4 py-2 bg-white/40 gap-4 border-b border-[rgba(120,80,50,0.1)] text-[11px] font-medium text-[#8C7A6B]">
          {(['tabs', 'templates', 'history', 'settings'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`capitalize transition-colors ${activeTab === tab ? 'text-[#C8834A]' : 'hover:text-[#3D2B1F]'}`}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto bg-white/40">
        <AnimatePresence mode="wait">
          {!sessionActive ? (
            <motion.div
              key="idle"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full"
            >
              {/* ── TABS ── */}
              {activeTab === 'tabs' && (
                <div className="flex flex-col h-full p-4">
                  <h2 className="text-[10px] font-semibold text-[#B5A090] uppercase tracking-widest mb-3">
                    Select tabs to keep open
                  </h2>
                  <div className="flex flex-col gap-2 relative">
                    {tabs.length === 0 && (
                      <p className="text-[12px] text-[#8C7A6B] text-center py-4">No tabs found.</p>
                    )}
                    {tabs.map((tab) => (
                      <button
                        key={tab.id}
                        onClick={() => toggleTab(tab.id)}
                        className={`flex items-center gap-3 px-3 py-2.5 rounded-[12px] border text-left transition-all ${
                          tab.selected
                            ? 'bg-[#C8834A]/10 border-[rgba(200,160,120,0.4)]'
                            : 'bg-white/50 border-[rgba(120,80,50,0.12)] hover:border-[rgba(120,80,50,0.3)]'
                        }`}
                      >
                        {tab.favicon
                          ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={tab.favicon} alt="" className="w-4 h-4 rounded-sm flex-shrink-0" />
                          : <div className="w-4 h-4 rounded-sm bg-[#E8A96A30] flex-shrink-0" />
                        }
                        <div className="flex-1 min-w-0">
                          <p className={`text-[12px] truncate ${tab.selected ? 'font-medium text-[#3D2B1F]' : 'text-[#3D2B1F]'}`}>
                            {tab.title}
                          </p>
                          <p className="text-[10px] text-[#8C7A6B] truncate">{tab.url}</p>
                        </div>
                        <div className={`w-5 h-5 rounded-full border-[1.5px] flex items-center justify-center flex-shrink-0 transition-colors ${
                          tab.selected ? 'border-[#C8834A] bg-[#C8834A]' : 'border-[rgba(120,80,50,0.22)]'
                        }`}>
                          {tab.selected && (
                            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}>
                              <svg width="10" height="10" viewBox="0 0 12 12" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="2,6 5,9 10,3" />
                              </svg>
                            </motion.div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>

                  {/* Live hint text */}
                  {tabs.length > 0 && (
                    <p className="text-[10px] text-[#B5A090] mt-3 text-center">
                      {selectedCount > 0
                        ? `${unselectedCount} tab${unselectedCount !== 1 ? 's' : ''} will be saved and closed`
                        : 'Select the tabs you need — all others will be saved'}
                    </p>
                  )}
                </div>
              )}

              {/* ── TEMPLATES ── */}
              {activeTab === 'templates' && (
                <div className="p-4 flex flex-col items-center justify-center min-h-[140px] text-center">
                  <div className="w-8 h-8 bg-[#E8A96A20] rounded-[8px] flex items-center justify-center mb-3">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#C8834A" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>
                    </svg>
                  </div>
                  <p className="text-[12px] text-[#8C7A6B] font-medium">No templates yet</p>
                  <p className="text-[10px] text-[#B5A090] mt-1">Save your current session after locking in</p>
                </div>
              )}

              {/* ── HISTORY ── */}
              {activeTab === 'history' && (
                <div className="p-4">
                  {sessionHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center min-h-[120px] text-center">
                      <p className="text-[12px] text-[#8C7A6B]">No sessions yet</p>
                      <p className="text-[10px] text-[#B5A090] mt-1">Your focus history will appear here</p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <div className="grid grid-cols-3 gap-2 mb-4">
                        <div className="bg-[#F0E9DC99] rounded-[9px] p-2 text-center border border-[rgba(120,80,50,0.1)]">
                          <div className="text-[14px] font-medium text-[#3D2B1F]">{sessionHistory.length}</div>
                          <div className="text-[8px] text-[#B5A090] uppercase">Sessions</div>
                        </div>
                        <div className="bg-[#F0E9DC99] rounded-[9px] p-2 text-center border border-[rgba(120,80,50,0.1)]">
                          <div className="text-[14px] font-medium text-[#3D2B1F]">
                            {sessionHistory.reduce((acc: number, s: any) => acc + (s.durationMinutes || 0), 0)}
                          </div>
                          <div className="text-[8px] text-[#B5A090] uppercase">Min focused</div>
                        </div>
                        <div className="bg-[#F0E9DC99] rounded-[9px] p-2 text-center border border-[rgba(120,80,50,0.1)]">
                          <div className="text-[14px] font-medium text-[#3D2B1F]">
                            {sessionHistory.reduce((acc: number, s: any) => acc + (s.blockedCount || 0), 0)}
                          </div>
                          <div className="text-[8px] text-[#B5A090] uppercase">Blocked</div>
                        </div>
                      </div>
                      {sessionHistory.slice(0, 8).map((session: any, i: number) => (
                        <div key={i} className="flex items-center justify-between px-3 py-2 bg-white/50 rounded-[9px] border border-[rgba(120,80,50,0.1)]">
                          <div>
                            <p className="text-[11px] text-[#3D2B1F] font-medium">{session.durationMinutes} min</p>
                            <p className="text-[9px] text-[#B5A090]">
                              {new Date(session.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                            </p>
                          </div>
                          <span className={`text-[8px] font-medium px-2 py-0.5 rounded-full ${
                            session.completedNaturally
                              ? 'bg-[#E8A96A20] text-[#7A4F2D]'
                              : 'bg-[rgba(120,80,50,0.08)] text-[#8C7A6B]'
                          }`}>
                            {session.completedNaturally ? 'Completed' : 'Ended early'}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* ── SETTINGS ── */}
              {activeTab === 'settings' && (
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold text-[#8C7A6B] block mb-1.5">Default duration</label>
                    <div className="flex flex-col gap-2">
                      <select
                        value={isCustomDuration ? -1 : durationMinutes}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          if (val === -1) {
                            setIsCustomDuration(true);
                          } else {
                            setIsCustomDuration(false);
                            setDurationMinutes(val);
                            chromeApi.setStorage({ durationMinutes: val });
                          }
                        }}
                        className="w-full bg-white/50 border border-[rgba(120,80,50,0.12)] rounded-[9px] px-3 py-2 text-[12px] text-[#3D2B1F]"
                      >
                        {DURATION_OPTIONS.map(o => (
                          <option key={o.value} value={o.value}>{o.label}</option>
                        ))}
                      </select>
                      {isCustomDuration && (
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            min="1"
                            max="1440"
                            value={customMinutes}
                            onChange={(e) => {
                              const val = Math.max(1, Math.min(1440, Number(e.target.value)));
                              setCustomMinutes(val);
                              chromeApi.setStorage({ durationMinutes: val });
                            }}
                            className="flex-1 bg-white/50 border border-[rgba(120,80,50,0.12)] rounded-[9px] px-3 py-2 text-[12px] text-[#3D2B1F]"
                            placeholder="Minutes"
                          />
                          <span className="text-[11px] text-[#8C7A6B]">min</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[rgba(120,80,50,0.1)]">
                    <label className="text-[11px] font-semibold text-[#8C7A6B] block mb-2">Blocked Domains</label>
                    <div className="space-y-2 mb-3 max-h-[160px] overflow-y-auto">
                      {blockedSites.length === 0 && (
                        <p className="text-[10px] text-[#B5A090] italic py-2">No custom domains added.</p>
                      )}
                      {blockedSites.map(site => (
                        <div key={site.id} className="flex items-center justify-between bg-white/50 px-3 py-2 rounded-[9px] border border-[rgba(120,80,50,0.1)] text-[11px]">
                          <span className="truncate">{site.domain}</span>
                          <button 
                            onClick={() => {
                              const updated = blockedSites.filter(s => s.id !== site.id);
                              setBlockedSites(updated);
                              chromeApi.setStorage({ blockedSites: updated });
                            }}
                            className="text-[#B5A090] hover:text-[#E24B4A] transition-colors"
                          >
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
                          </button>
                        </div>
                      ))}
                    </div>
                    <div className="flex gap-2">
                      <input 
                        type="text"
                        value={newSite}
                        onChange={e => setNewSite(e.target.value)}
                        placeholder="Add (e.g. youtube.com)"
                        className="flex-1 bg-white/50 border border-[rgba(120,80,50,0.12)] rounded-[9px] px-3 py-1.5 text-[11px] text-[#3D2B1F] placeholder:text-[#B5A090]"
                        onKeyDown={e => e.key === 'Enter' && addSite()}
                      />
                      <button 
                        onClick={addSite}
                        className="bg-[#C8834A] text-white px-3 py-1.5 rounded-[9px] text-[11px] font-medium shadow-sm hover:opacity-90"
                      >
                        Add
                      </button>
                    </div>
                  </div>
                  <div className="pt-2 border-t border-[rgba(120,80,50,0.1)]">
                    <button
                      onClick={async () => {
                        if (confirm('This will erase all session history. Are you sure?')) {
                          await chromeApi.setStorage({ sessionHistory: [] });
                          setSessionHistory([]);
                        }
                      }}
                      className="text-[11px] text-[#E24B4A] border border-[rgba(226,75,74,0.2)] px-3 py-1.5 rounded-[7px] hover:bg-[rgba(226,75,74,0.06)] transition-colors"
                    >
                      Reset all data
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          ) : (
            /* ── ACTIVE SESSION ── */
            <motion.div
              key="active"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col h-full p-4"
            >
              <div className="flex flex-col items-center mb-6 pt-4">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#F0E9DC" strokeWidth="4" fill="none"/>
                    <circle
                      cx="50" cy="50" r="40"
                      stroke="#C8834A" strokeWidth="4" fill="none"
                      strokeDasharray="251.2"
                      strokeDashoffset={strokeDashoffset}
                      strokeLinecap="round"
                      style={{ transition: 'stroke-dashoffset 1s linear' }}
                    />
                  </svg>
                  <div className="text-center">
                    <div className="text-[20px] font-medium text-[#3D2B1F] tabular-nums">{timeLeftStr}</div>
                    <div className="text-[9px] uppercase tracking-wider text-[#B5A090]">remaining</div>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <div className="bg-[#F0E9DC99] rounded-[9px] p-2.5 text-center border border-[rgba(120,80,50,0.1)]">
                  <div className="text-[16px] font-medium text-[#3D2B1F]">{savedTabsData.length}</div>
                  <div className="text-[9px] text-[#B5A090] uppercase">Tabs saved</div>
                </div>
                <div className="bg-[#F0E9DC99] rounded-[9px] p-2.5 text-center border border-[rgba(120,80,50,0.1)]">
                  <div className="text-[16px] font-medium text-[#3D2B1F]">{blockedCount}</div>
                  <div className="text-[9px] text-[#B5A090] uppercase">Blocked today</div>
                </div>
              </div>

              {keptTabDomains.length > 0 && (
                <div className="mb-4">
                  <div className="text-[9px] font-semibold uppercase tracking-widest text-[#B5A090] mb-2">Workspace open</div>
                  <div className="space-y-1.5 max-h-[72px] overflow-y-auto">
                    {keptTabDomains.map((domain, i) => (
                      <div key={i} className="bg-white/50 px-3 py-1.5 rounded-[9px] flex items-center gap-2 text-[11px] text-[#8C7A6B]">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#C8834A] flex-shrink-0"></div>
                        {domain}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={endSession}
                className="w-full text-[11px] text-[#8C7A6B] py-2 border border-[rgba(120,80,50,0.2)] rounded-[9px] mt-auto hover:bg-[#F0E9DC40] transition-colors"
              >
                End session early
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer CTA — idle tab picker only */}
      {!sessionActive && !sessionJustCompleted && activeTab === 'tabs' && (
        <div className="p-4 border-t border-[rgba(120,80,50,0.1)] bg-white/60">
          {/* Duration selector */}
          <div className="flex flex-col gap-2 mb-2.5">
            <div className="flex items-center gap-2">
              <select
                value={isCustomDuration ? -1 : durationMinutes}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  if (val === -1) {
                    setIsCustomDuration(true);
                  } else {
                    setIsCustomDuration(false);
                    setDurationMinutes(val);
                  }
                }}
                className="flex-1 bg-[#F5F0E8] border border-[rgba(120,80,50,0.12)] rounded-[9px] px-2.5 py-2 text-[11px] text-[#3D2B1F]"
              >
                {DURATION_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
              <button
                onClick={startSession}
                disabled={selectedCount === 0 || (isCustomDuration && (!customMinutes || customMinutes < 1))}
                className="flex-[2] bg-[#C8834A] text-white py-[9px] rounded-[9px] font-medium text-[12px] transition-all flex items-center justify-center gap-2 shadow-sm hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Lock In
              </button>
            </div>
            {isCustomDuration && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="flex items-center gap-2"
              >
                <input
                  type="number"
                  min="1"
                  max="1440"
                  value={customMinutes || ''}
                  onChange={(e) => {
                    const val = e.target.value === '' ? 0 : parseInt(e.target.value, 10);
                    if (!isNaN(val)) setCustomMinutes(val);
                  }}
                  onBlur={() => {
                    const bounded = Math.max(1, Math.min(1440, customMinutes || 25));
                    setCustomMinutes(bounded);
                  }}
                  className="flex-1 bg-[#F5F0E8] border border-[rgba(120,80,50,0.12)] rounded-[9px] px-2.5 py-2 text-[11px] text-[#3D2B1F]"
                  placeholder="Enter minutes..."
                  autoFocus
                />
                <span className="text-[11px] text-[#8C7A6B] pr-2">min</span>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
