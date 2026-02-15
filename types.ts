export interface BilingualContent {
  en: string;
  ar: string;
}

export interface KeyTerm {
  term: string;
  definition: string;
}

export interface DetailedPoint extends BilingualContent {
  keyTerms?: KeyTerm[];
}

export interface QuestionOption {
  text: BilingualContent;
  isCorrect: boolean;
}

export interface ExamQuestion {
  question: BilingualContent;
  options: QuestionOption[];
  explanation: BilingualContent;
}

export interface SectionAnalysis {
  title: BilingualContent;
  coreConcept: BilingualContent;
  detailedContent: DetailedPoint[]; 
  examQuestion: ExamQuestion;
}

export interface StudyGuide {
  topic: BilingualContent;
  initialScan: BilingualContent;
  sections: SectionAnalysis[];
}

export interface HistoryItem {
  id: string;
  fileName: string;
  timestamp: number;
  data: StudyGuide;
}

export interface LoadingState {
  status: 'idle' | 'uploading' | 'analyzing' | 'complete' | 'error';
  message?: string;
}

// New Types for Study Planner
export type StudyPace = 'cramming' | 'standard' | 'deep_dive';

export interface StudySession {
  day: string; // e.g., "Day 1" or "Morning Session"
  focus: string;
  tasks: string[];
  reviewTargets: string[]; // Specific sections to review
}

export interface StudyPlan {
  pace: StudyPace;
  strategy: string;
  schedule: StudySession[];
}

// New Types for Chatbot
export interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  isError?: boolean;
}