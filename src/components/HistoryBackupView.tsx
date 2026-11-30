import { useMemo, useRef, useState } from 'react';
import { Download, Printer, Search, Share2, Star, Trash2, Upload } from 'lucide-react';
import { type HistoryItem, type UiLocale } from '../data/creatorArchitecture';

interface HistoryBackupViewProps {
  locale: UiLocale;
  entries: HistoryItem[];
  onToggleFavorite: (id: string) => void;
  onDeleteEntry: (id: string) => void;
  onClearAll: () => void;
  onRestoreEntries: (imported: HistoryItem[], merge: boolean) => void;
}

export function HistoryBackupView({
  locale,
  entries,
  onToggleFavorite,
  onDeleteEntry,
  onClearAll,
  onRestoreEntries,
}: HistoryBackupViewProps) {
  const [query, setQuery] = useState('');
  const [starredOnly, setStarredOnly] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [printItem, setPrintItem] = useState<HistoryItem | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return entries.filter((e) => {
      if (starredOnly && !e.favorite) return false;
      if (!q) return true;
      return (
        e.topic.toLowerCase().includes(q) ||
        e.toolTitle.toLowerCase().includes(q) ||
        e.output.toLowerCase().includes(q)
      );
    });
  }, [entries, query, starredOnly]);

  const handleExportJson = () => {
    const payload = {
      app: 'CreatorJavaStudio',
      schemaVersion: 1,
      exportedAt: new Date().toISOString(),
      entries,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `creator_studio_backup_${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setStatusMessage(
      locale === 'te'
        ? `${entries.length} ఎంట్రీలతో JSON బ్యాకప్ డౌన్‌లోడ్ అయింది.`
        : `Exported JSON backup with ${entries.length} entries.`
    );
  };

  const handleImportFile = async (file: File | undefined) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { entries?: HistoryItem[] };
      if (!Array.isArray(parsed.entries)) {
        throw new Error('Missing entries array in backup JSON.');
      }
      onRestoreEntries(parsed.entries, true);
      setStatusMessage(
        locale === 'te'
          ? `${parsed.entries.length} ఎంట్రీలు రీస్టోర్ చేయబడ్డాయి.`
          : `Restored ${parsed.entries.length} entries from JSON backup.`
      );
    } catch (err: unknown) {
      setStatusMessage(err instanceof Error ? err.message : 'Invalid JSON backup file.');
    }
  };

  const handleShareEntry = async (item: HistoryItem) => {
    const fullText = `${item.toolTitle} — ${item.topic}\n\n${item.output}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: item.topic, text: fullText });
        return;
      } catch {
        // Fallback to clipboard copy below
      }
    }
    await navigator.clipboard.writeText(fullText);
    setStatusMessage(locale === 'te' ? 'క్లిప్‌బోర్డ్‌లోకి కాపీ అయింది.' : 'Copied entry to clipboard.');
  };

  const handlePrintPdf = (item: HistoryItem) => {
    setPrintItem(item);
    setTimeout(() => {
      window.print();
    }, 80);
  };

  return (
    <section className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {locale === 'te'
              ? 'లోకల్ హిస్టరీ & JSON బ్యాకప్ / రీస్టోర్'
              : 'Local History & JSON Backup / Restore'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600">
            {locale === 'te'
              ? 'Android లో SharedPreferences + BackupRestoreManager.java లాగా ఇక్కడ బ్రౌజర్ లోకల్ స్టోరేజ్‌లో సేవ్ అవుతుంది.'
              : 'Mirrors LocalHistoryManager.java (SharedPreferences) and BackupRestoreManager.java with instant PDF print and Share.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locale === 'te' ? 'JSON బ్యాకప్ ఎగుమతి' : 'Export JSON Backup'}</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:border-slate-400 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locale === 'te' ? 'JSON రీస్టోర్' : 'Restore JSON'}</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(e) => {
              handleImportFile(e.target.files?.[0]);
              e.target.value = '';
            }}
          />

          {entries.length > 0 && (
            <button
              type="button"
              onClick={onClearAll}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'te' ? 'అన్నీ క్లియర్' : 'Clear All'}</span>
            </button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div className="px-4 py-3 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-900">
          {statusMessage}
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-600 tabular-nums">
            {filtered.length} / {entries.length} {locale === 'te' ? 'సేవ్ చేసిన రికార్డులు' : 'saved entries'}
          </span>
          <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setStarredOnly(false)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                !starredOnly ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? 'అన్నీ' : 'All'}
            </button>
            <button
              type="button"
              onClick={() => setStarredOnly(true)}
              className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer ${
                starredOnly ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? 'స్టార్ చేసినవి' : 'Starred'}
            </button>
          </div>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={locale === 'te' ? 'హిస్టరీలో వెతకండి...' : 'Search local history...'}
            className="pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg w-full sm:w-72 focus:outline-none focus:border-blue-700"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <p className="text-sm font-semibold text-slate-900">
            {locale === 'te' ? 'ఇంకా ఎలాంటి హిస్టరీ సేవ్ కాలేదు' : 'No saved history entries yet'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {locale === 'te'
              ? 'ఏదైనా టూల్ రన్ చేసినప్పుడు అది ఆటోమేటిక్‌గా ఇక్కడ సేవ్ అవుతుంది లేదా JSON బ్యాకప్‌ను రీస్టోర్ చేయండి.'
              : 'Run any of the 6 creator tools to auto-save outputs here, or restore an existing JSON backup.'}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-slate-200 rounded-xl p-5"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-blue-800">{item.toolTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span className="uppercase">{item.language}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(item.id)}
                    className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                      item.favorite
                        ? 'text-amber-700 bg-amber-50'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${item.favorite ? 'fill-amber-500 text-amber-600' : ''}`}
                      aria-hidden="true"
                    />
                    <span>{item.favorite ? (locale === 'te' ? 'స్టార్' : 'Starred') : (locale === 'te' ? 'స్టార్' : 'Star')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShareEntry(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'te' ? 'షేర్' : 'Share'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handlePrintPdf(item)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 rounded-md cursor-pointer"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteEntry(item.id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-red-700 hover:bg-red-50 rounded-md cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{locale === 'te' ? 'తొలగించు' : 'Delete'}</span>
                  </button>
                </div>
              </div>

              <h3 className="mt-3 font-display text-base font-bold text-slate-900">
                {item.topic}
              </h3>
              <pre className="mt-2 whitespace-pre-wrap font-sans text-sm text-slate-700 leading-relaxed max-h-60 overflow-y-auto">
                {item.output}
              </pre>
            </article>
          ))}
        </div>
      )}

      {printItem && (
        <div id="printable-export" className="hidden print:block">
          <h1 className="text-xl font-bold text-slate-900">{printItem.topic}</h1>
          <p className="text-xs text-slate-500 mt-1">
            {printItem.toolTitle} · {new Date(printItem.createdAt).toLocaleString()}
          </p>
          <hr className="my-4 border-slate-300" />
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-slate-900">
            {printItem.output}
          </div>
        </div>
      )}
    </section>
  );
}
