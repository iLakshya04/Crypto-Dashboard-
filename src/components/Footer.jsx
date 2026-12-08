import React from 'react';
import { useTerminal } from '../context/TerminalContext';

export default function Footer() {
  const { setIsAboutOpen } = useTerminal();

  return (
    <footer className="border-t border-slate-200 dark:border-obsidian-800/80 mt-10">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div>
          Built by <span className="font-medium text-slate-700 dark:text-slate-200">Lakshya</span> · B.Tech Electronics Engineering, IIT (BHU) Varanasi · Market data via CoinGecko API
        </div>
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setIsAboutOpen(true)}
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            About Project
          </button>
          <a
            href="https://github.com/iLakshya04"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/lakshya-bhardwaj-804437289"
            target="_blank"
            rel="noreferrer"
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            LinkedIn
          </a>
          <a
            href="mailto:ilakshy04nr@gmail.com"
            className="hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
          >
            ilakshy04nr@gmail.com
          </a>
        </div>
      </div>
    </footer>
  );
}
