import { Globe, Menu, Moon, Search, Sun } from 'lucide-react';
import { NavSection, StudentAccount, StudyLanguage } from '../types';

interface TopBarProps {
  activeSection: NavSection;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  language: StudyLanguage;
  onLanguageChange: (lang: StudyLanguage) => void;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  account: StudentAccount | null;
  onOpenMobileMenu: () => void;
  onNavigate: (section: NavSection) => void;
  onOpenAuth: () => void;
}

const SECTION_TITLES: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  'ai-tools': 'AI Study Tools',
  'mcq-practice': 'MCQ Practice',
  'study-materials': 'Study Materials',
  account: 'Account & History',
  pricing: 'Plans & Billing',
};

export function TopBar({
  activeSection,
  searchQuery,
  onSearchChange,
  language,
  onLanguageChange,
  theme,
  onToggleTheme,
  account,
  onOpenMobileMenu,
  onNavigate,
  onOpenAuth,
}: TopBarProps) {
  const initials = account
    ? account.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .slice(0, 2)
        .toUpperCase()
    : 'ST';

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200/80 bg-white/90 px-4 py-3 backdrop-blur-md dark:border-slate-800/80 dark:bg-[#131622]/90 sm:px-6 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="min-w-0">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
            StudyMate AI / <span className="text-violet-600 dark:text-violet-400">{SECTION_TITLES[activeSection]}</span>
          </div>
        </div>
      </div>

      <div className="hidden md:flex flex-1 max-w-md items-center">
        <div className="relative w-full">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search notes, study materials, or topics..."
            aria-label="Search study materials and saved notes"
            className="w-full rounded-xl border border-slate-200/90 bg-slate-50/80 py-2 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400 focus:border-violet-500 focus:bg-white focus:outline-none dark:border-slate-700/80 dark:bg-slate-900/70 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-violet-400"
          />
        </div>
      </div>

      <div className="flex items-center gap-2.5 shrink-0">
        <div
          className="flex items-center rounded-xl border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-900"
          role="group"
          aria-label="Preferred study language"
        >
          <Globe className="ml-2 mr-1 hidden h-3.5 w-3.5 text-slate-400 sm:block" />
          {(['English', 'Hindi'] as StudyLanguage[]).map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => onLanguageChange(lang)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                language === lang
                  ? 'bg-white text-violet-700 shadow-xs dark:bg-slate-800 dark:text-violet-300'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {lang === 'Hindi' ? 'हिन्दी' : 'English'}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={onToggleTheme}
          className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition-colors hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        {account ? (
          <button
            type="button"
            onClick={() => onNavigate('account')}
            className="inline-flex h-9 items-center gap-2 rounded-xl border border-slate-200 bg-white pr-3 pl-1.5 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-violet-600 text-[11px] font-bold text-white">
              {initials}
            </span>
            <span className="hidden sm:inline max-w-[110px] truncate">{account.name.split(' ')[0]}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenAuth}
            className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-violet-700 whitespace-nowrap"
          >
            Sign In
          </button>
        )}
      </div>
    </header>
  );
}
