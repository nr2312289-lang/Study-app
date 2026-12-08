import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  AcademicLevel,
  DifficultyLevel,
  MCQQuestion,
  QuizResult,
  StudyLanguage,
} from '../types';
import { MCQ_BANK, SUBJECT_LIST } from '../data/studyContent';

interface MCQPracticeViewProps {
  language: StudyLanguage;
  level: AcademicLevel;
  onSaveQuizResult: (result: Omit<QuizResult, 'id' | 'completedAt'>) => void;
}

export function MCQPracticeView({ language, level, onSaveQuizResult }: MCQPracticeViewProps) {
  const [selectedSubject, setSelectedSubject] = useState<string>('Physics');
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'All'>('All');
  const [aiTopic, setAiTopic] = useState('');
  const [aiQuestionCount, setAiQuestionCount] = useState(5);

  const [activeQuestions, setActiveQuestions] = useState<MCQQuestion[]>([]);
  const [quizSource, setQuizSource] = useState<'curated' | 'ai-generated'>('curated');
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const [generatingAi, setGeneratingAi] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const curatedMatches = useMemo(() => {
    return MCQ_BANK.filter(
      (q) =>
        q.subject === selectedSubject &&
        (difficulty === 'All' || q.difficulty === difficulty)
    );
  }, [selectedSubject, difficulty]);

  const startCuratedQuiz = () => {
    setError(null);
    if (curatedMatches.length === 0) {
      setError('No curated questions match that filter. Try "All" difficulties or generate an AI test.');
      return;
    }
    setActiveQuestions(curatedMatches);
    setQuizSource('curated');
    setCurrentIdx(0);
    setAnswers({});
    setFinished(false);
  };

  const startAiQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setGeneratingAi(true);
    try {
      const res = await fetch('/api/ai/generate-mcq', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: selectedSubject,
          topic: aiTopic.trim() || selectedSubject,
          difficulty: difficulty === 'All' ? 'Medium' : difficulty,
          count: aiQuestionCount,
          language,
          level,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not generate AI MCQs.');
      }
      setActiveQuestions(data.questions);
      setQuizSource('ai-generated');
      setCurrentIdx(0);
      setAnswers({});
      setFinished(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to generate custom MCQ test.');
    } finally {
      setGeneratingAi(false);
    }
  };

  const currentQ = activeQuestions[currentIdx];
  const selectedOption = currentQ ? answers[currentQ.id] : undefined;
  const hasAnsweredCurrent = selectedOption !== undefined;

  const correctCount = activeQuestions.reduce(
    (sum, q) => (answers[q.id] === q.correctIndex ? sum + 1 : sum),
    0
  );
  const answeredCount = Object.keys(answers).length;
  const incorrectCount = answeredCount - correctCount;

  const handleSelectOption = (optionIdx: number) => {
    if (!currentQ || hasAnsweredCurrent) return;
    setAnswers((prev) => ({ ...prev, [currentQ.id]: optionIdx }));
  };

  const handleNextOrFinish = () => {
    if (currentIdx < activeQuestions.length - 1) {
      setCurrentIdx((i) => i + 1);
    } else {
      const total = activeQuestions.length;
      const pct = Math.round((correctCount / Math.max(total, 1)) * 100);
      setFinished(true);
      onSaveQuizResult({
        subject: selectedSubject,
        difficulty: difficulty === 'All' ? 'Medium' : difficulty,
        totalQuestions: total,
        correctCount,
        incorrectCount: total - correctCount,
        percentage: pct,
        source: quizSource,
      });
    }
  };

  const resetToSetup = () => {
    setActiveQuestions([]);
    setAnswers({});
    setCurrentIdx(0);
    setFinished(false);
    setError(null);
  };

  if (activeQuestions.length > 0 && finished) {
    const pct = Math.round((correctCount / activeQuestions.length) * 100);
    return (
      <div className="space-y-6">
        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161A28]">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {selectedSubject} · {quizSource === 'ai-generated' ? 'AI-Generated Test' : 'Curated Test'} · Saved to History
              </div>
              <h2 className="mt-1 font-display text-2xl font-bold text-slate-900 dark:text-white">
                Test Completed — {pct}% Score
              </h2>
            </div>
            <button
              type="button"
              onClick={resetToSetup}
              className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Practice Another Subject</span>
            </button>
          </div>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/50">
              <div className="text-xs text-slate-500 dark:text-slate-400">Final Percentage</div>
              <div className="mt-1 font-display text-2xl font-bold text-violet-600 dark:text-violet-400 tabular-nums">
                {pct}%
              </div>
            </div>
            <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
              <div className="text-xs text-emerald-700 dark:text-emerald-400">Correct Answers</div>
              <div className="mt-1 font-display text-2xl font-bold text-emerald-700 dark:text-emerald-300 tabular-nums">
                {correctCount} / {activeQuestions.length}
              </div>
            </div>
            <div className="rounded-xl border border-rose-200/80 bg-rose-50/50 p-4 dark:border-rose-900/50 dark:bg-rose-950/20">
              <div className="text-xs text-rose-700 dark:text-rose-400">Incorrect Answers</div>
              <div className="mt-1 font-display text-2xl font-bold text-rose-700 dark:text-rose-300 tabular-nums">
                {activeQuestions.length - correctCount}
              </div>
            </div>
          </div>

          <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
            {activeQuestions.map((q, idx) => {
              const userAns = answers[q.id];
              const isCorrect = userAns === q.correctIndex;
              return (
                <div key={q.id} className="py-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {idx + 1}. {q.question}
                    </p>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                        isCorrect
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-rose-600 dark:text-rose-400'
                      }`}
                    >
                      {isCorrect ? <CheckCircle2 className="h-4 w-4" /> : <XCircle className="h-4 w-4" />}
                      <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 text-xs text-slate-600 dark:text-slate-400">
                    Your answer: <strong>{q.options[userAns] ?? 'Skipped'}</strong> · Correct:{' '}
                    <strong className="text-emerald-700 dark:text-emerald-400">
                      {q.options[q.correctIndex]}
                    </strong>
                  </div>
                  <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (activeQuestions.length > 0 && currentQ) {
    const isCorrect = selectedOption === currentQ.correctIndex;
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {currentQ.subject} · {currentQ.difficulty} Difficulty
            </div>
            <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white tabular-nums">
              Question {currentIdx + 1} of {activeQuestions.length}
            </h1>
          </div>

          <div className="flex items-center gap-4 text-xs font-semibold tabular-nums">
            <span className="text-emerald-600 dark:text-emerald-400">Correct: {correctCount}</span>
            <span className="text-rose-600 dark:text-rose-400">Incorrect: {incorrectCount}</span>
            <button
              type="button"
              onClick={resetToSetup}
              className="rounded-lg border border-slate-200 px-3 py-1.5 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Exit Test
            </button>
          </div>
        </div>

        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-violet-600 transition-all"
            style={{ width: `${((currentIdx + 1) / activeQuestions.length) * 100}%` }}
          />
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-white p-6 sm:p-8 dark:border-slate-800 dark:bg-[#161A28]">
          <h2 className="font-display text-lg font-semibold leading-snug text-slate-900 dark:text-white">
            {currentQ.question}
          </h2>

          <div className="mt-5 space-y-3">
            {currentQ.options.map((option, optIdx) => {
              const isSelected = selectedOption === optIdx;
              const isAnswer = optIdx === currentQ.correctIndex;
              let cardClass =
                'border-slate-200 bg-slate-50/50 text-slate-800 hover:border-violet-300 hover:bg-violet-50/40 dark:border-slate-800 dark:bg-slate-900/50 dark:text-slate-200 dark:hover:border-violet-700';

              if (hasAnsweredCurrent) {
                if (isAnswer) {
                  cardClass =
                    'border-emerald-500 bg-emerald-50/70 text-emerald-950 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-100';
                } else if (isSelected) {
                  cardClass =
                    'border-rose-500 bg-rose-50/70 text-rose-950 dark:border-rose-600 dark:bg-rose-950/40 dark:text-rose-100';
                } else {
                  cardClass =
                    'border-slate-200/60 bg-slate-50/30 text-slate-400 dark:border-slate-800/60 dark:bg-slate-900/30 dark:text-slate-500';
                }
              }

              return (
                <button
                  key={optIdx}
                  type="button"
                  disabled={hasAnsweredCurrent}
                  onClick={() => handleSelectOption(optIdx)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl border p-4 text-left text-sm font-medium transition-colors ${cardClass}`}
                >
                  <span className="flex items-center gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-current/20 text-xs font-bold tabular-nums">
                      {String.fromCharCode(65 + optIdx)}
                    </span>
                    <span>{option}</span>
                  </span>

                  {hasAnsweredCurrent && isAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="h-4 w-4" />
                      <span>Correct</span>
                    </span>
                  )}
                  {hasAnsweredCurrent && isSelected && !isAnswer && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-300">
                      <XCircle className="h-4 w-4" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {hasAnsweredCurrent && (
            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/70">
              <div
                className={`text-xs font-bold uppercase tracking-wider ${
                  isCorrect ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'
                }`}
              >
                {isCorrect ? 'Correct Answer' : 'Incorrect Answer'}
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                {currentQ.explanation}
              </p>
              <div className="mt-4 flex justify-end">
                <button
                  type="button"
                  onClick={handleNextOrFinish}
                  className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
                >
                  <span>{currentIdx < activeQuestions.length - 1 ? 'Next Question' : 'View Final Score'}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          MCQ Practice & Assessments
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Test yourself with instant feedback, detailed explanations, and difficulty filters.
        </p>
      </div>

      {/* Subject & Difficulty Controls */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              1. Select Subject
            </label>
            <div className="flex flex-wrap gap-2">
              {SUBJECT_LIST.map((subj) => (
                <button
                  key={subj}
                  type="button"
                  onClick={() => setSelectedSubject(subj)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    selectedSubject === subj
                      ? 'bg-violet-600 text-white'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {subj}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              2. Difficulty Level
            </label>
            <div className="flex flex-wrap gap-2">
              {(['All', 'Easy', 'Medium', 'Hard'] as const).map((diff) => (
                <button
                  key={diff}
                  type="button"
                  onClick={() => setDifficulty(diff)}
                  className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors ${
                    difficulty === diff
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                  }`}
                >
                  {diff}
                </button>
              ))}
            </div>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* Two Practice Modes */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]">
          <div>
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
              Curated Subject Test
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
              Instant offline-ready practice set for <strong>{selectedSubject}</strong> ({difficulty}) with 4 options per question and verified explanations.
            </p>
            <div className="mt-4 text-xs font-medium text-slate-500 dark:text-slate-400 tabular-nums">
              {curatedMatches.length} questions available in current selection
            </div>
          </div>

          <button
            type="button"
            onClick={startCuratedQuiz}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"
          >
            <span>Start Curated MCQ Test</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={startAiQuiz}
          className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 dark:border-slate-800 dark:bg-[#161A28]"
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Custom AI MCQ Generator
              </h2>
              <Sparkles className="h-4 w-4 text-violet-600 dark:text-violet-400" />
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Generate fresh {language} MCQs on any exact chapter or sub-topic using Gemini AI.
            </p>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <input
                type="text"
                value={aiTopic}
                onChange={(e) => setAiTopic(e.target.value)}
                placeholder={`Topic in ${selectedSubject} (optional)`}
                className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              />
              <select
                value={aiQuestionCount}
                onChange={(e) => setAiQuestionCount(Number(e.target.value))}
                aria-label="Number of questions"
                className="rounded-xl border border-slate-200 bg-slate-50/70 px-3 py-2 text-sm text-slate-900 focus:border-violet-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
              >
                <option value={4}>4 Questions</option>
                <option value={5}>5 Questions</option>
                <option value={8}>8 Questions</option>
                <option value={10}>10 Questions</option>
              </select>
            </div>
          </div>

          <button
            type="submit"
            disabled={generatingAi}
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-violet-600 bg-violet-50/50 px-4 py-2.5 text-sm font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:opacity-60 dark:border-violet-500 dark:bg-violet-950/30 dark:text-violet-300 dark:hover:bg-violet-900/50"
          >
            {generatingAi ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Generating {aiQuestionCount} MCQs...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Generate AI Quiz ({language})</span>
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
