import React, { useState } from 'react';
import {
  Check,
  Database,
  Download,
  FileText,
  History,
  Server,
  Trash2,
  Trophy,
  UserCheck,
} from 'lucide-react';
import {
  AcademicLevel,
  BackendHealth,
  SavedNote,
  StudentAccount,
  StudentWorkspaceData,
  StudyLanguage,
} from '../types';
import { MarkdownContent } from './MarkdownContent';
import { downloadTextNotePdf } from '../utils/pdfExport';

interface AccountAndHistoryViewProps {
  account: StudentAccount | null;
  workspace: StudentWorkspaceData;
  health: BackendHealth | null;
  searchQuery: string;
  onUpdateProfile: (updates: Partial<StudentAccount>) => void;
  onDeleteNote: (noteId: string) => void;
  onOpenAuth: () => void;
}

export function AccountAndHistoryView({
  account,
  workspace,
  health,
  searchQuery,
  onUpdateProfile,
  onDeleteNote,
  onOpenAuth,
}: AccountAndHistoryViewProps) {
  const [name, setName] = useState(account?.name ?? '');
  const [level, setLevel] = useState<AcademicLevel>(account?.level ?? 'College');
  const [institution, setInstitution] = useState(account?.institution ?? '');
  const [preferredLanguage, setPreferredLanguage] = useState<StudyLanguage>(
    account?.preferredLanguage ?? 'English'
  );
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(account?.dailyGoalMinutes ?? 90);
  const [savedProfileMsg, setSavedProfileMsg] = useState(false);
  const [expandedNote, setExpandedNote] = useState<SavedNote | null>(null);

  if (!account) {
    return (
      <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#161A28]">
        <UserCheck className="mx-auto h-10 w-10 text-violet-600 dark:text-violet-400" />
        <h1 className="mt-4 font-display text-2xl font-bold text-slate-900 dark:text-white">
          Student Account Required
        </h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-600 dark:text-slate-400">
          Sign in or create a free student account to save AI-generated notes, track quiz scores, and view your study history.
        </p>
        <button
          type="button"
          onClick={onOpenAuth}
          className="mt-5 rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
        >
          Sign In / Create Student Account
        </button>
      </div>
    );
  }

  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: name.trim() || account.name,
      level,
      institution: institution.trim() || account.institution,
      preferredLanguage,
      dailyGoalMinutes: Math.min(Math.max(Number(dailyGoalMinutes) || 60, 15), 600),
    });
    setSavedProfileMsg(true);
    setTimeout(() => setSavedProfileMsg(false), 2000);
  };

  const q = searchQuery.trim().toLowerCase();
  const visibleNotes = workspace.savedNotes.filter(
    (n) =>
      !q ||
      n.title.toLowerCase().includes(q) ||
      n.subject.toLowerCase().includes(q) ||
      n.content.toLowerCase().includes(q)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Student Account & Study History
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your profile, saved AI notes, quiz score history, and backend configuration status.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Profile Form */}
        <form
          onSubmit={handleProfileSave}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28] lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Student Profile
            </h2>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{account.email}</span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Academic Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as AcademicLevel)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="School">School</option>
                <option value="College">College</option>
                <option value="University">University</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                School / University
              </label>
              <input
                type="text"
                value={institution}
                onChange={(e) => setInstitution(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Preferred AI Language
              </label>
              <select
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as StudyLanguage)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="English">English</option>
                <option value="Hindi">Hindi (हिन्दी)</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Daily Study Goal (Minutes)
              </label>
              <input
                type="number"
                min={15}
                max={600}
                value={dailyGoalMinutes}
                onChange={(e) => setDailyGoalMinutes(Number(e.target.value))}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <button
              type="submit"
              className="rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
            >
              Save Profile Changes
            </button>
            {savedProfileMsg && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <Check className="h-4 w-4" />
                <span>Profile updated</span>
              </span>
            )}
          </div>
        </form>

        {/* Backend & Cloud Sync Configuration Status */}
        <div className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28] lg:col-span-5">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
            Backend Configuration Status
          </h2>
          <div className="space-y-3 text-sm">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-900/50">
              <Server className="mt-0.5 h-4 w-4 shrink-0 text-violet-600 dark:text-violet-400" />
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Server-Side Gemini AI API
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  {health?.geminiConfigured
                    ? 'Active via Express /api/ai/* routes. API keys remain strictly server-side.'
                    : 'Waiting for GEMINI_API_KEY in server environment Secrets.'}
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-amber-200/80 bg-amber-50/50 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/20">
              <Database className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
              <div>
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Firebase Auth & Firestore Cloud Sync
                </div>
                <div className="mt-0.5 text-xs text-slate-600 dark:text-slate-400">
                  Not configured (Firebase setup was skipped). Student accounts, saved notes, and quiz results currently persist locally in this browser’s storage.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Saved Generated Notes */}
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Saved Generated Notes ({visibleNotes.length})
            </h2>
          </div>
        </div>

        {visibleNotes.length === 0 ? (
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
            No saved AI notes yet. Generate notes, explanations, or PDF summaries in AI Study Tools and click "Save Note".
          </p>
        ) : (
          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
            {visibleNotes.map((note) => (
              <div key={note.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <button
                    type="button"
                    onClick={() => setExpandedNote(expandedNote?.id === note.id ? null : note)}
                    className="text-left font-display text-base font-semibold text-slate-900 hover:text-violet-600 dark:text-white dark:hover:text-violet-400"
                  >
                    {note.title}
                  </button>
                  <div className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                    {note.subject} · {note.language} · {new Date(note.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setExpandedNote(expandedNote?.id === note.id ? null : note)}
                    className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                  >
                    {expandedNote?.id === note.id ? 'Hide' : 'Read'}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      downloadTextNotePdf({
                        filename: note.title,
                        title: note.title,
                        meta: `${note.subject} · ${note.language} · Saved Note`,
                        content: note.content,
                      })
                    }
                    className="inline-flex items-center gap-1 rounded-xl bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:bg-violet-950/50 dark:text-violet-300"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteNote(note.id)}
                    className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-100 hover:text-rose-600 dark:hover:bg-slate-800"
                    aria-label={`Delete saved note ${note.title}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {expandedNote && (
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-5 dark:border-slate-800 dark:bg-slate-900/50">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {expandedNote.title}
            </h3>
            <div className="mt-3">
              <MarkdownContent content={expandedNote.content} />
            </div>
          </div>
        )}
      </section>

      {/* Quiz Results & Personal Study History */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center gap-2">
            <Trophy className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Quiz Results
            </h2>
          </div>

          {workspace.quizResults.length === 0 ? (
            <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">
              Complete an MCQ Practice test to record your score and accuracy history.
            </p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 dark:border-slate-800 dark:text-slate-400">
                    <th className="py-2 font-semibold">Subject</th>
                    <th className="py-2 font-semibold">Level</th>
                    <th className="py-2 text-right font-semibold">Score</th>
                    <th className="py-2 text-right font-semibold">Result</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
                  {workspace.quizResults.map((qRes) => (
                    <tr key={qRes.id}>
                      <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                        {qRes.subject}
                      </td>
                      <td className="py-2.5 text-slate-500 dark:text-slate-400">{qRes.difficulty}</td>
                      <td className="py-2.5 text-right font-mono-tabular text-slate-700 dark:text-slate-300">
                        {qRes.correctCount}/{qRes.totalQuestions}
                      </td>
                      <td className="py-2.5 text-right font-mono-tabular font-semibold text-violet-600 dark:text-violet-400">
                        {qRes.percentage}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex items-center gap-2">
            <History className="h-5 w-5 text-violet-600 dark:text-violet-400" />
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Personal Study History
            </h2>
          </div>

          <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800/80">
            {workspace.activities.length === 0 ? (
              <p className="py-4 text-sm text-slate-500 dark:text-slate-400">
                No study activity recorded yet.
              </p>
            ) : (
              workspace.activities.map((item) => (
                <div key={item.id} className="flex items-start justify-between gap-3 py-3 text-xs">
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100">{item.title}</div>
                    <div className="mt-0.5 text-slate-500 dark:text-slate-400">{item.detail}</div>
                  </div>
                  <span className="shrink-0 text-slate-400 whitespace-nowrap">{item.timestamp}</span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
