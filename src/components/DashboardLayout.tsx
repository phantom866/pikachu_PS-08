import { useState } from 'react';
import BloodMoon from './BloodMoon';
import Sidebar from './Sidebar';
import RightPanel from './RightPanel';
import APIModal from './APIModal';
import JournalInput from './JournalInput';
import WeeklyDigest from './WeeklyDigest';
import AlertDashboard from './AlertDashboard';
import { jsPDF } from 'jspdf';
import { useStore, profiles } from '../store';
import { format } from 'date-fns';

export default function DashboardLayout() {
  const [activeTab, setActiveTab] = useState('journal');
  const [isConfigOpen, setConfigOpen] = useState(false);
  const { logs } = useStore();
  
  const today = format(new Date(), 'yyyy-MM-dd');

  const handleExportMarkdown = () => {
    let md = `# STANDUP AI — STATUS REPORT\n**Date:** ${today}\n\n---\n\n`;
    const todayLogs = logs[today] || {};
    
    Object.keys(todayLogs).forEach(userId => {
      const log = todayLogs[userId as keyof typeof profiles];
      if (log && log.parsed) {
        md += `## ${userId}\n\n> ${log.raw}\n\n`;
        md += `### ✅ Done\n${log.parsed.done.map(d => `- ${d}`).join('\n') || '- None'}\n\n`;
        md += `### 🔄 Doing\n${log.parsed.doing.map(d => `- ${d}`).join('\n') || '- None'}\n\n`;
        md += `### 🚨 Blockers\n${log.parsed.blocked.map(d => `- ${d}`).join('\n') || '- None'}\n\n---\n\n`;
      }
    });

    const blob = new Blob([md], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `standup-${today}.md`;
    a.click();
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    
    // Background
    doc.setFillColor(15, 17, 26);
    doc.rect(0, 0, 210, 297, 'F');
    
    // Header section
    doc.setFillColor(193, 18, 31); // Crimson red
    doc.rect(0, 0, 210, 20, 'F');
    
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(16);
    doc.text(`TEAM INTELLIGENCE ENGINE`, 14, 14);
    
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(today, 196, 13, { align: 'right' });
    
    doc.setFontSize(22);
    doc.setTextColor(212, 175, 55); // gold
    doc.setFont("helvetica", "bold");
    doc.text('Daily Standup Report', 14, 35);
    
    // Separator
    doc.setDrawColor(212, 175, 55);
    doc.setLineWidth(0.5);
    doc.line(14, 40, 196, 40);
    
    let y = 50;
    const todayLogs = logs[today] || {};
    
    Object.keys(todayLogs).forEach(userId => {
      const log = todayLogs[userId as keyof typeof profiles];
      if (log && log.parsed) {
        
        // Add page break if needed
        if (y > 250) {
          doc.addPage();
          doc.setFillColor(15, 17, 26);
          doc.rect(0, 0, 210, 297, 'F');
          y = 20;
        }

        // User header
        doc.setFillColor(25, 28, 41);
        doc.rect(14, y - 5, 182, 10, 'F');
        
        doc.setFontSize(13);
        doc.setTextColor(240, 234, 214);
        doc.setFont("helvetica", "bold");
        doc.text(userId, 18, y + 2);
        
        doc.setFillColor(193, 18, 31);
        doc.rect(14, y - 5, 2, 10, 'F'); // Red left border
        
        // Clarity score tag
        if (log.parsed.clarityScore) {
          doc.setFontSize(8);
          doc.setTextColor(150, 150, 150);
          doc.text(`Clarity: ${log.parsed.clarityScore.toUpperCase()}`, 190, y + 1, { align: 'right' });
        }
        
        y += 12;
        
        // Raw text (muted)
        doc.setFont("helvetica", "italic");
        doc.setFontSize(8.5);
        doc.setTextColor(140, 140, 140);
        const splitRaw = doc.splitTextToSize(`"${log.raw}"`, 182);
        doc.text(splitRaw, 14, y);
        y += splitRaw.length * 4 + 4;

        // Structured Tasks
        if (log.parsed.done.length > 0) {
          doc.setTextColor(129, 199, 132); doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.text("DONE", 14, y); y+=5;
          doc.setFont("helvetica", "normal"); doc.setTextColor(200, 230, 200); doc.setFontSize(8.5);
          log.parsed.done.forEach(d => { 
            const splitD = doc.splitTextToSize(`+ ${d}`, 175);
            doc.text(splitD, 17, y); y += splitD.length * 4; 
          });
          y+=2;
        }

        if (log.parsed.doing.length > 0) {
          doc.setTextColor(100, 181, 246); doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.text("DOING", 14, y); y+=5;
          doc.setFont("helvetica", "normal"); doc.setTextColor(187, 222, 251); doc.setFontSize(8.5);
          log.parsed.doing.forEach(d => { 
            const splitD = doc.splitTextToSize(`> ${d}`, 175);
            doc.text(splitD, 17, y); y += splitD.length * 4; 
          });
          y+=2;
        }

        if (log.parsed.blocked.length > 0) {
          doc.setTextColor(229, 115, 115); doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.text("BLOCKED", 14, y); y+=5;
          doc.setFont("helvetica", "normal"); doc.setTextColor(255, 205, 210); doc.setFontSize(8.5);
          log.parsed.blocked.forEach(d => { 
            const splitD = doc.splitTextToSize(`! ${d}`, 175);
            doc.text(splitD, 17, y); y += splitD.length * 4; 
          });
          y+=2;
        }
        
        // Intelligence Insights
        if (log.parsed.problem || log.parsed.patternInsight || (log.parsed.action && log.parsed.action.length > 0)) {
           y += 2;
           doc.setFillColor(30, 20, 20);
           doc.rect(14, y - 4, 182, 0.5, 'F');
           y += 4;
           
           doc.setTextColor(255, 183, 77); doc.setFontSize(9); doc.setFont("helvetica", "bold"); doc.text("AI INSIGHTS & ACTIONS", 14, y); y+=5;
           doc.setFont("helvetica", "normal"); doc.setFontSize(8.5);
           
           if (log.parsed.problem) {
             doc.setTextColor(255, 224, 130);
             const splitProb = doc.splitTextToSize(`Problem: ${log.parsed.problem}`, 175);
             doc.text(splitProb, 17, y); y += splitProb.length * 4;
           }
           if (log.parsed.cause) {
             doc.setTextColor(255, 204, 128);
             const splitCause = doc.splitTextToSize(`Cause: ${log.parsed.cause}`, 175);
             doc.text(splitCause, 17, y); y += splitCause.length * 4;
           }
           if (log.parsed.impact) {
             doc.setTextColor(255, 171, 145);
             const splitImpact = doc.splitTextToSize(`Impact: ${log.parsed.impact}`, 175);
             doc.text(splitImpact, 17, y); y += splitImpact.length * 4;
           }
           if (log.parsed.patternInsight) {
             doc.setTextColor(239, 83, 80); doc.setFont("helvetica", "bold");
             doc.text(`[ALERT] Pattern: ${log.parsed.patternInsight}`, 17, y); 
             doc.setFont("helvetica", "normal"); y += 4;
           }
           
           if (log.parsed.action && log.parsed.action.length > 0) {
             y += 1;
             doc.setTextColor(79, 195, 247);
             doc.text("Recommended Next Steps:", 17, y); y+=4;
             log.parsed.action.forEach(act => {
                const splitAct = doc.splitTextToSize(`- ${act}`, 170);
                doc.text(splitAct, 20, y); y += splitAct.length * 4;
             });
           }
           y+=2;
        }

        y+=8; // Space between users
      }
    });

    doc.save(`standup-${today}.pdf`);
  };

  return (
    <div className="relative flex w-full h-screen overflow-hidden bg-midnight text-ghost">
      
      {/* 3D Background layer */}
      <div className="absolute inset-0 z-0 pointer-events-none opacity-80" id="particles">
        <BloodMoon />
      </div>

      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} openConfig={() => setConfigOpen(true)} />
      
      {/* Center Panel */}
      <main className="flex-1 p-[32px_36px] relative overflow-y-auto overflow-x-hidden bg-black/25 z-10 backdrop-blur-[2px]">
        
        {activeTab === 'journal' && (
          <div className="flex flex-col min-h-full animate-slashIn">
            <JournalInput />
          </div>
        )}

        {activeTab === 'timeline' && (
           <div className="flex flex-col min-h-full animate-slashIn">
             <div className="mb-6">
               <h2 className="text-[1.9rem] text-crimson font-title tracking-[0.06em]" style={{ textShadow: '0 0 14px rgba(193,18,31,0.55)' }}>Timeline</h2>
               <div className="text-[0.75rem] text-gold tracking-[3px] mt-0.5 opacity-75">歴史的記録 — Historical Record</div>
             </div>
             <div className="glass-panel p-5">
               <p className="text-white/40 italic text-sm text-center">Timeline viewer disabled in UI for this layout demo, refer to journal logs individually.</p>
             </div>
           </div>
        )}

        {activeTab === 'blockers' && (
           <div className="flex flex-col min-h-full animate-slashIn">
             <div className="mb-6">
               <h2 className="text-[1.9rem] text-crimson font-title tracking-[0.06em]" style={{ textShadow: '0 0 14px rgba(193,18,31,0.55)' }}>Active Blockers</h2>
               <div className="text-[0.75rem] text-gold tracking-[3px] mt-0.5 opacity-75">障害と課題 — Obstacles & Challenges</div>
             </div>
             <AlertDashboard />
           </div>
        )}

        {activeTab === 'digest' && (
          <div className="flex flex-col min-h-full animate-slashIn">
            <div className="mb-6">
              <h2 className="text-[1.9rem] text-crimson font-title tracking-[0.06em]" style={{ textShadow: '0 0 14px rgba(193,18,31,0.55)' }}>Weekly Digest</h2>
              <div className="text-[0.75rem] text-gold tracking-[3px] mt-0.5 opacity-75">週次報告書 — Weekly Report</div>
            </div>
            <WeeklyDigest />
          </div>
        )}

        {activeTab === 'export' && (
          <div className="flex flex-col min-h-full animate-slashIn">
            <div className="mb-6">
              <h2 className="text-[1.9rem] text-crimson font-title tracking-[0.06em]" style={{ textShadow: '0 0 14px rgba(193,18,31,0.55)' }}>Export Reports</h2>
              <div className="text-[0.75rem] text-gold tracking-[3px] mt-0.5 opacity-75">データ出力 — Data Output</div>
            </div>
            
            <div className="glass-panel p-5 mt-4">
               <p className="text-[0.88rem] text-ghost-dim mb-[18px]">
                 Export today's standup logs for all members. For a full weekly report, generate the digest first.
               </p>
               <div className="flex gap-[14px] flex-wrap mt-[20px]">
                 <button className="ds-btn" onClick={handleExportMarkdown}>Export Markdown 📜</button>
                 <button className="ds-btn border-crimson/70 text-[rgba(240,234,214,0.6)]" onClick={handleExportPDF}>Export PDF 巻物</button>
               </div>
            </div>
          </div>
        )}

      </main>

      <RightPanel />
      
      <APIModal isOpen={isConfigOpen} onClose={() => setConfigOpen(false)} />
    </div>
  );
}
