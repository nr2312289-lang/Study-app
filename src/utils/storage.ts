import {
  ActivityItem,
  PlanTier,
  QuizResult,
  SavedNote,
  StudentAccount,
  StudentWorkspaceData,
  StudyTask,
} from '../types';

const ACCOUNTS_KEY = 'studymate_accounts_v1';
const ACTIVE_SESSION_KEY = 'studymate_active_session_v1';
const WORKSPACE_PREFIX = 'studymate_workspace_v1_';
const THEME_KEY = 'studymate_theme_v1';

function todayDateStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function simpleHash(input: string): string {
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return `h_${(hash >>> 0).toString(16)}`;
}

const DEFAULT_DEMO_ACCOUNT: StudentAccount = {
  id: 'student-demo-1',
  name: 'Aarav Sharma',
  email: 'aarav.sharma@student.edu',
  passwordHash: simpleHash('studymate123'),
  level: 'College',
  institution: 'Delhi Technological University',
  preferredLanguage: 'English',
  plan: 'pro',
  dailyGoalMinutes: 120,
  todayStudiedMinutes: 75,
  totalStudyHours: 24.5,
  completedTopics: 14,
  streakDays: 9,
  aiGenerationsUsedToday: 2,
  lastUsageDate: todayDateStr(),
  createdAt: new Date().toISOString(),
};

function createSeedWorkspace(accountName: string): StudentWorkspaceData {
  return {
    tasks: [
      {
        id: 'task-1',
        title: 'Revise Carnot Cycle & Entropy Derivations',
        subject: 'Physics',
        dueLabel: 'Today · 7:00 PM',
        completed: false,
        estimatedMinutes: 45,
      },
      {
        id: 'task-2',
        title: 'Complete 10 Medium Calculus MCQs',
        subject: 'Mathematics',
        dueLabel: 'Tomorrow · 10:00 AM',
        completed: false,
        estimatedMinutes: 30,
      },
      {
        id: 'task-3',
        title: 'Review SN1 vs SN2 Mechanism Notes',
        subject: 'Chemistry',
        dueLabel: 'Completed',
        completed: true,
        estimatedMinutes: 25,
      },
    ],
    savedNotes: [
      {
        id: 'note-seed-1',
        tool: 'notes',
        title: 'Thermodynamics — First & Second Law Quick Revision',
        subject: 'Physics',
        language: 'English',
        content: `## Core Overview
Thermodynamics studies heat, work, temperature, and energy transformations across macroscopic systems.

## Key Equations
- **First Law:** ΔU = Q - W (change in internal energy equals heat added minus work done by the system).
- **Isothermal Ideal Gas Work:** W = nRT ln(V2 / V1).
- **Carnot Efficiency:** η = 1 - (Tc / Th), where temperatures are in Kelvin.

## Exam Checklist
- Always convert Celsius to Kelvin (+273.15) before computing efficiency.
- Remember that cyclic processes return ΔU = 0, so Q_net = W_net.`,
        createdAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    quizResults: [
      {
        id: 'quiz-seed-1',
        subject: 'Physics',
        difficulty: 'Medium',
        totalQuestions: 4,
        correctCount: 3,
        incorrectCount: 1,
        percentage: 75,
        source: 'curated',
        completedAt: new Date(Date.now() - 172800000).toISOString(),
      },
      {
        id: 'quiz-seed-2',
        subject: 'Computer Science',
        difficulty: 'Easy',
        totalQuestions: 4,
        correctCount: 4,
        incorrectCount: 0,
        percentage: 100,
        source: 'curated',
        completedAt: new Date(Date.now() - 86400000).toISOString(),
      },
    ],
    activities: [
      {
        id: 'act-1',
        type: 'quiz',
        title: 'Scored 100% on Computer Science (Easy)',
        detail: '4 / 4 questions answered correctly',
        timestamp: 'Yesterday',
      },
      {
        id: 'act-2',
        type: 'note',
        title: 'Saved AI Notes for Thermodynamics',
        detail: `Created by ${accountName} · Physics`,
        timestamp: '2 days ago',
      },
    ],
  };
}

export function getStoredTheme(): 'light' | 'dark' {
  const val = localStorage.getItem(THEME_KEY);
  return val === 'dark' ? 'dark' : 'light';
}

export function setStoredTheme(theme: 'light' | 'dark') {
  localStorage.setItem(THEME_KEY, theme);
}

export function getAllAccounts(): StudentAccount[] {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([DEFAULT_DEMO_ACCOUNT]));
      return [DEFAULT_DEMO_ACCOUNT];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([DEFAULT_DEMO_ACCOUNT]));
      return [DEFAULT_DEMO_ACCOUNT];
    }
    return parsed;
  } catch {
    return [DEFAULT_DEMO_ACCOUNT];
  }
}

function saveAllAccounts(accounts: StudentAccount[]) {
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function getActiveAccount(): StudentAccount | null {
  const sessionId = localStorage.getItem(ACTIVE_SESSION_KEY);
  const accounts = getAllAccounts();
  if (sessionId === 'signed_out') return null;
  if (!sessionId) {
    localStorage.setItem(ACTIVE_SESSION_KEY, accounts[0].id);
    return normalizeDailyUsage(accounts[0]);
  }
  const found = accounts.find((a) => a.id === sessionId) ?? null;
  return found ? normalizeDailyUsage(found) : null;
}

function normalizeDailyUsage(account: StudentAccount): StudentAccount {
  const today = todayDateStr();
  if (account.lastUsageDate !== today) {
    const updated: StudentAccount = {
      ...account,
      aiGenerationsUsedToday: 0,
      todayStudiedMinutes: 0,
      lastUsageDate: today,
    };
    updateAccount(updated);
    return updated;
  }
  return account;
}

export function updateAccount(updated: StudentAccount): StudentAccount {
  const accounts = getAllAccounts();
  const next = accounts.map((a) => (a.id === updated.id ? updated : a));
  saveAllAccounts(next);
  return updated;
}

export function signUpStudent(params: {
  name: string;
  email: string;
  password: string;
  level: StudentAccount['level'];
  institution: string;
  plan?: PlanTier;
}): { account?: StudentAccount; error?: string } {
  const accounts = getAllAccounts();
  const normalizedEmail = params.email.trim().toLowerCase();
  if (accounts.some((a) => a.email.toLowerCase() === normalizedEmail)) {
    return { error: 'An account with this email already exists on this browser.' };
  }
  const newAccount: StudentAccount = {
    id: `student-${Date.now()}`,
    name: params.name.trim(),
    email: normalizedEmail,
    passwordHash: simpleHash(params.password),
    level: params.level,
    institution: params.institution.trim() || 'Independent Learner',
    preferredLanguage: 'English',
    plan: params.plan ?? 'free',
    dailyGoalMinutes: 90,
    todayStudiedMinutes: 0,
    totalStudyHours: 0,
    completedTopics: 0,
    streakDays: 1,
    aiGenerationsUsedToday: 0,
    lastUsageDate: todayDateStr(),
    createdAt: new Date().toISOString(),
  };
  saveAllAccounts([...accounts, newAccount]);
  localStorage.setItem(ACTIVE_SESSION_KEY, newAccount.id);
  const emptyWorkspace: StudentWorkspaceData = {
    tasks: [],
    savedNotes: [],
    quizResults: [],
    activities: [
      {
        id: `act-${Date.now()}`,
        type: 'plan',
        title: 'Created StudyMate AI student profile',
        detail: `${newAccount.level} · ${newAccount.institution}`,
        timestamp: 'Just now',
      },
    ],
  };
  saveWorkspaceData(newAccount.id, emptyWorkspace);
  return { account: newAccount };
}

export function loginStudent(email: string, password: string): { account?: StudentAccount; error?: string } {
  const accounts = getAllAccounts();
  const normalizedEmail = email.trim().toLowerCase();
  const found = accounts.find((a) => a.email.toLowerCase() === normalizedEmail);
  if (!found) {
    return { error: 'No local student account found with that email.' };
  }
  if (found.passwordHash !== simpleHash(password)) {
    return { error: 'Incorrect password. Please try again.' };
  }
  localStorage.setItem(ACTIVE_SESSION_KEY, found.id);
  return { account: normalizeDailyUsage(found) };
}

export function loginDemoStudent(): StudentAccount {
  const accounts = getAllAccounts();
  const demo = accounts[0];
  localStorage.setItem(ACTIVE_SESSION_KEY, demo.id);
  return normalizeDailyUsage(demo);
}

export function logoutStudent() {
  localStorage.setItem(ACTIVE_SESSION_KEY, 'signed_out');
}

export function getWorkspaceData(accountId: string, accountName: string): StudentWorkspaceData {
  try {
    const raw = localStorage.getItem(`${WORKSPACE_PREFIX}${accountId}`);
    if (!raw) {
      const seed =
        accountId === DEFAULT_DEMO_ACCOUNT.id
          ? createSeedWorkspace(accountName)
          : { tasks: [], savedNotes: [], quizResults: [], activities: [] };
      saveWorkspaceData(accountId, seed);
      return seed;
    }
    return JSON.parse(raw) as StudentWorkspaceData;
  } catch {
    return { tasks: [], savedNotes: [], quizResults: [], activities: [] };
  }
}

export function saveWorkspaceData(accountId: string, data: StudentWorkspaceData) {
  localStorage.setItem(`${WORKSPACE_PREFIX}${accountId}`, JSON.stringify(data));
}

export function appendActivity(
  workspace: StudentWorkspaceData,
  item: Omit<ActivityItem, 'id' | 'timestamp'>
): StudentWorkspaceData {
  const newItem: ActivityItem = {
    ...item,
    id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    timestamp: 'Just now',
  };
  return {
    ...workspace,
    activities: [newItem, ...workspace.activities].slice(0, 25),
  };
}

export type { SavedNote, QuizResult, StudyTask };
