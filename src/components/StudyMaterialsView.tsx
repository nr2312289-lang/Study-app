import { useMemo, useState } from 'react';
import { BookOpen, Download, Eye, FileText, X } from 'lucide-react';
import { MaterialCategory, StudyMaterial } from '../types';
import { STUDY_MATERIALS, SUBJECT_LIST } from '../data/studyContent';
import { downloadStructuredPdf } from '../utils/pdfExport';

interface StudyMaterialsViewProps {
  searchQuery: string;
  onLogMaterialDownload: (material: StudyMaterial) => void;
}

const CATEGORIES: ('All' | MaterialCategory)[] = [
  'All',
  'Subject Notes',
  'Chapter Resources',
  'Important Questions',
  'Previous-Year Papers',
];

export function StudyMaterialsView({
  searchQuery,
  onLogMaterialDownload,
}: StudyMaterialsViewProps) {
  const [subjectFilter, setSubjectFilter] = useState<string>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | MaterialCategory>('All');
  const [previewItem, setPreviewItem] = useState<StudyMaterial | null>(null);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return STUDY_MATERIALS.filter((item) => {
      if (subjectFilter !== 'All' && item.subject !== subjectFilter) return false;
      if (categoryFilter !== 'All' && item.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.chapter.toLowerCase().includes(q) ||
        item.summary.toLowerCase().includes(q)
      );
    });
  }, [subjectFilter, categoryFilter, searchQuery]);

  const handleDownload = (item: StudyMaterial) => {
    downloadStructuredPdf({
      filename: `${item.subject}_${item.title}`,
      title: item.title,
      subtitle: `${item.subject} · ${item.chapter} · ${item.level} · ${item.category}`,
      sections: item.sections,
    });
    onLogMaterialDownload(item);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Study Materials & PDF Library
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Subject-wise notes, chapter resources, important questions, and previous-year question papers.
        </p>
      </div>

      {/* Filters */}
      <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-5 dark:border-slate-800 dark:bg-[#161A28]">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Category:</span>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                categoryFilter === cat
                  ? 'bg-violet-600 text-white'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-slate-500 dark:text-slate-400">Subject:</span>
          {(['All', ...SUBJECT_LIST] as string[]).map((subj) => (
            <button
              key={subj}
              type="button"
              onClick={() => setSubjectFilter(subj)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                subjectFilter === subj
                  ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                  : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
              }`}
            >
              {subj}
            </button>
          ))}
        </div>
      </div>

      {/* Resource Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:bg-[#161A28]">
          <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
          <h3 className="mt-3 font-display text-base font-semibold text-slate-900 dark:text-white">
            No matching study resources
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Clear your search query or switch subject/category filters to view all downloadable PDF packs.
          </p>
          <button
            type="button"
            onClick={() => {
              setSubjectFilter('All');
              setCategoryFilter('All');
            }}
            className="mt-4 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 sm:p-6 dark:border-slate-800 dark:bg-[#161A28]"
            >
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {item.subject} · {item.category} · {item.level}
                </div>
                <h2 className="mt-1.5 font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h2>
                <div className="mt-1 text-xs font-medium text-violet-600 dark:text-violet-400 tabular-nums">
                  {item.chapter} · {item.pages} pages · {item.updatedLabel}
                </div>
                <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {item.summary}
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setPreviewItem(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>Preview Notes</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(item)}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
        >
          <div className="max-h-[85vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl dark:border-slate-800 dark:bg-[#161A28]">
            <div className="flex items-start justify-between gap-4 border-b border-slate-100 pb-4 dark:border-slate-800">
              <div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {previewItem.subject} · {previewItem.chapter} · {previewItem.category}
                </div>
                <h3 className="mt-1 font-display text-xl font-bold text-slate-900 dark:text-white">
                  {previewItem.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
                aria-label="Close preview"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5">
              {previewItem.sections.map((sec, idx) => (
                <div key={idx}>
                  <h4 className="flex items-center gap-2 font-display text-base font-semibold text-slate-900 dark:text-slate-100">
                    <FileText className="h-4 w-4 text-violet-600 dark:text-violet-400" />
                    <span>{sec.heading}</span>
                  </h4>
                  <ul className="mt-2 list-disc space-y-1.5 pl-6 text-sm text-slate-700 dark:text-slate-300">
                    {sec.points.map((pt, pIdx) => (
                      <li key={pIdx} className="leading-relaxed">
                        {pt}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-slate-100 pt-4 dark:border-slate-800">
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => handleDownload(previewItem)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-700"
              >
                <Download className="h-3.5 w-3.5" />
                <span>Download PDF</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
