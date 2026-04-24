import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { get, set, del } from 'idb-keyval';

export type UserProfile = 'Tanjiro K.' | 'Nezuko K.' | 'Zenitsu A.' | 'Inosuke H.';

export interface ProfileData {
  id: UserProfile;
  role: string;
  color: string;
  avatarUrl: string;
}

export const profiles: Record<UserProfile, ProfileData> = {
  'Tanjiro K.': { id: 'Tanjiro K.', role: 'Water/Sun Breathing', color: '#2e7d32', avatarUrl: 'https://i.pravatar.cc/150?u=tanjiro' },
  'Nezuko K.': { id: 'Nezuko K.', role: 'Demon Arts', color: '#c2185b', avatarUrl: 'https://i.pravatar.cc/150?u=nezuko' },
  'Zenitsu A.': { id: 'Zenitsu A.', role: 'Thunder Breathing', color: '#f9a825', avatarUrl: 'https://i.pravatar.cc/150?u=zenitsu' },
  'Inosuke H.': { id: 'Inosuke H.', role: 'Beast Breathing', color: '#4fc3f7', avatarUrl: 'https://i.pravatar.cc/150?u=inosuke' }
};

export interface ParsedReport {
  // Structured Summary
  done: string[];
  doing: string[];
  blocked: string[];
  urgency: 'low' | 'medium' | 'high';
  clarityScore: 'Low' | 'Medium' | 'High';

  // AI Insight
  problem: string | null;
  cause: string | null;
  impact: string | null;
  severity: 'Low' | 'Medium' | 'High' | null;
  confidence: number | null; // 0–100

  // Pattern Detection
  patternDetection: string | null; // e.g. "Silent Blocker Detected: ..." or "No pattern risk detected"

  // Dependency Analysis
  dependencyAnalysis: string | null;

  // Action Plan
  action: string[];

  // One-Line System Insight
  systemInsight: string | null;
}

export interface JournalEntry {
  raw: string;
  parsed: ParsedReport | null;
  hasGenerated: boolean;
}

export type DailyLogs = Record<string, Record<UserProfile, JournalEntry>>;

interface AppState {
  activeProfileId: UserProfile;
  setActiveProfile: (id: UserProfile) => void;

  apiKey: string;
  setApiKey: (key: string) => void;

  logs: DailyLogs;
  saveRawLog: (date: string, userId: UserProfile, text: string) => void;
  generateReport: (date: string, userId: UserProfile) => void;

  isGenerating: boolean;
}

const idbStorage = {
  getItem: async (name: string): Promise<string | null> => (await get(name)) || null,
  setItem: async (name: string, value: string): Promise<void> => await set(name, value),
  removeItem: async (name: string): Promise<void> => await del(name),
};

const blockedWords = ['waiting', 'stuck', 'issue', 'blocked', 'error', 'delayed', 'scared', 'missing', 'not working', 'broken'];
const doneWords = ['finished', 'completed', 'fixed', 'slayed', 'defeated', 'deployed', 'resolved', 'done'];
const doingWords = ['working', 'building', 'implementing', 'testing', 'investigating', 'training', 'developing'];
const dependencyWords = ['waiting for', 'depends on', 'frontend', 'backend', 'api', 'service', 'team'];

const simulateAIParse = (text: string): ParsedReport => {
  const lower = text.toLowerCase();
  const sentences = text.split(/[.|,|;|!|\n]+/).map(s => s.trim()).filter(Boolean);

  const done: string[] = [];
  const doing: string[] = [];
  const blocked: string[] = [];
  let blockedCount = 0;

  sentences.forEach(sentence => {
    const sl = sentence.toLowerCase();
    let categorized = false;

    if (blockedWords.some(w => sl.includes(w))) {
      blocked.push(sentence);
      blockedCount++;
      categorized = true;
    } else if (doneWords.some(w => sl.includes(w))) {
      done.push(sentence);
      categorized = true;
    } else if (doingWords.some(w => sl.includes(w))) {
      doing.push(sentence);
      categorized = true;
    }

    if (!categorized) doing.push(sentence);
  });

  // Dependency detection
  const hasDependency = dependencyWords.some(w => lower.includes(w));
  let dependencyAnalysis: string | null = null;
  if (hasDependency) {
    if (lower.includes('frontend') && lower.includes('backend')) {
      dependencyAnalysis = 'Frontend is dependent on the backend API, creating a cross-team dependency that could delay integration.';
    } else if (lower.includes('api')) {
      dependencyAnalysis = 'Work is dependent on an external API or service being available and stable.';
    } else {
      dependencyAnalysis = 'A cross-team or cross-system dependency is implied. Coordination may be required.';
    }
  }

  // Pattern / silent blocker detection
  let patternDetection = 'No pattern risk detected';
  if (blockedCount >= 2) {
    patternDetection = 'Silent Blocker Detected: Multiple unresolved blockers suggest recurring impediment rather than isolated issue.';
  } else if (lower.includes('still') || lower.includes('again') || lower.includes('same')) {
    patternDetection = 'Silent Blocker Detected: Language implies repeated or stagnant issue that has not been addressed over time.';
  }

  // Severity
  let severity: 'Low' | 'Medium' | 'High' | null = null;
  if (blockedCount > 0) severity = blockedCount >= 2 ? 'High' : 'Medium';

  // Confidence
  const confidence = blockedCount > 0 ? (70 + Math.min(blockedCount * 10, 25)) : null;

  // Infer actions
  let action: string[] = ['Continue current execution and track progress daily'];
  if (blockedCount > 0) {
    if (lower.includes('api')) {
      action = [
        'Check API endpoint status and review error logs immediately',
        'Set up a mock API layer to unblock frontend development',
        'Schedule a sync with the API owner to align on resolution timeline',
      ];
    } else {
      action = [
        'Identify the exact blocker and assign a responsible owner',
        'Isolate the affected component and implement a temporary workaround',
        'Escalate to team lead if not resolved within the same sprint cycle',
      ];
    }
  }

  // System Insight
  let systemInsight: string | null = null;
  if (blockedCount > 0) {
    systemInsight = '"Team progress is at risk — a critical dependency is unresolved and needs immediate escalation."';
  } else if (done.length > doing.length) {
    systemInsight = '"Strong execution velocity — team is delivering ahead of expected pace."';
  } else {
    systemInsight = '"Work is progressing steadily with no immediate risk to delivery timeline."';
  }

  return {
    done,
    doing,
    blocked,
    urgency: blockedCount > 0 ? 'high' : 'low',
    clarityScore: sentences.length < 2 ? 'Low' : blockedCount > 0 ? 'Medium' : 'High',
    problem: blockedCount > 0 ? 'Development progress is blocked by an unresolved issue.' : null,
    cause: blockedCount > 0 ? 'A dependency or system-level failure is preventing task completion.' : null,
    impact: blockedCount > 0 ? 'Feature integration is delayed, affecting downstream team deliverables.' : null,
    severity,
    confidence,
    patternDetection,
    dependencyAnalysis,
    action,
    systemInsight,
  };
};

const AI_SYSTEM_PROMPT = `You are an advanced Team Intelligence Engine.

Your role is to analyze a developer's daily work log and generate deep, structured, and actionable insights that reflect real-world team dynamics.

OUTPUT FORMAT — Return ONLY a valid JSON object with no markdown fences, no explanation. Shape:
{
  "done": string[],
  "doing": string[],
  "blocked": string[],
  "urgency": "low" | "medium" | "high",
  "clarityScore": "Low" | "Medium" | "High",
  "problem": string | null,
  "cause": string | null,
  "impact": string | null,
  "severity": "Low" | "Medium" | "High" | null,
  "confidence": number | null,
  "patternDetection": string | null,
  "dependencyAnalysis": string | null,
  "action": string[],
  "systemInsight": string | null
}

RULES:
- "patternDetection": if stagnation/repetition detected, write "Silent Blocker Detected: [reason]". Else write "No pattern risk detected".
- "dependencyAnalysis": describe cross-team/cross-system dependency if detected. Null if none.
- "action": exactly 3 specific, realistic steps — not generic like "investigate". Think like a real tech lead.
- "systemInsight": one powerful sentence summarizing the situation — like a manager's conclusion. Wrap in quotes.
- "confidence": 0–100 indicating how confident AI is in the insight, or null if no blocker.
- "severity": null if no blocker.
- Be professional, direct, and analytical.`;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      activeProfileId: 'Tanjiro K.',
      setActiveProfile: (id) => set({ activeProfileId: id }),

      apiKey: '',
      setApiKey: (key) => set({ apiKey: key }),

      logs: {},
      isGenerating: false,

      saveRawLog: (date, userId, text) => {
        set((state) => {
          const dateLogs = state.logs[date] || {};
          const userLog = dateLogs[userId] || { raw: '', parsed: null, hasGenerated: false };
          return {
            logs: { ...state.logs, [date]: { ...dateLogs, [userId]: { ...userLog, raw: text, hasGenerated: false } } }
          };
        });
      },

      generateReport: async (date, userId) => {
        set({ isGenerating: true });

        const state = get();
        const raw = state.logs[date]?.[userId]?.raw;
        if (!raw) {
          set({ isGenerating: false });
          return;
        }

        if (state.apiKey) {
          try {
            const res = await fetch("https://api.openai.com/v1/chat/completions", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${state.apiKey}`
              },
              body: JSON.stringify({
                model: "gpt-4o-mini",
                messages: [
                  { role: "system", content: AI_SYSTEM_PROMPT },
                  { role: "user", content: raw }
                ]
              })
            });
            if (res.ok) {
              const data = await res.json();
              let parsedStr = data.choices[0].message.content;
              parsedStr = parsedStr.replace(/```json|```/g, '').trim();
              const parsed = JSON.parse(parsedStr) as ParsedReport;
              set((st) => ({
                isGenerating: false,
                logs: { ...st.logs, [date]: { ...st.logs[date], [userId]: { raw, parsed, hasGenerated: true } } }
              }));
              return;
            }
          } catch (e) {
            console.error("API Call failed, falling back to simulated logic", e);
          }
        }

        // Fallback
        setTimeout(() => {
          set((st) => {
            const parsed = simulateAIParse(raw);
            return {
              isGenerating: false,
              logs: { ...st.logs, [date]: { ...st.logs[date], [userId]: { raw, parsed, hasGenerated: true } } }
            };
          });
        }, 1500);
      }
    }),
    {
      name: 'standup-ai-storage',
      //@ts-ignore
      storage: idbStorage
    }
  )
);
