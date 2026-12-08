import React, { useState } from 'react';
import {
  AlertCircle,
  BookCheck,
  BookmarkPlus,
  CalendarClock,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileText,
  FileUp,
  HelpCircle,
  Layers,
  Lightbulb,
  Loader2,
  PenTool,
  RotateCw,
  Sparkles,
} from 'lucide-react';
import {
  AcademicLevel,
  AIToolId,
  FlashcardItem,
  SavedNote,
  StudentAccount,
  StudyLanguage,
  StudyPlanDay,
  StudyTask,
} from '../types';
import { SUBJECT_LIST, SUBSCRIPTION_PLANS } from '../data/studyContent';
import { MarkdownContent } from './MarkdownContent';
import { downloadTextNotePdf } from '../utils/pdfExport';

interface AIToolsViewProps {
  activeTool: AIToolId;
  onSelectTool: (tool: AIToolId) => void;
  language: StudyLanguage;
  onLanguageChange: (lang: StudyLanguage) => void;
  account: StudentAccount | null;
  onSaveNote: (note: Omit<SavedNote, 'id' | 'createdAt'>) => void;
  onAddPlannerTasks: (tasks: Omit<StudyTask, 'id' | 'completed'>[]) => void;
  onIncrementAiUsage: () => void;
  onNavigatePricing: () => void;
}

const TOOLS: {
  id: AIToolId;
  label: string;
  placeholder: string;
  helper: string;
  icon: typeof FileText;
}[] = [
  {
    id: 'notes',
    label: 'AI Notes Generator',
    placeholder: 'e.g. Electromagnetic Induction, Faraday’s Law & Lenz’s Law',
    helper: 'Generates structured exam notes with formulas, worked examples, and quick revision checklist.',
    icon: FileText,
  },
  {
    id: 'answer',
    label: 'AI Answer Generator',
    placeholder: 'e.g. Compare Keynesian and Classical views on aggregate supply (10 marks)',
    helper: 'Writes clear, rubric-aligned long and short exam answers.',
    icon: PenTool,
  },
  {
    id: 'explainer',
    label: 'AI Topic Explainer',
    placeholder: 'e.g. Backpropagation in Neural Networks or DNA Transcription',
    helper: 'Breaks difficult topics down with everyday analogies and check-yourself questions.',
    icon: Lightbulb,
  },
  {
    id: 'doubt',
    label: 'AI Doubt Solver',
    placeholder: 'e.g. Why does entropy increase in a spontaneous adiabatic expansion?',
    helper: 'Diagnoses misconceptions and walks step-by-step to the final answer.',
    icon: HelpCircle,
  },
  {
    id: 'pdf-summary',
    label: 'PDF Summarizer',
    placeholder: 'Optional focus prompt (e.g. Focus on definitions and probable 5-mark questions)',
    helper: 'Upload a PDF document (up to 8 MB) or paste lecture text below to extract structured summaries.',
    icon: BookCheck,
  },
  {
    id: 'flashcards',
    label: 'AI Flashcard Generator',
    placeholder: 'e.g. Organic Chemistry Named Reactions or Calculus Derivatives',
    helper: 'Creates interactive 8-card active recall decks with hints.',
    icon: Layers,
  },
  {
    id: 'study-planner',
    label: 'AI Study Planner',
    placeholder: 'e.g. Complete Mechanics, Optics & Modern Physics before semester finals',
    helper: 'Builds a realistic 7-day schedule you can push directly to your Dashboard tasks.',
    icon: CalendarClock,
  },
];

export function AIToolsView({
  activeTool,
  onSelectTool,
  language,
  onLanguageChange,
  account,
  onSaveNote,
  onAddPlannerTasks,
  onIncrementAiUsage,
  onNavigatePricing,
}: AIToolsViewProps) {
  const [subject, setSubject] = useState<string>(SUBJECT_LIST[0]);
  const [level, setLevel] = useState<AcademicLevel>(account?.level ?? 'College');
  const [topic, setTopic] = useState('');
  const [contextText, setContextText] = useState('');
  const [pdfBase64, setPdfBase64] = useState('');
  const [pdfName, setPdfName] = useState('');
  const [hoursPerDay, setHoursPerDay] = useState(2);
  const [examDate, setExamDate] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultText, setResultText] = useState('');
  const [flashcards, setFlashcards] = useState<{ title: string; cards: FlashcardItem[] } | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [studyPlan, setStudyPlan] = useState<{
    goalTitle: string;
    summary: string;
    schedule: StudyPlanDay[];
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [pushedTasks, setPushedTasks] = useState(false);

  const currentToolMeta = TOOLS.find((t) => t.id === activeTool) ?? TOOLS[0];
  const currentPlan = SUBSCRIPTION_PLANS.find((p) => p.id === (account?.plan ?? 'free')) ?? SUBSCRIPTION_PLANS[0];
  const usedToday = account?.aiGenerationsUsedToday ?? 0;
  const quotaReached = usedToday >= currentPlan.dailyAiLimit;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      if (file.size > 8 * 1024 * 1024) {
        setError('Please select a PDF file smaller than 8 MB.');
        return;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setPdfBase64(reader.result);
          setPdfName(file.name);
        }
      };
      reader.readAsDataURL(file);
    } else if (file.type.startsWith('text/') || /\.(txt|md)$/i.test(file.name)) {
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setContextText(reader.result.slice(0, 24000));
          setPdfName(file.name);
          setPdfBase64('');
        }
      };
      reader.readAsText(file);
    } else {
      setError('Supported uploads: PDF (.pdf), Text (.txt), or Markdown (.md) files.');
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (quotaReached) {
      setError(
        `Daily limit reached (${usedToday}/${currentPlan.dailyAiLimit} on ${currentPlan.name} plan). Upgrade your plan preview in Plans & Billing to continue.`
      );
      return;
    }

    setError(null);
    setSavedNotice(false);
    setPushedTasks(false);
    setLoading(true);

    try {
      const res = await fetch('/api/ai/study-tool', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tool: activeTool,
          topic,
          subject,
          level,
          language,
          contextText,
          pdfBase64: activeTool === 'pdf-summary' ? pdfBase64 : undefined,
          pdfName: activeTool === 'pdf-summary' ? pdfName : undefined,
          hoursPerDay,
          examDate,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate study content.');
      }

      if (activeTool === 'flashcards' && data.structured?.cards) {
        setFlashcards(data.structured);
        setCardIndex(0);
        setCardFlipped(false);
        setShowHint(false);
        setResultText('');
        setStudyPlan(null);
      } else if (activeTool === 'study-planner' && data.structured?.schedule) {
        setStudyPlan(data.structured);
        setResultText('');
        setFlashcards(null);
      } else {
        setResultText(data.content || '');
        setFlashcards(null);
        setStudyPlan(null);
      }

      onIncrementAiUsage();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong while calling Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveToLibrary = () => {
    const noteTitle =
      topic.trim() ||
      (flashcards ? flashcards.title : '') ||
      (studyPlan ? studyPlan.goalTitle : '') ||
      (pdfName ? `Summary: ${pdfName}` : `${currentToolMeta.label} (${subject})`);

    let textBody = resultText;
    if (flashcards) {
      textBody = flashcards.cards
        .map((c, idx) => `## Card ${idx + 1}: ${c.front}\n${c.back}\n*Hint: ${c.hint}*`)
        .join('\n\n');
    } else if (studyPlan) {
      textBody = `${studyPlan.summary}\n\n${studyPlan.schedule
        .map(
          (d) =>
            `## ${d.dayLabel}: ${d.focusTopic} (${d.durationMinutes} min)\n${d.tasks
              .map((t) => `- ${t}`)
              .join('\n')}\n**Milestone:** ${d.milestone}`
        )
        .join('\n\n')}`;
    }

    onSaveNote({
      tool: activeTool,
      title: noteTitle,
      subject,
      language,
      content: textBody,
      flashcards: flashcards?.cards,
      studyPlan: studyPlan ?? undefined,
    });
    setSavedNotice(true);
  };

  const handleCopy = async () => {
    const textToCopy =
      resultText ||
      (flashcards
        ? flashcards.cards.map((c) => `Q: ${c.front}\nA: ${c.back}`).join('\n\n')
        : studyPlan
        ? studyPlan.schedule.map((d) => `${d.dayLabel} - ${d.focusTopic}: ${d.tasks.join(', ')}`).join('\n')
        : '');
    if (!textToCopy) return;
    await navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleDownloadPdf = () => {
    const title = topic.trim() || flashcards?.title || studyPlan?.goalTitle || currentToolMeta.label;
    const textBody =
      resultText ||
      (flashcards
        ? flashcards.cards.map((c, idx) => `## Card ${idx + 1}: ${c.front}\n${c.back}`).join('\n\n')
        : studyPlan
        ? studyPlan.schedule
            .map((d) => `## ${d.dayLabel}: ${d.focusTopic}\n${d.tasks.map((t) => `- ${t}`).join('\n')}`)
            .join('\n\n')
        : '');

    if (!textBody) return;
    downloadTextNotePdf({
      filename: `${subject}_${activeTool}`,
      title,
      meta: `${subject} · ${level} · ${language} · Generated with StudyMate AI`,
      content: textBody,
    });
  };

  const hasOutput = Boolean(resultText || flashcards || studyPlan);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
            AI Study Tools
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            All 7 tools powered server-side by Gemini AI in English or Hindi.
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="text-slate-500 dark:text-slate-400 tabular-nums">
            Daily quota: <strong className="text-slate-900 dark:text-slate-100">{usedToday}</strong> /{' '}
            {currentPlan.dailyAiLimit === 999 ? 'Unlimited' : currentPlan.dailyAiLimit} ({currentPlan.name})
          </span>
          {quotaReached && (
            <button
              type="button"
              onClick={onNavigatePricing}
              className="font-semibold text-violet-600 hover:underline dark:text-violet-400"
            >
              Upgrade Plan
            </button>
          )}
        </div>
      </div>

      {/* Tool Tabs */}
      <div className="flex flex-wrap gap-2 rounded-2xl border border-slate-200/80 bg-white p-2 dark:border-slate-800 dark:bg-[#161A28]">
        {TOOLS.map((tool) => {
          const Icon = tool.icon;
          const isSelected = activeTool === tool.id;
          return (
            <button
              key={tool.id}
              type="button"
              onClick={() => {
                onSelectTool(tool.id);
                setError(null);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
                isSelected
                  ? 'bg-violet-600 text-white shadow-xs'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" />
              <span>{tool.label}</span>
            </button>
          );
        })}
      </div>

      {/* Workspace Split: Input Form + Output */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleGenerate}
          className="space-y-4 rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28] lg:col-span-5"
        >
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              {currentToolMeta.label}
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
              {currentToolMeta.helper}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Subject
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                {SUBJECT_LIST.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
                <option value="History & Civics">History & Civics</option>
                <option value="Literature">Literature</option>
                <option value="General Studies">General Studies</option>
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Academic Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value as AcademicLevel)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value="School">School (High School)</option>
                <option value="College">College (Undergraduate)</option>
                <option value="University">University / Honors</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Output Language
            </label>
            <div className="grid grid-cols-2 gap-2 rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-900">
              {(['English', 'Hindi'] as StudyLanguage[]).map((lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => onLanguageChange(lang)}
                  className={`rounded-lg py-1.5 text-xs font-semibold transition-colors ${
                    language === lang
                      ? 'bg-white text-violet-700 shadow-2xs dark:bg-slate-800 dark:text-violet-300'
                      : 'text-slate-600 hover:text-slate-900 dark:text-slate-400'
                  }`}
                >
                  {lang === 'Hindi' ? 'Hindi (हिन्दी)' : 'English'}
                </button>
              ))}
            </div>
          </div>

          {activeTool === 'pdf-summary' && (
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Upload PDF or Text File
              </label>
              <label className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-violet-300 bg-violet-50/40 px-4 py-4 text-center transition-colors hover:bg-violet-50 dark:border-violet-800 dark:bg-violet-950/20 dark:hover:bg-violet-950/40">
                <FileUp className="h-5 w-5 text-violet-600 dark:text-violet-400" />
                <span className="mt-1.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {pdfName ? `Selected: ${pdfName}` : 'Click to upload .pdf, .txt, or .md (max 8 MB)'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.txt,.md,application/pdf,text/plain"
                  onChange={handleFileUpload}
                  className="sr-only"
                />
              </label>
            </div>
          )}

          {activeTool === 'study-planner' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Hours / Day
                </label>
                <input
                  type="number"
                  min={1}
                  max={12}
                  value={hoursPerDay}
                  onChange={(e) => setHoursPerDay(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Target Exam Date
                </label>
                <input
                  type="date"
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {activeTool === 'doubt'
                ? 'Your Question or Doubt'
                : activeTool === 'answer'
                ? 'Exam Question'
                : activeTool === 'pdf-summary'
                ? 'Focus Instructions (Optional)'
                : 'Topic / Syllabus'}
            </label>
            <textarea
              rows={3}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={currentToolMeta.placeholder}
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {activeTool === 'pdf-summary'
                ? 'Or Paste Lecture / Document Text'
                : 'Additional Context or Marks Weightage (Optional)'}
            </label>
            <textarea
              rows={3}
              value={contextText}
              onChange={(e) => setContextText(e.target.value)}
              placeholder="Paste source text, your current attempt, or syllabus sub-points..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-violet-700 disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating in {language}...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Run {currentToolMeta.label}</span>
              </>
            )}
          </button>
        </form>

        {/* Output Panel */}
        <div className="flex flex-col rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28] lg:col-span-7">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
            <div>
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Generated Output
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {subject} · {level} · {language}
              </p>
            </div>

            {hasOutput && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveToLibrary}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {savedNotice ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <BookmarkPlus className="h-3.5 w-3.5" />}
                  <span>{savedNotice ? 'Saved' : 'Save Note'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copied ? 'Copied' : 'Copy'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadPdf}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 hover:bg-violet-100 dark:bg-violet-950/60 dark:text-violet-300 dark:hover:bg-violet-900/60"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>PDF</span>
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 flex-1">
            {loading ? (
              <div className="space-y-3 py-6">
                <div className="h-5 w-2/5 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-11/12 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="h-4 w-4/5 animate-pulse rounded-lg bg-slate-100 dark:bg-slate-800" />
                <div className="h-24 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
              </div>
            ) : flashcards && flashcards.cards.length > 0 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
                  <span>{flashcards.title}</span>
                  <span className="tabular-nums">
                    Card {cardIndex + 1} of {flashcards.cards.length}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setCardFlipped(!cardFlipped)}
                  className="flex min-h-[220px] w-full flex-col items-center justify-center rounded-2xl border border-violet-200 bg-violet-50/40 p-6 text-center transition-colors hover:border-violet-300 dark:border-violet-900/60 dark:bg-violet-950/20"
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    {cardFlipped ? 'Answer' : 'Prompt — Click to Flip'}
                  </span>
                  <p className="mt-3 max-w-lg text-base font-medium leading-relaxed text-slate-900 dark:text-slate-100">
                    {cardFlipped
                      ? flashcards.cards[cardIndex].back
                      : flashcards.cards[cardIndex].front}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                    <RotateCw className="h-3.5 w-3.5" />
                    <span>Flip card</span>
                  </span>
                </button>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setShowHint(!showHint)}
                    className="text-xs font-semibold text-violet-600 hover:underline dark:text-violet-400"
                  >
                    {showHint ? 'Hide Hint' : 'Show Hint'}
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={cardIndex === 0}
                      onClick={() => {
                        setCardIndex((i) => Math.max(0, i - 1));
                        setCardFlipped(false);
                        setShowHint(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      <ChevronLeft className="h-4 w-4" />
                      <span>Prev</span>
                    </button>
                    <button
                      type="button"
                      disabled={cardIndex >= flashcards.cards.length - 1}
                      onClick={() => {
                        setCardIndex((i) => Math.min(flashcards.cards.length - 1, i + 1));
                        setCardFlipped(false);
                        setShowHint(false);
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      <span>Next</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {showHint && (
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                    <strong>Hint:</strong> {flashcards.cards[cardIndex].hint}
                  </div>
                )}
              </div>
            ) : studyPlan ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h4 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                      {studyPlan.goalTitle}
                    </h4>
                    <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{studyPlan.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onAddPlannerTasks(
                        studyPlan.schedule.map((day) => ({
                          title: `${day.dayLabel}: ${day.focusTopic}`,
                          subject,
                          dueLabel: day.dayLabel,
                          estimatedMinutes: day.durationMinutes,
                        }))
                      );
                      setPushedTasks(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-violet-700 whitespace-nowrap"
                  >
                    {pushedTasks ? <Check className="h-3.5 w-3.5" /> : <CalendarClock className="h-3.5 w-3.5" />}
                    <span>{pushedTasks ? 'Added to Dashboard' : 'Add All to Study Tasks'}</span>
                  </button>
                </div>

                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                  {studyPlan.schedule.map((day, idx) => (
                    <div key={idx} className="py-3.5">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                          {day.dayLabel} · {day.focusTopic}
                        </span>
                        <span className="text-xs font-medium text-violet-600 dark:text-violet-400 tabular-nums">
                          {day.durationMinutes} min
                        </span>
                      </div>
                      <ul className="mt-1.5 list-disc space-y-1 pl-5 text-xs text-slate-600 dark:text-slate-300">
                        {day.tasks.map((t, i) => (
                          <li key={i}>{t}</li>
                        ))}
                      </ul>
                      <div className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                        <strong>Milestone:</strong> {day.milestone}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : resultText ? (
              <MarkdownContent content={resultText} />
            ) : (
              <div className="flex min-h-[260px] flex-col items-center justify-center text-center px-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-950/60 dark:text-violet-400">
                  <Sparkles className="h-6 w-6" />
                </div>
                <h4 className="mt-3 font-display text-sm font-semibold text-slate-900 dark:text-white">
                  Ready when you are
                </h4>
                <p className="mt-1 max-w-sm text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Choose a subject, pick English or Hindi, and enter a topic or upload a PDF to generate structured academic study help.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
