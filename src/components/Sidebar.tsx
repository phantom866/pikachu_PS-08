import { useStore, profiles } from '../store';
import type { UserProfile } from '../store';
import { Settings } from 'lucide-react';
import { format } from 'date-fns';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  openConfig: () => void;
}

export default function Sidebar({ activeTab, setActiveTab, openConfig }: SidebarProps) {
  const { activeProfileId, setActiveProfile } = useStore();
  const today = format(new Date(), 'MMM d, EEE');

  const navItems = [
    { id: 'journal', label: 'Journal', sub: '日誌' },
    { id: 'timeline', label: 'Timeline', sub: '歴史' },
    { id: 'blockers', label: 'Blockers', sub: '障害' },
    { id: 'digest', label: 'Weekly Digest', sub: '週報' },
    { id: 'export', label: 'Export', sub: '出力' },
  ];

  return (
    <aside className="w-[196px] min-w-[196px] bg-[rgba(10,11,22,0.92)] border-r border-crimson-dim flex flex-col pt-[18px] px-2.5 pb-3.5 shadow-[4px_0_20px_rgba(0,0,0,0.6)] relative z-20">
      
      {/* Logo */}
      <div className="font-title text-[1.1rem] font-bold text-crimson text-center tracking-[0.1em] flex flex-col items-center gap-1.5 mb-[22px]" style={{ textShadow: '0 0 12px rgba(193,18,31,0.7)' }}>
        <svg width="34" height="34" viewBox="0 0 24 24" fill="none" style={{ filter: 'drop-shadow(0 0 6px var(--color-crimson))' }}>
          <path d="M5 3L12 9L19 3" stroke="#C1121F" strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M5 21L12 15L19 21" stroke="#C1121F" strokeWidth="1.5" strokeLinecap="round"/>
          <path d="M3 12H21" stroke="#C1121F" strokeWidth="1.5" strokeLinecap="round"/>
          <circle cx="12" cy="12" r="3" stroke="#D4AF37" strokeWidth="1.2"/>
        </svg>
        STANDUP AI
        <div className="text-[0.65rem] text-gold tracking-[4px] opacity-70 mt-1">刀 日誌システム 刀</div>
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-crimson-dim to-transparent my-2.5" />

      {/* Profile Switcher */}
      <div className="flex flex-col gap-1.5 mb-2.5">
        {(Object.keys(profiles) as UserProfile[]).map((id) => {
          const profile = profiles[id];
          const isActive = id === activeProfileId;
          return (
            <button
              key={id}
              onClick={() => { setActiveProfile(id); setActiveTab('journal'); }}
              className={`flex items-center gap-2 px-1.5 py-2 rounded-md cursor-pointer font-body text-[0.82rem] text-left transition-all border-l-2 w-full ${
                isActive 
                  ? 'bg-[rgba(193,18,31,0.12)] border-crimson text-ghost animate-flicker' 
                  : 'bg-transparent border-transparent text-ghost-dim hover:bg-white/5 hover:text-ghost'
              }`}
            >
              <div 
                className="w-[30px] h-[30px] rounded-full border-2 flex items-center justify-center font-bold text-[0.72rem] bg-black/40 text-ghost flex-shrink-0"
                style={{ 
                  borderColor: isActive ? 'var(--color-crimson)' : 'var(--color-gold-dim)',
                  boxShadow: isActive ? '0 0 8px rgba(193,18,31,0.7)' : 'none',
                  color: isActive ? profile.color : 'var(--color-ghost)'
                }}
              >
                {id.substring(0, 2).toUpperCase()}
              </div>
              <span className="truncate">{id}</span>
            </button>
          );
        })}
      </div>

      <div className="h-px bg-gradient-to-r from-transparent via-crimson-dim to-transparent my-2.5" />

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1 mt-1">
        {navItems.map(item => {
          const isActive = activeTab === item.id;
          return (
            <div 
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`px-2 py-2 font-title text-[0.78rem] tracking-[0.04em] cursor-pointer border-l-2 transition-all rounded-r-md ${
                isActive 
                  ? 'border-crimson text-crimson' 
                  : 'border-transparent text-[rgba(240,234,214,0.5)] hover:text-gold hover:bg-white/5'
              }`}
              style={isActive ? { textShadow: '0 0 6px rgba(193,18,31,0.6)' } : {}}
            >
              {item.label}
              <span className="block font-body text-[0.62rem] text-gold-dim tracking-[2px] mt-[1px] opacity-70">
                {item.sub}
              </span>
            </div>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="text-[0.72rem] text-white/40 flex justify-between items-center pt-3 border-t border-white/5 mt-2">
        <span>{today}</span>
        <button onClick={openConfig} className="hover:text-gold hover:rotate-90 transition-all cursor-pointer">
          <Settings size={14} />
        </button>
      </div>
    </aside>
  );
}
