import { useEffect, useState } from 'react';
import { downloadCodeOnTheGoZip, downloadWin11DesktopZip } from './android/zipBuilder';
import { AndroidProjectExplorer } from './components/AndroidProjectExplorer';
import { HistoryBackupView } from './components/HistoryBackupView';
import { SkillsDirectory } from './components/SkillsDirectory';
import { ToolsWorkspace } from './components/ToolsWorkspace';
import { TopNav, type ActiveTab } from './components/TopNav';
import {
  CREATOR_SKILLS,
  UI_COPY,
  type CreatorSkillSpec,
  type HistoryItem,
  type ToolId,
  type UiLocale,
} from './data/creatorArchitecture';

const HISTORY_STORAGE_KEY = 'creator_java_studio_history_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('tools');
  const [locale, setLocale] = useState<UiLocale>('en');
  const [activeTool, setActiveTool] = useState<ToolId>('script_writer');
  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>([
    'skill_01_hook_architecture',
    'skill_03_bilingual_tenglish',
  ]);
  const [historyEntries, setHistoryEntries] = useState<HistoryItem[]>(() => {
    try {
      const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as HistoryItem[]) : [];
    } catch {
      return [];
    }
  });
  const [isBuildingZip, setIsBuildingZip] = useState(false);
  const [isBuildingWin11Zip, setIsBuildingWin11Zip] = useState(false);
  const [zipToast, setZipToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(historyEntries));
    } catch {
      // Ignore storage quota errors
    }
  }, [historyEntries]);

  const copy = UI_COPY[locale];

  const handleToggleSkill = (skillId: string) => {
    setSelectedSkillIds((prev) =>
      prev.includes(skillId) ? prev.filter((id) => id !== skillId) : [...prev, skillId]
    );
  };

  const handleApplySkillToTool = (skill: CreatorSkillSpec, targetTool: ToolId) => {
    setSelectedSkillIds((prev) => (prev.includes(skill.id) ? prev : [...prev, skill.id]));
    setActiveTool(targetTool);
    setActiveTab('tools');
  };

  const handleSaveToHistory = (item: HistoryItem) => {
    setHistoryEntries((prev) => [item, ...prev]);
  };

  const handleToggleFavorite = (id: string) => {
    setHistoryEntries((prev) =>
      prev.map((item) => (item.id === id ? { ...item, favorite: !item.favorite } : item))
    );
  };

  const handleDeleteEntry = (id: string) => {
    setHistoryEntries((prev) => prev.filter((item) => item.id !== id));
  };

  const handleClearAll = () => {
    setHistoryEntries([]);
  };

  const handleRestoreEntries = (imported: HistoryItem[], merge: boolean) => {
    if (!merge) {
      setHistoryEntries(imported);
      return;
    }
    setHistoryEntries((prev) => {
      const existingIds = new Set(prev.map((p) => p.id));
      const newOnes = imported.filter((item) => !existingIds.has(item.id));
      return [...newOnes, ...prev];
    });
  };

  const handleDownloadZip = async () => {
    setIsBuildingZip(true);
    setZipToast(null);
    try {
      const result = await downloadCodeOnTheGoZip();
      setZipToast(
        locale === 'te'
          ? `${result.filename} డౌన్‌లోడ్ అయింది (${result.fileCount} ఫైల్స్ — Code On The Goలో ఓపెన్ చేయండి)`
          : `Downloaded ${result.filename} (${result.fileCount} files ready for Code On The Go)`
      );
    } catch (err: unknown) {
      setZipToast(err instanceof Error ? err.message : 'ZIP generation failed');
    } finally {
      setIsBuildingZip(false);
    }
  };

  const handleDownloadWin11Zip = async () => {
    setIsBuildingWin11Zip(true);
    setZipToast(null);
    try {
      const result = await downloadWin11DesktopZip();
      setZipToast(
        locale === 'te'
          ? `${result.filename} డౌన్‌లోడ్ అయింది (${result.fileCount} ఫైల్స్ — Windows 11లో build-win11-x64-exe.bat రన్ చేయండి)`
          : `Downloaded ${result.filename} (${result.fileCount} files — run build-win11-x64-exe.bat on Windows 11)`
      );
    } catch (err: unknown) {
      setZipToast(err instanceof Error ? err.message : 'Win11 ZIP generation failed');
    } finally {
      setIsBuildingWin11Zip(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopNav
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        locale={locale}
        onDownloadZip={handleDownloadZip}
        isBuildingZip={isBuildingZip}
      />

      {/* Workspace Hero & Interface Language Switcher */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-[1360px] mx-auto px-6 py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 text-balance max-w-3xl">
              {copy.heroTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-600 max-w-2xl leading-relaxed">
              {copy.heroSubtitle}
            </p>
            <div className="mt-3 text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 tabular-nums">
              <span>6 Java Tools</span>
              <span aria-hidden="true">·</span>
              <span>{CREATOR_SKILLS.length} Skills</span>
              <span aria-hidden="true">·</span>
              <span>XML Layouts + Gradle</span>
              <span aria-hidden="true">·</span>
              <span>SharedPreferences + PdfDocument + Share</span>
              <span aria-hidden="true">·</span>
              <span>{historyEntries.length} Saved Runs</span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs font-medium text-slate-600">{copy.uiLanguageLabel}:</span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    locale === 'en'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  English
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('te')}
                  className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    locale === 'te'
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  తెలుగు
                </button>
              </div>
            </div>
          </div>
        </div>

        {zipToast && (
          <div className="max-w-[1360px] mx-auto px-6 pb-4">
            <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-900 flex items-center justify-between gap-4">
              <span>{zipToast}</span>
              <button
                type="button"
                onClick={() => setZipToast(null)}
                className="text-blue-800 hover:underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      <main className="flex-1 max-w-[1360px] w-full mx-auto px-6 py-8">
        {activeTab === 'tools' && (
          <ToolsWorkspace
            locale={locale}
            activeTool={activeTool}
            onSelectTool={setActiveTool}
            selectedSkillIds={selectedSkillIds}
            onToggleSkill={handleToggleSkill}
            onSaveToHistory={handleSaveToHistory}
            onOpenAndroidCode={() => setActiveTab('android')}
            onOpenHistoryTab={() => setActiveTab('history')}
          />
        )}

        {activeTab === 'skills' && (
          <SkillsDirectory
            locale={locale}
            selectedSkillIds={selectedSkillIds}
            onToggleSkill={handleToggleSkill}
            onApplySkillToTool={handleApplySkillToTool}
          />
        )}

        {activeTab === 'android' && (
          <AndroidProjectExplorer
            locale={locale}
            onDownloadZip={handleDownloadZip}
            isBuildingZip={isBuildingZip}
            onDownloadWin11Zip={handleDownloadWin11Zip}
            isBuildingWin11Zip={isBuildingWin11Zip}
          />
        )}

        {activeTab === 'history' && (
          <HistoryBackupView
            locale={locale}
            entries={historyEntries}
            onToggleFavorite={handleToggleFavorite}
            onDeleteEntry={handleDeleteEntry}
            onClearAll={handleClearAll}
            onRestoreEntries={handleRestoreEntries}
          />
        )}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="max-w-[1360px] mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <span>CreatorJava Studio — Telugu &amp; English Android Java Creator Suite</span>
          <button
            type="button"
            onClick={handleDownloadZip}
            className="text-blue-800 font-medium hover:underline cursor-pointer"
          >
            {copy.zipButtonFull}
          </button>
        </div>
      </footer>
    </div>
  );
}
