import { useStore } from '../store';
import type { UserProfile } from '../store';
import { format } from 'date-fns';

export default function RightPanel() {
  const { logs, activeProfileId, isGenerating } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const activeLog = logs[today]?.[activeProfileId];

  const allLogs = logs[today] || {};
  const blockedUsers = Object.keys(allLogs).filter(userId => {
    const log = allLogs[userId as UserProfile];
    return log?.parsed?.blocked && log.parsed.blocked.length > 0;
  }) as UserProfile[];

  const p = activeLog?.parsed;

  const severityColor = {
    High:   { bg: 'rgba(183,28,28,0.25)', border: '#c62828', text: '#ef5350' },
    Medium: { bg: 'rgba(230,81,0,0.2)',   border: '#ef6c00', text: '#ffa726' },
    Low:    { bg: 'rgba(27,94,32,0.2)',   border: '#388e3c', text: '#66bb6a' },
  };

  return (
    <aside className="w-[300px] min-w-[300px] bg-black/50 border-l border-crimson-dim flex flex-col shadow-[-4px_0_20px_rgba(0,0,0,0.6)] overflow-hidden backdrop-blur-md relative z-10">

      {/* ── TEAM INTELLIGENCE HEADER ── */}
      <div className="px-5 py-4 border-b border-[rgba(193,18,31,0.2)] flex justify-between items-center shrink-0">
        <span className="font-title text-[0.88rem] tracking-[0.1em] text-ghost uppercase">Team Intelligence</span>
        <span className={`inline-block px-3 py-0.5 rounded-full text-[0.7rem] font-bold tracking-wide border ${
          isGenerating
            ? 'bg-[rgba(249,168,37,0.15)] border-[#f9a825] text-[#fff59d]'
            : activeLog?.hasGenerated
            ? 'bg-[rgba(21,101,192,0.2)] border-[#1565c0] text-[#90caf9]'
            : 'bg-white/5 border-white/10 text-white/30'
        }`}>
          {isGenerating ? 'Processing...' : activeLog?.hasGenerated ? 'Ready' : 'Pending'}
        </span>
      </div>

      {/* ── SCROLLABLE BODY ── */}
      <div className="flex-1 overflow-y-auto">
        {!activeLog?.hasGenerated ? (
          <div className="p-5 text-white/30 italic text-center text-[0.84rem] mt-8">
            Submit a log to activate<br />the Intelligence Engine...
          </div>
        ) : (
          <div className="divide-y divide-white/[0.05]">

            {/* 1. Structured Summary */}
            <section className="px-5 py-4">
              <PanelLabel icon="📋" text="Structured Summary" />
              <div className="mt-3 space-y-2.5">
                <TagList label="Done"    items={p?.done    ?? []} color="#66bb6a" emptyText="None" />
                <TagList label="Doing"   items={p?.doing   ?? []} color="#64b5f6" emptyText="None" />
                <TagList label="Blocked" items={p?.blocked ?? []} color="#ef5350" emptyText="None" />
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="text-[0.65rem] text-white/35 uppercase tracking-widest">Clarity</span>
                <span className={`text-[0.7rem] font-bold px-2 py-0.5 rounded border ${
                  p?.clarityScore === 'High'   ? 'border-[#388e3c] text-[#66bb6a] bg-[#1b5e20]/20' :
                  p?.clarityScore === 'Medium' ? 'border-[#ef6c00] text-[#ffa726] bg-[#e65100]/15' :
                                                 'border-[#c62828] text-[#ef5350] bg-[#b71c1c]/15'
                }`}>{p?.clarityScore ?? 'N/A'}</span>
              </div>
            </section>

            {/* 2. AI Insight */}
            {(p?.problem || p?.severity) && (
              <section className="px-5 py-4">
                <PanelLabel icon="🧠" text="AI Insight" color="#ef5350" />
                <div className="mt-3 bg-[#1a0b0e] border border-crimson/30 rounded-lg p-3 relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-[2px] h-full bg-gradient-to-b from-crimson to-transparent" />
                  <div className="space-y-1.5 pl-1">
                    {p?.problem && <InsightRow label="Problem" value={p.problem} lc="#ef5350" />}
                    {p?.cause   && <InsightRow label="Cause"   value={p.cause}   lc="#ffa726" />}
                    {p?.impact  && <InsightRow label="Impact"  value={p.impact}  lc="#ff7043" />}
                  </div>
                  {(p?.severity || p?.confidence != null) && (
                    <div className="flex items-center gap-2 mt-3 pt-2 border-t border-white/[0.07]">
                      {p?.severity && (
                        <span className="text-[0.65rem] font-bold px-2 py-0.5 rounded border uppercase tracking-wider"
                          style={{ background: severityColor[p.severity].bg, borderColor: severityColor[p.severity].border, color: severityColor[p.severity].text }}>
                          {p.severity} Severity
                        </span>
                      )}
                      {p?.confidence != null && (
                        <div className="flex-1">
                          <div className="flex justify-between text-[0.6rem] text-white/40 mb-0.5">
                            <span>Confidence</span>
                            <span>{p.confidence}%</span>
                          </div>
                          <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                            <div className="h-full rounded-full bg-gradient-to-r from-[#ef5350] to-[#ffa726]"
                              style={{ width: `${p.confidence}%` }} />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* 3. Pattern Detection */}
            {p?.patternDetection && (
              <section className="px-5 py-4">
                <PanelLabel icon="🔍" text="Pattern Detection" color="#ffb74d" />
                <div className={`mt-3 text-[0.8rem] rounded-lg px-3 py-2.5 border leading-relaxed ${
                  p.patternDetection.startsWith('Silent Blocker')
                    ? 'bg-[#ff6f00]/10 border-[#ff6f00]/30 text-[#ffb74d]'
                    : 'bg-[#1b5e20]/10 border-[#388e3c]/30 text-[#66bb6a]'
                }`}>
                  {p.patternDetection.startsWith('Silent Blocker') ? '⚠ ' : '✓ '}
                  {p.patternDetection}
                </div>
              </section>
            )}

            {/* 4. Dependency Analysis */}
            {p?.dependencyAnalysis && (
              <section className="px-5 py-4">
                <PanelLabel icon="🔗" text="Dependency Analysis" color="#64b5f6" />
                <div className="mt-3 bg-[#0b121a] border border-[#1565c0]/30 rounded-lg px-3 py-2.5 text-[0.8rem] text-[#90caf9] leading-relaxed">
                  {p.dependencyAnalysis}
                </div>
              </section>
            )}

            {/* 5. Action Plan */}
            {p?.action && p.action.length > 0 && (
              <section className="px-5 py-4">
                <PanelLabel icon="⚡" text="Action Plan" color="#64b5f6" />
                <ol className="mt-3 space-y-2">
                  {p.action.map((act, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-[0.8rem] text-[#90caf9]">
                      <span className="shrink-0 w-5 h-5 rounded-full bg-[#1565c0]/30 border border-[#1565c0]/50 text-[0.6rem] flex items-center justify-center text-[#64b5f6] font-bold mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{act}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* 6. System Insight */}
            {p?.systemInsight && (
              <section className="px-5 py-4">
                <PanelLabel icon="💡" text="System Insight" color="#ce93d8" />
                <div className="mt-3 text-[0.82rem] text-[#ce93d8] italic leading-relaxed bg-[#4a148c]/10 border border-[#7b1fa2]/25 rounded-lg px-3 py-2.5">
                  {p.systemInsight}
                </div>
              </section>
            )}

          </div>
        )}
      </div>

      {/* ── BLOCKER ALERT ── */}
      <div className={`border-t border-[rgba(193,18,31,0.2)] shrink-0 ${blockedUsers.length > 0 ? 'animate-redPulse' : ''}`}>
        <div className="px-5 py-3 flex justify-between items-center">
          <span className="font-title text-[0.85rem] tracking-[0.08em] text-[#e57373] uppercase">Blocker Alert</span>
          <span className="inline-block px-2.5 py-0.5 rounded-full text-[0.7rem] font-bold tracking-wide bg-[rgba(193,18,31,0.2)] border border-crimson text-[#ef9a9a]">
            {blockedUsers.length}
          </span>
        </div>
        <div className="px-5 pb-4 space-y-2 max-h-[160px] overflow-y-auto">
          {blockedUsers.length === 0 ? (
            <p className="text-white/30 italic text-center py-3 text-[0.82rem]">No active blockers.</p>
          ) : (
            blockedUsers.map(id => {
              const log = allLogs[id]?.parsed;
              return (
                <div key={id} className="bg-[rgba(193,18,31,0.12)] border border-crimson-dim rounded-md p-2.5">
                  <div className="text-gold font-title text-[0.72rem] tracking-wider mb-1 uppercase">{id}</div>
                  <div className="text-white/60 text-[0.78rem] leading-relaxed">{log?.blocked.join('; ')}</div>
                </div>
              );
            })
          )}
        </div>
      </div>

    </aside>
  );
}

// ── Helpers ──────────────────────────────────────────────────
function PanelLabel({ icon, text, color = '#d4af37' }: { icon: string; text: string; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-[0.8rem]">{icon}</span>
      <span className="text-[0.65rem] font-bold tracking-[0.18em] uppercase" style={{ color }}>{text}</span>
      <div className="flex-1 h-px" style={{ background: `linear-gradient(to right, ${color}30, transparent)` }} />
    </div>
  );
}

function TagList({ label, items, color, emptyText }: { label: string; items: string[]; color: string; emptyText: string }) {
  return (
    <div>
      <div className="text-[0.6rem] uppercase tracking-widest mb-1" style={{ color }}>{label}</div>
      {items.length > 0 ? (
        <ul className="space-y-0.5">
          {items.map((item, i) => (
            <li key={i} className="text-[0.79rem] text-white/70 flex items-start gap-1.5">
              <span style={{ color }} className="text-[0.6rem] mt-0.5 shrink-0">▸</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      ) : (
        <span className="text-[0.79rem] text-white/25 italic">{emptyText}</span>
      )}
    </div>
  );
}

function InsightRow({ label, value, lc }: { label: string; value: string; lc: string }) {
  return (
    <div className="flex gap-1.5 text-[0.79rem] leading-[1.55]">
      <span className="font-bold shrink-0 w-[52px]" style={{ color: lc }}>{label}:</span>
      <span className="text-white/65">{value}</span>
    </div>
  );
}
