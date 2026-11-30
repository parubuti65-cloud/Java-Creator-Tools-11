import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderTree } from 'lucide-react';
import { getAllAndroidProjectFiles } from '../android/zipBuilder';
import { getWin11DesktopFiles } from '../desktop/win11Files';
import { CREATOR_TOOLS, UI_COPY, type UiLocale } from '../data/creatorArchitecture';

interface AndroidProjectExplorerProps {
  locale: UiLocale;
  onDownloadZip: () => void;
  isBuildingZip: boolean;
  onDownloadWin11Zip: () => void;
  isBuildingWin11Zip: boolean;
}

type TargetPlatform = 'android' | 'win11';

export function AndroidProjectExplorer({
  locale,
  onDownloadZip,
  isBuildingZip,
  onDownloadWin11Zip,
  isBuildingWin11Zip,
}: AndroidProjectExplorerProps) {
  const androidFiles = useMemo(() => getAllAndroidProjectFiles(), []);
  const win11Files = useMemo(() => getWin11DesktopFiles(), []);

  const [platform, setPlatform] = useState<TargetPlatform>('win11');
  const [selectedAndroidPath, setSelectedAndroidPath] = useState<string>(
    'app/src/main/java/com/creatorstudio/telugu/skills/SkillRegistry.java'
  );
  const [selectedWin11Path, setSelectedWin11Path] = useState<string>(
    'build-win11-x64-exe.bat'
  );
  const [filterType, setFilterType] = useState<'all' | 'java' | 'config'>('all');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const copy = UI_COPY[locale];

  const activeCollection = platform === 'android' ? androidFiles : win11Files;
  const selectedPath = platform === 'android' ? selectedAndroidPath : selectedWin11Path;

  const visibleFiles = useMemo(() => {
    if (filterType === 'all') return activeCollection;
    if (filterType === 'java') return activeCollection.filter((f) => f.language === 'java');
    return activeCollection.filter((f) => f.language !== 'java');
  }, [activeCollection, filterType]);

  const activeFile = useMemo(
    () => activeCollection.find((f) => f.path === selectedPath) || activeCollection[0],
    [activeCollection, selectedPath]
  );

  const javaCount = activeCollection.filter((f) => f.language === 'java').length;
  const otherCount = activeCollection.length - javaCount;

  const handleSelectFile = (path: string) => {
    if (platform === 'android') {
      setSelectedAndroidPath(path);
    } else {
      setSelectedWin11Path(path);
    }
  };

  const handleCopyFile = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopiedPath(activeFile.path);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  return (
    <section className="space-y-8">
      {/* Platform Segmented Switcher & Download Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-200">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => {
                setPlatform('android');
                setFilterType('all');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                platform === 'android'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Android (Code On The Go)
            </button>
            <button
              type="button"
              onClick={() => {
                setPlatform('win11');
                setFilterType('all');
              }}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                platform === 'win11'
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Windows 11 64-bit (.exe Builder)
            </button>
          </div>

          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900">
              {platform === 'android'
                ? locale === 'te'
                  ? 'Code On The Go — పూర్తి Android Java ప్రాజెక్ట్ (ZIP)'
                  : 'Code On The Go — Complete Android Java Project (ZIP)'
                : locale === 'te'
                  ? 'Windows 11 64-bit Desktop Java (.exe బిల్డర్ ZIP)'
                  : 'Windows 11 64-bit Desktop Java (.exe Builder ZIP)'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
              {platform === 'android'
                ? locale === 'te'
                  ? 'Java 17, XML Layouts, Gradle, SharedPreferences, PdfDocument మరియు Share Support తో రెడీగా ఉన్న Android ప్రాజెక్ట్.'
                  : 'Ready-to-build Android Gradle project using Java 17, Material 3 XML Layouts, SharedPreferences local history, JSON backup/restore, PdfDocument export, and FileProvider Share.'
                : locale === 'te'
                  ? 'తెలుగు (Nirmala UI) + ఇంగ్లీష్ Swing Desktop యాప్, Zero-Dependency JSON హిస్టరీ/బ్యాకప్, Microsoft Print to PDF మరియు 1-Click jpackage .exe బిల్డర్.'
                  : 'Zero-dependency Java 17 Swing Desktop edition with Telugu Nirmala UI rendering, UTF-8 JSON history & backup, Microsoft Print to PDF, and 1-click jpackage Windows 11 64-bit .exe builder.'}
            </p>
            <p className="mt-2 text-xs text-slate-500 tabular-nums">
              {activeCollection.length} total files · {javaCount} Java classes · {otherCount}{' '}
              {platform === 'android' ? 'XML & Gradle files' : 'BAT, Gradle & guide files'}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          {platform === 'android' ? (
            <button
              type="button"
              onClick={onDownloadZip}
              disabled={isBuildingZip}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>{isBuildingZip ? copy.buildingZip : copy.zipButtonFull}</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onDownloadWin11Zip}
              disabled={isBuildingWin11Zip}
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>
                {isBuildingWin11Zip
                  ? copy.buildingZip
                  : locale === 'te'
                    ? 'Win 11 64-bit (.exe బిల్డర్) ZIP డౌన్‌లోడ్'
                    : 'Download Win 11 x64 (.exe Builder) ZIP'}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* Python -> Java Mapping Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-display text-sm font-bold text-slate-900">
            {locale === 'te'
              ? '6 Python Tools -> Java ప్రత్యామ్నాయాల మ్యాపింగ్'
              : '6 Python Tools to Java Alternatives Mapping'}
          </h3>
          <span className="text-xs text-slate-500 tabular-nums">6 / 6 Tools + 11 Skills</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
                <th className="py-2.5 px-4 font-semibold">#</th>
                <th className="py-2.5 px-4 font-semibold">Tool (Telugu + English)</th>
                <th className="py-2.5 px-4 font-semibold">Python Source</th>
                <th className="py-2.5 px-4 font-semibold">Java Class Replacement</th>
                <th className="py-2.5 px-4 font-semibold">
                  {platform === 'android' ? 'Android Capabilities' : 'Windows 11 x64 Capabilities'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CREATOR_TOOLS.map((tool) => (
                <tr key={tool.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500 tabular-nums">
                    {tool.index}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900">
                    {locale === 'te' ? tool.nameTe : tool.nameEn}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-500">
                    {tool.pythonSource}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-blue-800">
                    {platform === 'win11' && tool.id === 'history_backup'
                      ? 'desktop/DesktopHistoryManager.java'
                      : tool.javaClass}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">
                    {platform === 'android'
                      ? tool.androidFeatures.join(' · ')
                      : 'Java 17 Swing · Nirmala UI Telugu · Print to PDF · UTF-8 JSON'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* File Explorer & Source Viewer */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl flex flex-col overflow-hidden">
          <div className="p-3.5 border-b border-slate-200 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <FolderTree className="w-4 h-4 text-slate-500" aria-hidden="true" />
              <span>{platform === 'android' ? 'CreatorStudioJava/' : 'CreatorStudioWin11/'}</span>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              {(['all', 'java', 'config'] as const).map((kind) => (
                <button
                  key={kind}
                  type="button"
                  onClick={() => setFilterType(kind)}
                  className={`px-2 py-1 text-[11px] font-medium rounded transition-colors uppercase cursor-pointer ${
                    filterType === kind
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {kind === 'config' ? (platform === 'android' ? 'XML/Gradle' : 'BAT/Gradle') : kind}
                </button>
              ))}
            </div>
          </div>

          <div className="max-h-[480px] overflow-y-auto divide-y divide-slate-100">
            {visibleFiles.map((file) => {
              const isActive = activeFile?.path === file.path;
              return (
                <button
                  key={file.path}
                  type="button"
                  onClick={() => handleSelectFile(file.path)}
                  className={`w-full text-left px-3.5 py-2.5 flex items-center gap-2.5 text-xs transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-blue-50 text-blue-900 font-semibold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <FileCode2 className="w-3.5 h-3.5 shrink-0 text-slate-400" aria-hidden="true" />
                  <span className="font-mono truncate">{file.path}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-8 bg-slate-950 text-slate-100 rounded-xl border border-slate-800 flex flex-col overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3">
            <span className="font-mono text-xs text-slate-300 truncate">
              {activeFile?.path}
            </span>
            <button
              type="button"
              onClick={handleCopyFile}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 rounded-md whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedPath === activeFile?.path ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Copy File</span>
                </>
              )}
            </button>
          </div>
          <pre className="p-4 text-xs leading-relaxed font-mono overflow-auto max-h-[480px] text-slate-200">
            <code>{activeFile?.content}</code>
          </pre>
        </div>
      </div>

      {/* Platform Build Steps */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="font-display text-base font-bold text-slate-900">
          {platform === 'android'
            ? locale === 'te'
              ? 'Code On The Go లో Build చేసే విధానం'
              : 'How to Build in Code On The Go'
            : locale === 'te'
              ? 'Windows 11 64-bit లో .EXE తయారు చేసే విధానం'
              : 'How to Build Native Windows 11 64-bit .EXE'}
        </h3>

        {platform === 'android' ? (
          <ol className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm text-slate-700">
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                01. {locale === 'te' ? 'ZIP ఎక్స్‌ట్రాక్ట్ చేయండి' : 'Download & Extract ZIP'}
              </span>
              {locale === 'te'
                ? 'Download ZIP బటన్ నొక్కి, పాత build/ ఫోల్డర్ లేని కొత్త ఖాళీ ఫోల్డర్‌లో అన్‌జిప్ చేయండి.'
                : 'Click Download ZIP and extract CreatorStudioJava into a new empty folder (without old build/.gradle cache).'}
            </li>
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                02. {locale === 'te' ? 'ప్రాజెక్ట్ ఓపెన్ చేయండి' : 'Open Existing Project'}
              </span>
              {locale === 'te'
                ? 'Code On The Go యాప్‌లో Open Existing Project ఎంచుకొని CreatorStudioJava ఫోల్డర్ సెలెక్ట్ చేయండి.'
                : 'In Code On The Go, tap Open Existing Project and select the extracted CreatorStudioJava directory.'}
            </li>
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                03. {locale === 'te' ? 'Gradle Sync & APK Build' : 'Gradle Sync & Build APK'}
              </span>
              {locale === 'te'
                ? 'Gradle 9.6.1 / AGP 9.3.1 sync పూర్తయిన తర్వాత Run నొక్కితే APK బిల్డ్ అయి మీ ఫోన్‌లో ఇన్‌స్టాల్ అవుతుంది.'
                : 'Wait for Gradle 9.6.1 / AGP 9.3.1 sync (compileSdk 35, Java 17) and press Run to build and install the APK.'}
            </li>
          </ol>
        ) : (
          <ol className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-5 text-sm text-slate-700">
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                01. {locale === 'te' ? 'JDK 17/21 (x64) & ZIP' : 'Install JDK 17+ x64 & Extract ZIP'}
              </span>
              {locale === 'te'
                ? 'Windows 11 64-bit PC లో Adoptium JDK 17/21 ఉంచి CreatorStudioDesktop-Win11-x64.zip ను అన్‌జిప్ చేయండి.'
                : 'Extract CreatorStudioDesktop-Win11-x64.zip on Windows 11 64-bit with Eclipse Temurin JDK 17 or 21 installed.'}
            </li>
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                02. {locale === 'te' ? '1-Click .EXE బిల్డ్ చేయండి' : 'Double-Click build-win11-x64-exe.bat'}
              </span>
              {locale === 'te'
                ? 'build-win11-x64-exe.bat పై డబుల్-క్లిక్ చేస్తే javac + jpackage ద్వారా dist-win11-x64\\CreatorJavaStudio\\CreatorJavaStudio.exe తయారవుతుంది.'
                : 'Double-click build-win11-x64-exe.bat to compile Java 17 sources and package dist-win11-x64\\CreatorJavaStudio\\CreatorJavaStudio.exe.'}
            </li>
            <li>
              <span className="font-semibold text-slate-900 block mb-1">
                03. {locale === 'te' ? 'ఇన్‌స్టంట్ రన్ లేదా PDF ప్రింట్' : 'Run EXE or Setup Installer'}
              </span>
              {locale === 'te'
                ? 'CreatorJavaStudio.exe లేదా run-win11.bat ఓపెన్ చేయండి; Microsoft Print to PDF ద్వారా PDF సేవ్ చేసుకోవచ్చు.'
                : 'Launch CreatorJavaStudio.exe directly (zero external JARs needed) or run build-win11-installer-exe.bat with WiX for a Setup.exe.'}
            </li>
          </ol>
        )}
      </div>
    </section>
  );
}
