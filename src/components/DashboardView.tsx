import React, { useState } from 'react';
import {
  ArrowRight,
  Award,
  BookCheck,
  CalendarClock,
  Check,
  Clock,
  FileText,
  Flame,
  HelpCircle,
  Layers,
  Lightbulb,
  PenTool,
  Plus,
  Sparkles,
  Target,
  Trash2,
} from 'lucide-react';
import {
  AIToolId,
  BackendHealth,
  NavSection,
  StudentAccount,
  StudentWorkspaceData,
  StudyTask,
} from '../types';
import { SUBJECT_LIST } from '../data/studyContent';

interface DashboardViewProps {
  account: StudentAccount | null;
  workspace: StudentWorkspaceData;
  health: BackendHealth | null;
  onNavigate: (section: NavSection) => void;
  onOpenTool: (tool: AIToolId) => void;
  onToggleTask: (taskId: string) => void;
  onAddTask: (task: Omit<StudyTask, 'id' | 'completed'>) => void;
  onDeleteTask: (taskId: string) => void;
  onLogStudyMinutes: (minutes: number) => void;
  onUpdateDailyGoal: (minutes: number) => void;
  onOpenAuth: () => void;
}

const QUICK_TOOLS: { id: AIToolId; label: string; desc: string; icon: typeof FileText }[] = [
  { id: 'notes', label: 'AI Notes', desc: 'Structured study notes', icon: FileText },
  { id: 'explainer', label: 'Topic Explainer', desc: 'Intuitive breakdowns', icon: Lightbulb },
  { id: 'doubt', label: 'Doubt Solver', desc: 'Step-by-step help', icon: HelpCircle },
  { id: 'pdf-summary', label: 'PDF Summarizer', desc: 'Upload & distill PDFs', icon: BookCheck },
  { id: 'flashcards', label: 'Flashcards', desc: 'Active recall decks', icon: Layers },
  { id: 'study-planner', label: 'Study Planner', desc: '7-day exam roadmap', icon: CalendarClock },
  { id: 'answer', label: 'Answer Writer', desc: 'Exam-ready answers', icon: PenTool },
];

export function DashboardView({
  account,
  workspace,
  health,
  onNavigate,
  onOpenTool,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onLogStudyMinutes,
  onUpdateDailyGoal,
  onOpenAuth,
}: DashboardViewProps) {
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskSubject, setNewTaskSubject] = useState<string>(SUBJECT_LIST[0]);
  const [newTaskMinutes, setNewTaskMinutes] = useState(30);
  const [editingGoal, setEditingGoal] = useState(false);
  const [goalInput, setGoalInput] = useState(account?.dailyGoalMinutes ?? 90);

  const avgQuizScore =
    workspace.quizResults.length > 0
      ? Math.round(
          workspace.quizResults.reduce((sum, item) => sum + item.percentage, 0) /
            workspace.quizResults.length
        )
      : 0;

  const dailyGoalTarget = account?.dailyGoalMinutes ?? 90;
  const todayMinutes = account?.todayStudiedMinutes ?? 0;
  const dailyGoalPct = Math.min(100, Math.round((todayMinutes / Math.max(dailyGoalTarget, 1)) * 100));

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    onAddTask({
      title: newTaskTitle.trim(),
      subject: newTaskSubject,
      dueLabel: 'Scheduled Today',
      estimatedMinutes: newTaskMinutes,
    });
    setNewTaskTitle('');
  };

  const handleSaveGoal = () => {
    const clamped = Math.min(Math.max(Number(goalInput) || 60, 15), 600);
    onUpdateDailyGoal(clamped);
    setGoalInput(clamped);
    setEditingGoal(false);
  };

  return (
    <div className="space-y-6">
      {/* Welcome Row */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-3xl">
            {account ? `Welcome back, ${account.name.split(' ')[0]}!` : 'Welcome to StudyMate AI'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {account
              ? `${account.level} workspace · ${account.institution} · Track notes, practice MCQs, and hit today’s goal.`
              : 'Sign in or create a student profile to save your notes, quiz scores, and personal study tasks.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {account ? (
            <>
              <div className="inline-flex items-center gap-2 rounded-xl border border-amber-200/80 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-800 dark:border-amber-800/50 dark:bg-amber-950/40 dark:text-amber-300 tabular-nums">
                <Flame className="h-4 w-4 text-amber-500" />
                <span>{account.streakDays}-Day Study Streak</span>
              </div>
              <button
                type="button"
                onClick={() => onLogStudyMinutes(30)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700 whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Log 30m Focus</span>
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onOpenAuth}
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Sign In / Create Account
            </button>
          )}
        </div>
      </div>

      {/* 4 KPI Metric Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <Clock className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Cumulative</span>
          </div>
          <div className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Total Study Hours</div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {(account?.totalStudyHours ?? 0).toFixed(1)} hrs
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-violet-600 transition-all"
              style={{ width: `${Math.min(100, ((account?.totalStudyHours ?? 0) / 40) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
              <BookCheck className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Mastered</span>
          </div>
          <div className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Completed Topics</div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {account?.completedTopics ?? 0} topics
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-600 transition-all"
              style={{ width: `${Math.min(100, ((account?.completedTopics ?? 0) / 30) * 100)}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <Award className="h-4 w-4" />
            </span>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {workspace.quizResults.length} tests
            </span>
          </div>
          <div className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Quiz Scores (Avg)</div>
          <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
            {workspace.quizResults.length > 0 ? `${avgQuizScore}%` : '—'}
          </div>
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-emerald-600 transition-all"
              style={{ width: `${avgQuizScore}%` }}
            />
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center justify-between">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
              <Target className="h-4 w-4" />
            </span>
            {account && (
              <button
                type="button"
                onClick={() => {
                  setGoalInput(dailyGoalTarget);
                  setEditingGoal(!editingGoal);
                }}
                className="text-xs font-medium text-violet-600 hover:underline dark:text-violet-400"
              >
                {editingGoal ? 'Cancel' : 'Edit Goal'}
              </button>
            )}
          </div>
          <div className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400">Daily Study Goal</div>
          {editingGoal ? (
            <div className="mt-1.5 flex items-center gap-2">
              <input
                type="number"
                min={15}
                max={600}
                value={goalInput}
                onChange={(e) => setGoalInput(Number(e.target.value))}
                className="w-20 rounded-lg border border-slate-300 px-2 py-1 text-sm dark:border-slate-700 dark:bg-slate-900"
              />
              <span className="text-xs text-slate-500">min</span>
              <button
                type="button"
                onClick={handleSaveGoal}
                className="rounded-lg bg-violet-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-violet-700"
              >
                Save
              </button>
            </div>
          ) : (
            <div className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white tabular-nums">
              {todayMinutes} / {dailyGoalTarget}m
            </div>
          )}
          <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-violet-600 transition-all"
              style={{ width: `${dailyGoalPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Column: Upcoming Study Tasks & Recent Activities */}
        <div className="space-y-6 lg:col-span-7">
          {/* Upcoming Study Tasks */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Upcoming Study Tasks
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {workspace.tasks.filter((t) => !t.completed).length} pending ·{' '}
                  {workspace.tasks.filter((t) => t.completed).length} completed
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenTool('study-planner')}
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400 whitespace-nowrap"
              >
                <span>AI Study Planner</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>

            <form onSubmit={handleCreateTask} className="mt-4 flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                value={newTaskTitle}
                onChange={(e) => setNewTaskTitle(e.target.value)}
                placeholder="Add a study task (e.g. Revise Integration by Parts)..."
                className="flex-1 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <select
                value={newTaskSubject}
                onChange={(e) => setNewTaskSubject(e.target.value)}
                aria-label="Task subject"
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                {SUBJECT_LIST.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
              <select
                value={newTaskMinutes}
                onChange={(e) => setNewTaskMinutes(Number(e.target.value))}
                aria-label="Estimated minutes"
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-700 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                <option value={20}>20 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-violet-700 whitespace-nowrap"
              >
                <Plus className="h-4 w-4" />
                <span>Add</span>
              </button>
            </form>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
              {workspace.tasks.length === 0 ? (
                <div className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
                  No study tasks yet. Add your next chapter or generate a 7-day plan with AI Study Planner.
                </div>
              ) : (
                workspace.tasks.map((task) => (
                  <div
                    key={task.id}
                    className="flex items-center justify-between gap-3 py-3 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      className="flex flex-1 items-start gap-3 text-left min-w-0"
                    >
                      <span
                        className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                          task.completed
                            ? 'border-violet-600 bg-violet-600 text-white'
                            : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                        }`}
                      >
                        {task.completed && <Check className="h-3.5 w-3.5" />}
                      </span>
                      <div className="min-w-0">
                        <div
                          className={`text-sm font-medium ${
                            task.completed
                              ? 'line-through text-slate-400 dark:text-slate-500'
                              : 'text-slate-900 dark:text-slate-100'
                          }`}
                        >
                          {task.title}
                        </div>
                        <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          {task.subject} · {task.dueLabel} · {task.estimatedMinutes} min
                        </div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                      aria-label={`Delete task ${task.title}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Recent Activities */}
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Recent Activities
              </h2>
              <button
                type="button"
                onClick={() => onNavigate('account')}
                className="text-xs font-semibold text-violet-600 hover:text-violet-700 dark:text-violet-400"
              >
                Full History
              </button>
            </div>

            <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
              {workspace.activities.length === 0 ? (
                <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
                  Your recent AI generations, quizzes, and completed tasks will appear here.
                </p>
              ) : (
                workspace.activities.slice(0, 5).map((act) => (
                  <div key={act.id} className="flex items-start justify-between gap-4 py-3">
                    <div>
                      <div className="text-sm font-medium text-slate-800 dark:text-slate-100">
                        {act.title}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        {act.detail}
                      </div>
                    </div>
                    <span className="shrink-0 text-xs text-slate-400 dark:text-slate-500 whitespace-nowrap">
                      {act.timestamp}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>

        {/* Right Column: Quick Launch AI Tools & Backend Status */}
        <div className="space-y-6 lg:col-span-5">
          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  AI Study Suite
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  7 server-side Gemini study tools · English & Hindi
                </p>
              </div>
              <Sparkles className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            </div>

            <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
              {QUICK_TOOLS.map((tool) => {
                const Icon = tool.icon;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => onOpenTool(tool.id)}
                    className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/60 p-3 text-left transition-colors hover:border-violet-300 hover:bg-violet-50/50 dark:border-slate-800 dark:bg-slate-900/50 dark:hover:border-violet-700 dark:hover:bg-violet-950/30"
                  >
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-violet-600 shadow-2xs dark:bg-slate-800 dark:text-violet-400">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                        {tool.label}
                      </div>
                      <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {tool.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200/80 bg-white p-5 dark:border-slate-800 dark:bg-[#161A28]">
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-white">
              Practice & Configuration Status
            </h3>
            <div className="mt-3 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Server-side Gemini AI</span>
                <span
                  className={`font-semibold ${
                    health?.geminiConfigured
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-amber-600 dark:text-amber-400'
                  }`}
                >
                  {health?.geminiConfigured ? 'Connected' : 'Needs GEMINI_API_KEY secret'}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-slate-600 dark:text-slate-400">Cloud Sync (Firebase / Firestore)</span>
                <span className="font-semibold text-amber-600 dark:text-amber-400">
                  Local Storage Mode
                </span>
              </div>
              <p className="pt-1 text-slate-500 dark:text-slate-400 leading-relaxed">
                Firebase setup was skipped, so accounts, saved notes, and quiz history are stored locally in this browser.
              </p>
            </div>
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                onClick={() => onNavigate('mcq-practice')}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Start MCQ Test
              </button>
              <button
                type="button"
                onClick={() => onNavigate('study-materials')}
                className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Browse PDFs
              </button>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
