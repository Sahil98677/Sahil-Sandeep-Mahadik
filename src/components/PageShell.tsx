import React from 'react';
import { ArrowLeft, ArrowUpRight } from 'lucide-react';

export type PageView =
  | 'home'
  | 'about'
  | 'experience'
  | 'projects'
  | 'connections'
  | 'contact'
  | 'tools';

interface PageShellProps {
  label: string;
  onNavigate: (page: PageView) => void;
  showConnectLink?: boolean;
  children: React.ReactNode;
}

export const PageShell: React.FC<PageShellProps> = ({
  label,
  onNavigate,
  showConnectLink = true,
  children,
}) => {
  return (
    <div className="pt-22 sm:pt-24 pb-3 sm:pb-4 flex flex-col">
      {/* Top Breadcrumb */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mb-2">
        <nav
          aria-label="Breadcrumb"
          className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-[#a0a89f]"
        >
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="hover:text-zinc-950 dark:hover:text-[#c2f970] transition-colors cursor-pointer"
          >
            Home
          </button>
          <span aria-hidden="true" className="text-zinc-400 dark:text-zinc-600">
            /
          </span>
          <span className="text-zinc-900 dark:text-[#edf0e9] font-medium">{label}</span>
        </nav>
      </div>

      {/* Dedicated Page Content */}
      <div className="flex-1">{children}</div>

      {/* Bottom Return Row */}
      <div className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 mt-4 pt-4 border-t border-zinc-300/80 dark:border-[#2c322d] flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="inline-flex items-center gap-2 text-sm font-medium text-zinc-700 dark:text-[#a0a89f] hover:text-zinc-950 dark:hover:text-[#edf0e9] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Home</span>
        </button>

        {showConnectLink && (
          <button
            type="button"
            onClick={() => onNavigate('contact')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700 dark:text-[#c2f970] hover:opacity-85 transition-opacity cursor-pointer whitespace-nowrap"
          >
            <span>Let&apos;s connect</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
};
