import { Crown, Download } from 'lucide-react';
import { UI_COPY, type UiLocale } from '../data/creatorArchitecture';

export type ActiveTab = 'video' | 'analyzer' | 'tools' | 'skills' | 'android' | 'history' | 'help';

interface TopNavProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  locale: UiLocale;
  onDownloadZip: () => void;
  isBuildingZip: boolean;
}

export function TopNav({
  activeTab,
  onSelectTab,
  locale,
  onDownloadZip,
  isBuildingZip,
}: TopNavProps) {
  const copy = UI_COPY[locale];

  const navItems: Array<{ id: ActiveTab; label: string }> = [
    { id: 'video', label: copy.navVideo },
    { id: 'analyzer', label: copy.navAnalyzer },
    { id: 'tools', label: copy.navTools },
    { id: 'skills', label: copy.navSkills },
    { id: 'android', label: copy.navAndroid },
    { id: 'help', label: copy.navHelp },
  ];

  return (
    <header className="sticky top-0 z-30 bg-slate-950 text-white border-b border-slate-800">
      <div className="max-w-[1360px] mx-auto px-6 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={() => onSelectTab('video')}
          className="inline-flex items-center gap-2.5 font-display text-lg font-bold tracking-tight text-white whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
        >
          <span className="w-7 h-7 rounded-lg bg-amber-500 text-slate-950 flex items-center justify-center">
            <Crown className="w-4 h-4" aria-hidden="true" />
          </span>
          <span>{copy.brand}</span>
          <span className="text-[11px] font-semibold uppercase tracking-wider text-amber-400 border border-amber-400/30 bg-amber-500/10 px-1.5 py-0.5 rounded">
            PRO
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
          {navItems.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
                  isActive
                    ? 'border-amber-400 text-white'
                    : 'border-transparent text-slate-300 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <div className="shrink-0">
          <button
            type="button"
            onClick={onDownloadZip}
            disabled={isBuildingZip}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isBuildingZip ? copy.buildingZip : copy.downloadZip}</span>
          </button>
        </div>
      </div>

      <div className="md:hidden border-t border-slate-800 px-4 py-2 flex items-center gap-5 overflow-x-auto">
        {navItems.map((item) => {
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectTab(item.id)}
              className={`py-1 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 ${
                isActive
                  ? 'border-amber-400 text-white'
                  : 'border-transparent text-slate-300'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
