import { useStore } from '../store';
import { format } from 'date-fns';

export default function WeeklyDigest() {
  const { logs, activeProfileId } = useStore();
  const today = format(new Date(), 'yyyy-MM-dd');

  const userLog = logs[today]?.[activeProfileId];

  const handleGenerateDigest = () => {
    alert("In this demo, the Weekly Digest pulls from the daily parsed logs.");
  };

  if (!userLog?.hasGenerated || !userLog.parsed) {
    return (
      <>
        <button className="ds-btn w-[280px]" onClick={handleGenerateDigest}>Generate Weekly Digest 週報</button>
        <div className="glass-panel p-6 flex flex-col items-center justify-center opacity-50 min-h-[100px] mt-[18px]">
          <p className="text-sm italic text-ghost-dim">Generate a log first to see the digest output format.</p>
        </div>
      </>
    );
  }

  const p = userLog.parsed;
  const { done, doing, blocked, clarityScore, problem, cause, impact, severity, confidence, patternDetection, dependencyAnalysis, action, systemInsight } = p;

  const healthStatus = blocked.length === 0 ? 'HEALTHY' : blocked.length <= 1 ? 'CAUTION' : 'CRITICAL';
  const healthColor =
    healthStatus === 'HEALTHY' ? { bg: 'rgba(27,94,32,0.25)', border: '#388e3c', text: '#66bb6a', dot: '#4caf50' } :
    healthStatus === 'CAUTION' ? { bg: 'rgba(230,81,0,0.2)',  border: '#ef6c00', text: '#ffa726', dot: '#ff9800' } :
                                  { bg: 'rgba(183,28,28,0.25)', border: '#c62828', text: '#ef5350', dot: '#f44336' };

  const severityColor: Record<string, { bg: string; border: string; text: string }> = {
    High:   { bg: 'rgba(183,28,28,0.25)', border: '#c62828', text: '#ef5350' },
    Medium: { bg: 'rgba(230,81,0,0.2)',   border: '#ef6c00', text: '#ffa726' },
    Low:    { bg: 'rgba(27,94,32,0.2)',   border: '#388e3c', text: '#66bb6a' },
  };

  return (
    <>
      <button className="ds-btn w-[280px]" onClick={handleGenerateDigest}>Generate Weekly Digest 週報</button>

      <div className="mt-[18px] rounded-xl overflow-hidden border border-white/10 shadow-[0_8px_40px_rgba(0,0,0,0.6)]">

        {/* ── TEAM HEALTH HEADER ── */}
        <div className="relative px-6 py-5 bg-gradient-to-r from-[#0d0f1c] via-[#121525] to-[#0d0f1c] border-b border-white/8">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-crimson to-transparent" />

          <div className="flex justify-between items-center">
            <div>
              <div className="text-[0.55rem] text-gold opacity-60 font-mono tracking-widest uppercase mb-1">週次報告 · Weekly Report</div>
              <h3 className="text-white font-bold text-[1.05rem] tracking-[0.1em] uppercase" style={{ fontFamily: 'var(--font-title, serif)' }}>
                Team Health
              </h3>
            </div>
            <div className="flex items-center gap-2 px-4 py-1.5 rounded-full text-[0.75rem] font-bold tracking-widest uppercase border"
              style={{ background: healthColor.bg, borderColor: healthColor.border, color: healthColor.text }}>
              <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: healthColor.dot, boxShadow: `0 0 6px ${healthColor.dot}` }} />
              {healthStatus}
            </div>
          </div>

          {/* Stats Strip */}
          <div className="flex gap-3 mt-4">
            {[
              { label: 'Done',      value: done.length,    color: '#66bb6a' },
              { label: 'Doing',     value: doing.length,   color: '#64b5f6' },
              { label: 'Blocked',   value: blocked.length, color: '#ef5350' },
              { label: 'Clarity',   value: clarityScore ?? 'N/A', color: '#ffb74d' },
            ].map(stat => (
              <div key={stat.label} className="flex-1 bg-white/5 rounded-lg px-2 py-2.5 border border-white/8 text-center">
                <div className="font-bold text-[1.15rem]" style={{ color: stat.color }}>{stat.value}</div>
                <div className="text-[0.6rem] text-white/35 uppercase tracking-widest mt-0.5">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ── BODY ── */}
        <div className="bg-[#0c0e1a] divide-y divide-white/[0.05]">

          {/* 1. Executive Summary */}
          <div className="px-6 py-4">
            <SectionLabel icon="📋" text="Executive Summary" />
            <p className="text-white/55 text-[0.85rem] leading-[1.7] mt-2">
              This week demonstrated{' '}
              <span className="text-[#66bb6a] font-semibold">{done.length} completed</span> task{done.length !== 1 ? 's' : ''} and{' '}
              <span className="text-[#64b5f6] font-semibold">{doing.length} in-progress</span>, with{' '}
              <span className="font-semibold" style={{ color: blocked.length > 0 ? '#ef5350' : '#66bb6a' }}>
                {blocked.length} blocker{blocked.length !== 1 ? 's' : ''}
              </span>{' '}identified. Clarity is rated <span className="font-semibold text-[#ffb74d]">{clarityScore}</span>.
            </p>
          </div>

          {/* 2. AI Insight */}
          {(problem || severity) && (
            <div className="px-6 py-4">
              <SectionLabel icon="🧠" text="AI Insight" color="#ef5350" />
              <div className="mt-3 bg-[#1a0b0e] border border-crimson/25 rounded-lg p-4 relative overflow-hidden">
                <div className="absolute top-0 left-0 w-[2px] h-full bg-gradient-to-b from-crimson to-transparent" />
                <div className="space-y-2 pl-1">
                  {problem && <InsightRow label="Problem" value={problem} lc="#ef5350" />}
                  {cause   && <InsightRow label="Cause"   value={cause}   lc="#ffa726" />}
                  {impact  && <InsightRow label="Impact"  value={impact}  lc="#ff7043" />}
                </div>
                {(severity || confidence != null) && (
                  <div className="flex items-center gap-3 mt-3 pt-3 border-t border-white/[0.06]">
                    {severity && (
                      <span className="text-[0.65rem] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider"
                        style={{ background: severityColor[severity]?.bg, borderColor: severityColor[severity]?.border, color: severityColor[severity]?.text }}>
                        {severity} Severity
                      </span>
                    )}
                    {confidence != null && (
                      <div className="flex-1">
                        <div className="flex justify-between text-[0.6rem] text-white/40 mb-1">
                          <span>AI Confidence</span>
                          <span className="text-white/70 font-semibold">{confidence}%</span>
                        </div>
                        <div className="h-1.5 bg-white/8 rounded-full overflow-hidden">
                          <div className="h-full rounded-full bg-gradient-to-r from-[#ef5350] to-[#ffa726] transition-all duration-700"
                            style={{ width: `${confidence}%` }} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. Pattern Detection */}
          {patternDetection && (
            <div className="px-6 py-4">
              <SectionLabel icon="🔍" text="Pattern Detection" color="#ffb74d" />
              <div className={`mt-3 text-[0.83rem] rounded-lg px-4 py-3 border leading-relaxed ${
                patternDetection.startsWith('Silent Blocker')
                  ? 'bg-[#ff6f00]/8 border-[#ff6f00]/25 text-[#ffa726]'
                  : 'bg-[#1b5e20]/10 border-[#388e3c]/25 text-[#66bb6a]'
              }`}>
                <span className="mr-1">{patternDetection.startsWith('Silent Blocker') ? '⚠' : '✓'}</span>
                {patternDetection}
              </div>
            </div>
          )}

          {/* 4. Dependency Analysis */}
          {dependencyAnalysis && (
            <div className="px-6 py-4">
              <SectionLabel icon="🔗" text="Dependency Analysis" color="#64b5f6" />
              <div className="mt-3 bg-[#0b121a] border border-[#1565c0]/25 rounded-lg px-4 py-3 text-[0.83rem] text-[#90caf9] leading-relaxed">
                {dependencyAnalysis}
              </div>
            </div>
          )}

          {/* 5. Milestones */}
          <div className="px-6 py-4">
            <SectionLabel icon="🏆" text="Milestones" color="#66bb6a" />
            <ul className="mt-3 space-y-1.5">
              {done.length > 0
                ? done.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[0.84rem] text-white/75 animate-fadeUp" style={{ animationDelay: `${idx * 0.07}s` }}>
                      <span className="mt-0.5 text-[#66bb6a] text-xs shrink-0">✓</span> {item}
                    </li>
                  ))
                : <li className="text-white/30 italic text-[0.83rem]">None identified</li>
              }
            </ul>
          </div>

          {/* 6. Open Blockers */}
          <div className="px-6 py-4">
            <SectionLabel icon="🚨" text="Open Blockers" color="#ef5350" />
            <ul className="mt-3 space-y-1.5">
              {blocked.length > 0
                ? blocked.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-[0.84rem] text-[#ef9a9a] rounded-lg px-3 py-2 animate-fadeUp"
                      style={{ background: 'rgba(244,67,54,0.07)', border: '1px solid rgba(244,67,54,0.15)', animationDelay: `${idx * 0.07}s` }}>
                      <span className="mt-0.5 text-[#ef5350] text-xs shrink-0">✕</span> {item}
                    </li>
                  ))
                : <li className="text-[#66bb6a] text-[0.83rem] flex items-center gap-2">
                    <span>✓</span> None detected — team is clear!
                  </li>
              }
            </ul>
          </div>

          {/* 7. Action Plan */}
          {action && action.length > 0 && (
            <div className="px-6 py-4">
              <SectionLabel icon="⚡" text="Action Plan" color="#64b5f6" />
              <ol className="mt-3 space-y-2">
                {action.map((act, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-[0.84rem] text-[#90caf9] animate-fadeUp" style={{ animationDelay: `${idx * 0.07}s` }}>
                    <span className="shrink-0 w-5 h-5 rounded-full bg-[#1565c0]/35 border border-[#1565c0]/50 text-[0.6rem] flex items-center justify-center text-[#64b5f6] font-bold mt-0.5">
                      {idx + 1}
                    </span>
                    <span className="leading-relaxed">{act}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* 8. System Insight */}
          {systemInsight && (
            <div className="px-6 py-4">
              <SectionLabel icon="💡" text="System Insight" color="#ce93d8" />
              <div className="mt-3 text-[0.84rem] text-[#ce93d8] italic leading-relaxed bg-[#4a148c]/10 border border-[#7b1fa2]/25 rounded-lg px-4 py-3">
                {systemInsight}
              </div>
            </div>
          )}

        </div>

        {/* ── FOOTER ── */}
        <div className="px-6 py-3 bg-[#0a0c17] border-t border-white/[0.05] flex justify-between items-center">
          <span className="text-[0.65rem] text-white/20 font-mono tracking-widest uppercase">Standup AI · {today}</span>
          <span className="text-[0.65rem] text-white/20 font-mono tracking-widest uppercase">Team Intelligence Engine</span>
        </div>

      </div>
    </>
  );
}

// ── Helpers ──────────────────────────────────────────────────
function SectionLabel({ icon, text, color = '#d4af37' }: { icon: string; text: string; color?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="text-sm">{icon}</span>
      <span className="text-[0.65rem] font-bold tracking-[0.18em] uppercase" style={{ color }}>{text}</span>
      <div className="flex-1 h-px ml-1" style={{ background: `linear-gradient(to right, ${color}30, transparent)` }} />
    </div>
  );
}

function InsightRow({ label, value, lc }: { label: string; value: string; lc: string }) {
  return (
    <div className="flex gap-2 text-[0.83rem] leading-[1.6]">
      <span className="font-bold shrink-0 w-[55px]" style={{ color: lc }}>{label}:</span>
      <span className="text-white/65">{value}</span>
    </div>
  );
}
