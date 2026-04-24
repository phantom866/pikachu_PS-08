import { useStore, profiles } from '../store';
import type { UserProfile } from '../store';
import { format } from 'date-fns';

export default function AlertDashboard() {
  const { logs } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');
  const todayLogs = logs[today] || {};

  const blockedUsers = Object.keys(todayLogs).filter(userId => {
    const log = todayLogs[userId as UserProfile];
    return log?.parsed?.blocked && log.parsed.blocked.length > 0;
  }) as UserProfile[];

  if (blockedUsers.length === 0) {
    return (
      <div className="glass-panel p-6 text-center text-ghost-dim italic text-[0.88rem]">
        No active blockers! The path is clear. 🌸
      </div>
    );
  }

  return (
    <div className="glass-panel p-[22px] mt-[16px]">
      <div className="flex flex-col">
        {blockedUsers.map(userId => {
          const profile = profiles[userId];
          const blockedItems = todayLogs[userId].parsed!.blocked;
          
          return (
            <div key={userId} className="border-b border-[rgba(255,255,255,0.07)] py-[14px] flex justify-between items-start gap-3 last:border-0 hover:bg-white/5 px-2 transition-colors rounded-sm">
              <div>
                <div className="font-title text-[0.95rem] text-crimson flex items-center gap-2">
                  {userId}
                  <span className="text-[0.75rem] text-white/40 font-body"> ({profile.role})</span>
                </div>
                <div className="text-[0.88rem] text-ghost-dim leading-[1.45] mt-1.5 space-y-1 pl-1">
                  {blockedItems.map((item, idx) => (
                    <div key={idx} className="flex gap-2">
                      <span className="text-crimson">⚠</span>
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
              <button 
                className="ds-btn border-[rgba(193,18,31,0.7)] text-[rgba(240,234,214,0.6)] px-3 py-1 text-xs hover:bg-[rgba(193,18,31,0.35)]"
                onClick={() => {/* Mock resolve action */}}
              >
                Resolve
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
