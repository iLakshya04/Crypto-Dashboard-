import React, { useEffect } from 'react';
import { Mail, X } from 'lucide-react';
import { useTerminal } from '../context/TerminalContext';

function GitHubIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function LinkedInIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M19 3a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h14m-.5 15.5v-5.3a3.26 3.26 0 00-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 011.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 001.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 00-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
    </svg>
  );
}

export default function AboutProjectModal() {
  const { isAboutOpen, setIsAboutOpen } = useTerminal();

  useEffect(() => {
    if (!isAboutOpen) return;
    const onEsc = (e) => {
      if (e.key === 'Escape') setIsAboutOpen(false);
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [isAboutOpen, setIsAboutOpen]);

  if (!isAboutOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-[2px]"
      onClick={() => setIsAboutOpen(false)}
      role="dialog"
      aria-modal="true"
      aria-label="About QuantPulse project and developer profile"
    >
      <div
        className="w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl border border-slate-200 dark:border-obsidian-700 bg-white dark:bg-obsidian-950 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-200 dark:border-obsidian-800">
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-slate-50">
              Crypto Market Terminal — Project & Developer Profile
            </h2>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              React · CoinGecko API · Recharts · Tailwind CSS · 2025, rebuilt 2026
            </p>
          </div>
          <button
            type="button"
            onClick={() => setIsAboutOpen(false)}
            aria-label="Close modal"
            className="p-1.5 rounded-lg border border-slate-200 dark:border-obsidian-700 text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-5 space-y-6 text-sm text-slate-700 dark:text-slate-300">
          {/* Project */}
          <div>
            <h3 className="font-display text-sm font-semibold text-slate-900 dark:text-slate-100 mb-2">
              How it works
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 list-disc pl-5">
              <li>
                <strong>Market data:</strong> Top 120 coins by market cap from CoinGecko's <code className="font-mono text-xs">/coins/markets</code>, <code className="font-mono text-xs">/global</code> and <code className="font-mono text-xs">/market_chart</code> endpoints: prices, 1h/24h/7d change, volume to market cap ratio and BTC/ETH dominance, refreshed every minute.
              </li>
              <li>
                <strong>Caching and fallbacks:</strong> Responses are cached in memory and <code className="font-mono text-xs">localStorage</code> and identical in-flight requests are shared. If CoinGecko is rate-limited or unreachable, the app shows cached or bundled sample data; charts without real history are generated for illustration.
              </li>
              <li>
                <strong>Charts and portfolio:</strong> Price and volume charts from 24H to 1Y, 7-day sparklines, and a portfolio allocation chart with unrealised profit and loss, in USD, INR or EUR.
              </li>
              <li>
                <strong>State:</strong> React Context, with the watchlist, holdings and display preferences saved in the browser.
              </li>
            </ul>
          </div>

          {/* Developer Identity & Experience */}
          <div className="pt-4 border-t border-slate-200 dark:border-obsidian-800 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-slate-50">
                  Lakshya
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  B.Tech in Electronics Engineering · IIT (BHU), Varanasi (2022–2026) · CPI 8.67 / 10.0
                </p>
              </div>
              <div className="flex items-center gap-2">
                <a
                  href="https://github.com/iLakshya04"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-obsidian-700 hover:border-emerald-500/50 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <GitHubIcon />
                  <span>GitHub</span>
                </a>
                <a
                  href="https://www.linkedin.com/in/lakshya-bhardwaj-804437289"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-obsidian-700 hover:border-emerald-500/50 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <LinkedInIcon />
                  <span>LinkedIn</span>
                </a>
                <a
                  href="mailto:ilakshy04nr@gmail.com"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-obsidian-700 hover:border-emerald-500/50 text-slate-700 dark:text-slate-200 transition-colors"
                >
                  <Mail className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Email</span>
                </a>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded-xl border border-slate-200 dark:border-obsidian-800 bg-slate-50 dark:bg-obsidian-900 p-3.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Gentari — Front-End Developer Intern
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  Jun 2025 – Aug 2025
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Built an employee performance review admin interface in React, TypeScript and Tailwind CSS, with employee filtering, pagination and CSV export, and prototyped manager review and feedback screens.
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-obsidian-800 bg-slate-50 dark:bg-obsidian-900 p-3.5">
                <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Machine Learning Projects
                </div>
                <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400 mt-0.5">
                  2025; upgraded 2026
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  THz unit cell transmission modelling (undergraduate project, team of three, guide: Dr. Somak Bhattacharyya). <a href="https://ilakshya04.github.io/btpsem7/" target="_blank" rel="noreferrer" className="underline hover:text-emerald-500">Live demo</a>. Also 6G link spectral efficiency prediction and inverse design on synthetic data.
                </p>
              </div>
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="font-medium text-slate-700 dark:text-slate-200">Honors:</span>
              <span>Cleared NTSE</span>
              <span aria-hidden="true">·</span>
              <span>JEE Advanced AIR 2260</span>
              <span aria-hidden="true">·</span>
              <span>JEE Main AIR 1368</span>
              <span aria-hidden="true">·</span>
              <span>CUET (PG) 2026 General Management AIR 5</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
