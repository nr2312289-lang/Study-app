export type NavSection =
  | 'dashboard'
  | 'ai-tools'
  | 'mcq-practice'
  | 'study-materials'
  | 'account'
  | 'pricing';

export type AIToolId =
  | 'notes'
  | 'answer'
  | 'explainer'
  | 'doubt'
  | 'pdf-summary'
  | 'flashcards'
  | 'study-planner';

export type StudyLanguage = 'English' | 'Hindi';
export type AcademicLevel = 'School' | 'College' | 'University';
export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard';
export type PlanTier = 'free' | 'pro' | 'premium';
export type MaterialCategory =
  | 'Subject Notes'
  | 'Chapter Resources'
  | 'Important Questions'
  | 'Previous-Year Papers';

export interface FlashcardItem {
  front: string;
  back: string;
  hint: string;
}

export interface StudyPlanDay {
  dayLabel: string;
  focusTopic: string;
  durationMinutes: number;
  tasks: string[];
  milestone: string;
}

export interface StudyTask {
  id: string;
  title: string;
  subject: string;
  dueLabel: string;
  completed: boolean;
  estimatedMinutes: number;
}

export interface ActivityItem {
  id: string;
  type: 'note' | 'quiz' | 'material' | 'task' | 'plan';
  title: string;
  detail: string;
  timestamp: string;
}

export interface SavedNote {
  id: string;
  tool: AIToolId;
  title: string;
  subject: string;
  language: StudyLanguage;
  content: string;
  flashcards?: FlashcardItem[];
  studyPlan?: {
    goalTitle: string;
    summary: string;
    schedule: StudyPlanDay[];
  };
  createdAt: string;
}

export interface QuizResult {
  id: string;
  subject: string;
  difficulty: DifficultyLevel;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  percentage: number;
  source: 'curated' | 'ai-generated';
  completedAt: string;
}

export interface MCQQuestion {
  id: string;
  subject: string;
  difficulty: DifficultyLevel;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  subject: string;
  chapter: string;
  level: AcademicLevel;
  category: MaterialCategory;
  pages: number;
  updatedLabel: string;
  summary: string;
  sections: {
    heading: string;
    points: string[];
  }[];
}

export interface StudentAccount {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  level: AcademicLevel;
  institution: string;
  preferredLanguage: StudyLanguage;
  plan: PlanTier;
  dailyGoalMinutes: number;
  todayStudiedMinutes: number;
  totalStudyHours: number;
  completedTopics: number;
  streakDays: number;
  aiGenerationsUsedToday: number;
  lastUsageDate: string;
  createdAt: string;
}

export interface StudentWorkspaceData {
  tasks: StudyTask[];
  savedNotes: SavedNote[];
  quizResults: QuizResult[];
  activities: ActivityItem[];
}

export interface BackendHealth {
  ok: boolean;
  geminiConfigured: boolean;
  firebaseConfigured: boolean;
  storageMode: string;
}
