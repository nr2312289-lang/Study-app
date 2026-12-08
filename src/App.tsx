import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AIToolId,
  BackendHealth,
  NavSection,
  PlanTier,
  QuizResult,
  SavedNote,
  StudentAccount,
  StudentWorkspaceData,
  StudyLanguage,
  StudyMaterial,
  StudyTask,
} from './types';
import {
  appendActivity,
  getActiveAccount,
  getStoredTheme,
  getWorkspaceData,
  loginDemoStudent,
  loginStudent,
  logoutStudent,
  saveWorkspaceData,
  setStoredTheme,
  signUpStudent,
  updateAccount,
} from './utils/storage';
import { Sidebar } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { DashboardView } from './components/DashboardView';
import { AIToolsView } from './components/AIToolsView';
import { MCQPracticeView } from './components/MCQPracticeView';
import { StudyMaterialsView } from './components/StudyMaterialsView';
import { AccountAndHistoryView } from './components/AccountAndHistoryView';
import { PricingView } from './components/PricingView';
import { AuthModal } from './components/AuthModal';

const EMPTY_WORKSPACE: StudentWorkspaceData = {
  tasks: [],
  savedNotes: [],
  quizResults: [],
  activities: [],
};

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => getStoredTheme());
  const [account, setAccount] = useState<StudentAccount | null>(() => getActiveAccount());
  const [workspace, setWorkspace] = useState<StudentWorkspaceData>(() => {
    const active = getActiveAccount();
    return active ? getWorkspaceData(active.id, active.name) : EMPTY_WORKSPACE;
  });

  const [activeSection, setActiveSection] = useState<NavSection>('dashboard');
  const [activeAiTool, setActiveAiTool] = useState<AIToolId>('notes');
  const [language, setLanguage] = useState<StudyLanguage>(
    account?.preferredLanguage ?? 'English'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [health, setHealth] = useState<BackendHealth | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);
  }, [theme]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => res.json())
      .then((data: BackendHealth) => setHealth(data))
      .catch(() => setHealth(null));
  }, []);

  const persistWorkspace = (next: StudentWorkspaceData) => {
    setWorkspace(next);
    if (account) {
      saveWorkspaceData(account.id, next);
    }
  };

  const syncAccount = (nextAcc: StudentAccount) => {
    const saved = updateAccount(nextAcc);
    setAccount(saved);
  };

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (value.trim() && activeSection === 'dashboard') {
      setActiveSection('study-materials');
    }
  };

  const handleLanguageChange = (lang: StudyLanguage) => {
    setLanguage(lang);
    if (account) {
      syncAccount({ ...account, preferredLanguage: lang });
    }
  };

  const handleToggleTask = (taskId: string) => {
    const target = workspace.tasks.find((t) => t.id === taskId);
    const updatedTasks = workspace.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    let nextWs: StudentWorkspaceData = { ...workspace, tasks: updatedTasks };

    if (target && !target.completed) {
      nextWs = appendActivity(nextWs, {
        type: 'task',
        title: `Completed "${target.title}"`,
        detail: `${target.subject} · ${target.estimatedMinutes} min`,
      });
      if (account) {
        syncAccount({
          ...account,
          completedTopics: account.completedTopics + 1,
          todayStudiedMinutes: account.todayStudiedMinutes + target.estimatedMinutes,
          totalStudyHours: Number(
            (account.totalStudyHours + target.estimatedMinutes / 60).toFixed(1)
          ),
        });
      }
    }
    persistWorkspace(nextWs);
  };

  const handleAddTask = (task: Omit<StudyTask, 'id' | 'completed'>) => {
    const created: StudyTask = {
      ...task,
      id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      completed: false,
    };
    const nextWs = appendActivity(
      { ...workspace, tasks: [created, ...workspace.tasks] },
      {
        type: 'task',
        title: `Added task "${created.title}"`,
        detail: `${created.subject} · ${created.estimatedMinutes} min`,
      }
    );
    persistWorkspace(nextWs);
  };

  const handleAddPlannerTasks = (tasks: Omit<StudyTask, 'id' | 'completed'>[]) => {
    const created = tasks.map((t, idx) => ({
      ...t,
      id: `plan-task-${Date.now()}-${idx}`,
      completed: false,
    }));
    const nextWs = appendActivity(
      { ...workspace, tasks: [...created, ...workspace.tasks] },
      {
        type: 'plan',
        title: `Added ${created.length}-day AI study schedule to tasks`,
        detail: created[0]?.subject ?? 'Study Plan',
      }
    );
    persistWorkspace(nextWs);
  };

  const handleDeleteTask = (taskId: string) => {
    persistWorkspace({
      ...workspace,
      tasks: workspace.tasks.filter((t) => t.id !== taskId),
    });
  };

  const handleLogStudyMinutes = (minutes: number) => {
    if (!account) return;
    syncAccount({
      ...account,
      todayStudiedMinutes: account.todayStudiedMinutes + minutes,
      totalStudyHours: Number((account.totalStudyHours + minutes / 60).toFixed(1)),
    });
    const nextWs = appendActivity(workspace, {
      type: 'task',
      title: `Logged ${minutes} minutes of focused study`,
      detail: 'Daily study goal updated',
    });
    persistWorkspace(nextWs);
  };

  const handleUpdateDailyGoal = (minutes: number) => {
    if (!account) return;
    syncAccount({ ...account, dailyGoalMinutes: minutes });
  };

  const handleSaveNote = (note: Omit<SavedNote, 'id' | 'createdAt'>) => {
    const created: SavedNote = {
      ...note,
      id: `note-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    const nextWs = appendActivity(
      { ...workspace, savedNotes: [created, ...workspace.savedNotes] },
      {
        type: 'note',
        title: `Saved "${created.title}"`,
        detail: `${created.subject} · ${created.language}`,
      }
    );
    persistWorkspace(nextWs);
  };

  const handleDeleteNote = (noteId: string) => {
    persistWorkspace({
      ...workspace,
      savedNotes: workspace.savedNotes.filter((n) => n.id !== noteId),
    });
  };

  const handleSaveQuizResult = (result: Omit<QuizResult, 'id' | 'completedAt'>) => {
    const created: QuizResult = {
      ...result,
      id: `quiz-${Date.now()}`,
      completedAt: new Date().toISOString(),
    };
    const nextWs = appendActivity(
      { ...workspace, quizResults: [created, ...workspace.quizResults] },
      {
        type: 'quiz',
        title: `Scored ${created.percentage}% on ${created.subject} (${created.difficulty})`,
        detail: `${created.correctCount} / ${created.totalQuestions} correct`,
      }
    );
    persistWorkspace(nextWs);
    if (account) {
      syncAccount({
        ...account,
        completedTopics: account.completedTopics + 1,
        todayStudiedMinutes: account.todayStudiedMinutes + 15,
        totalStudyHours: Number((account.totalStudyHours + 0.25).toFixed(1)),
      });
    }
  };

  const handleLogMaterialDownload = (material: StudyMaterial) => {
    const nextWs = appendActivity(workspace, {
      type: 'material',
      title: `Downloaded "${material.title}" PDF`,
      detail: `${material.subject} · ${material.category}`,
    });
    persistWorkspace(nextWs);
  };

  const handleIncrementAiUsage = () => {
    if (!account) return;
    syncAccount({
      ...account,
      aiGenerationsUsedToday: account.aiGenerationsUsedToday + 1,
    });
  };

  const handleSelectPlanPreview = (plan: PlanTier) => {
    if (!account) return;
    syncAccount({ ...account, plan });
  };

  const handleLogin = (email: string, password: string) => {
    const res = loginStudent(email, password);
    if (res.account) {
      setAccount(res.account);
      setLanguage(res.account.preferredLanguage);
      setWorkspace(getWorkspaceData(res.account.id, res.account.name));
    }
    return { error: res.error };
  };

  const handleSignUp = (params: {
    name: string;
    email: string;
    password: string;
    level: StudentAccount['level'];
    institution: string;
  }) => {
    const res = signUpStudent(params);
    if (res.account) {
      setAccount(res.account);
      setLanguage(res.account.preferredLanguage);
      setWorkspace(getWorkspaceData(res.account.id, res.account.name));
    }
    return { error: res.error };
  };

  const handleDemoLogin = () => {
    const demo = loginDemoStudent();
    setAccount(demo);
    setLanguage(demo.preferredLanguage);
    setWorkspace(getWorkspaceData(demo.id, demo.name));
  };

  const handleLogout = () => {
    logoutStudent();
    setAccount(null);
    setWorkspace(EMPTY_WORKSPACE);
    setAuthModalOpen(true);
  };

  return (
    <div className="flex min-h-screen bg-[#F6F5FA] text-slate-900 dark:bg-[#0D0F17] dark:text-slate-100">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        onQuickNewNotes={() => {
          setActiveAiTool('notes');
          setActiveSection('ai-tools');
        }}
        account={account}
        onLogout={handleLogout}
        onOpenAuth={() => setAuthModalOpen(true)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar
          activeSection={activeSection}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          language={language}
          onLanguageChange={handleLanguageChange}
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'light' ? 'dark' : 'light'))}
          account={account}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onNavigate={setActiveSection}
          onOpenAuth={() => setAuthModalOpen(true)}
        />

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeSection}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            >
              {activeSection === 'dashboard' && (
                <DashboardView
                  account={account}
                  workspace={workspace}
                  health={health}
                  onNavigate={setActiveSection}
                  onOpenTool={(tool) => {
                    setActiveAiTool(tool);
                    setActiveSection('ai-tools');
                  }}
                  onToggleTask={handleToggleTask}
                  onAddTask={handleAddTask}
                  onDeleteTask={handleDeleteTask}
                  onLogStudyMinutes={handleLogStudyMinutes}
                  onUpdateDailyGoal={handleUpdateDailyGoal}
                  onOpenAuth={() => setAuthModalOpen(true)}
                />
              )}

              {activeSection === 'ai-tools' && (
                <AIToolsView
                  activeTool={activeAiTool}
                  onSelectTool={setActiveAiTool}
                  language={language}
                  onLanguageChange={handleLanguageChange}
                  account={account}
                  onSaveNote={handleSaveNote}
                  onAddPlannerTasks={handleAddPlannerTasks}
                  onIncrementAiUsage={handleIncrementAiUsage}
                  onNavigatePricing={() => setActiveSection('pricing')}
                />
              )}

              {activeSection === 'mcq-practice' && (
                <MCQPracticeView
                  language={language}
                  level={account?.level ?? 'College'}
                  onSaveQuizResult={handleSaveQuizResult}
                />
              )}

              {activeSection === 'study-materials' && (
                <StudyMaterialsView
                  searchQuery={searchQuery}
                  onLogMaterialDownload={handleLogMaterialDownload}
                />
              )}

              {activeSection === 'account' && (
                <AccountAndHistoryView
                  account={account}
                  workspace={workspace}
                  health={health}
                  searchQuery={searchQuery}
                  onUpdateProfile={(updates) => {
                    if (account) syncAccount({ ...account, ...updates });
                  }}
                  onDeleteNote={handleDeleteNote}
                  onOpenAuth={() => setAuthModalOpen(true)}
                />
              )}

              {activeSection === 'pricing' && (
                <PricingView
                  account={account}
                  onSelectPlanPreview={handleSelectPlanPreview}
                  onOpenAuth={() => setAuthModalOpen(true)}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>

        <footer className="border-t border-slate-200/70 px-6 py-4 text-center text-xs text-slate-500 dark:border-slate-800/70 dark:text-slate-400">
          StudyMate AI · Built for school, college & university learners
        </footer>
      </div>

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onLogin={handleLogin}
        onSignUp={handleSignUp}
        onDemoLogin={handleDemoLogin}
      />
    </div>
  );
}
