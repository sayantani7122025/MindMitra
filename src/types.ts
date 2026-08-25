export interface OnboardingData {
  name: string;
  exam: 'NEET' | 'JEE' | 'CUET' | 'CAT' | 'GATE' | 'UPSC';
  examDate: string; // YYYY-MM-DD
  checkInTime: string; // HH:MM
  tone: 'gentle' | 'motivational' | 'straight-talk';
}

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  text: string;
  mood: number; // 1 to 5 (1 = very low, 5 = excellent)
  isSample?: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'companion';
  text: string;
  timestamp: string;
  isSystemWarning?: boolean;
}

export interface InsightsData {
  triggers: string[];
  pattern: string;
  summary: string;
  timestamp: string;
}

export interface ChatRequestPayload {
  message: string;
  history: { sender: 'user' | 'companion'; text: string }[];
  entries: JournalEntry[];
  profile: OnboardingData;
}

export interface ChatResponsePayload {
  reply: string;
  isUnsafe: boolean;
  detectedSigns?: string;
}

export interface InsightsRequestPayload {
  entries: JournalEntry[];
  profile: OnboardingData;
}
