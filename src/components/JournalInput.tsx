import React, { useState, useEffect } from 'react';
import { useStore, profiles } from '../store';
import { format } from 'date-fns';

export default function JournalInput() {
  const { activeProfileId, logs, saveRawLog, generateReport, isGenerating } = useStore();
  const profile = profiles[activeProfileId];
  const today = format(new Date(), 'yyyy-MM-dd');
  
  const userLog = logs[today]?.[activeProfileId];
  const [text, setText] = useState(userLog?.raw || '');

  useEffect(() => {
    setText(logs[today]?.[activeProfileId]?.raw || '');
  }, [activeProfileId, logs, today]);

  const handleSave = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setText(e.target.value);
    saveRawLog(today, activeProfileId, e.target.value);
  };

  const handleGenerate = () => {
    if (!text.trim()) return;
    generateReport(today, activeProfileId);
  };

  return (
    <>
      <div className="mb-6">
        <h2 className="text-[1.9rem] text-crimson font-title tracking-[0.06em]" style={{ textShadow: '0 0 14px rgba(193,18,31,0.55)' }}>
          {profile.id.replace(' K.', '').replace(' A.', '').replace(' H.', '')}
        </h2>
        <div className="text-[0.75rem] text-gold tracking-[3px] mt-0.5 opacity-75">本日の日誌 — Today's Log</div>
      </div>
      
      <textarea
        value={text}
        onChange={handleSave}
        placeholder="Log your work here, demon slayer... What did you slay today?"
        className="flex-1 w-full min-h-[260px] bg-[rgba(240,234,214,0.04)] border border-[rgba(193,18,31,0.28)] rounded-[3px] p-[18px] text-ghost font-body text-[1rem] leading-[1.7] outline-none transition-all resize-none shadow-[inset_0_0_30px_rgba(0,0,0,0.5)] focus:border-crimson focus:shadow-[inset_0_0_30px_rgba(0,0,0,0.5),0_0_12px_rgba(193,18,31,0.28)] mb-4"
      />
      
      <div className="flex justify-end gap-2.5">
        <button
          onClick={handleGenerate}
          disabled={isGenerating || !text.trim()}
          className={`ds-btn flex items-center justify-center min-w-[140px] ${isGenerating ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isGenerating ? (
            <span className="w-5 h-5 rounded-full border-2 border-transparent border-t-crimson border-b-flame animate-[rotate_1s_linear_infinite] inline-block align-middle mr-2" />
          ) : null}
          {isGenerating ? 'Analyzing...' : 'Submit Log 提出'}
        </button>
      </div>
    </>
  );
}
