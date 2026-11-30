import { useMemo, useState } from 'react';
import { Check, Copy, Download, FileCode2, FolderTree } from 'lucide-react';
import { getAllAndroidProjectFiles } from '../android/zipBuilder';
import { CREATOR_TOOLS, UI_COPY, type UiLocale } from '../data/creatorArchitecture';

interface AndroidProjectExplorerProps {
  locale: UiLocale;
  onDownloadZip: () => void;
  isBuildingZip: boolean;
}

export function AndroidProjectExplorer({
  locale,
  onDownloadZip,
  isBuildingZip,
}: AndroidProjectExplorerProps) {
  const files = useMemo(() => getAllAndroidProjectFiles(), []);
  const [selectedPath, setSelectedPath] = useState<string>(
    'app/src/main/java/com/creatorstudio/telugu/skills/SkillRegistry.java'
  );
  const [filterType, setFilterType] = useState<'all' | 'java' | 'xml' | 'gradle'>('all');
  const [copiedPath, setCopiedPath] = useState<string | null>(null);

  const copy = UI_COPY[locale];

  const visibleFiles = useMemo(() => {
    if (filterType === 'all') return files;
    if (filterType === 'gradle') {
      return files.filter((f) => f.language === 'gradle' || f.language === 'properties' || f.language === 'pro');
    }
    return files.filter((f) => f.language === filterType);
  }, [files, filterType]);

  const activeFile = useMemo(
    () => files.find((f) => f.path === selectedPath) || files[0],
    [files, selectedPath]
  );

  const javaCount = files.filter((f) => f.language === 'java').length;
  const xmlCount = files.filter((f) => f.language === 'xml').length;
  const gradleCount = files.filter(
    (f) => f.language === 'gradle' || f.language === 'properties'
  ).length;

  const handleCopyFile = async () => {
    if (!activeFile) return;
    await navigator.clipboard.writeText(activeFile.content);
    setCopiedPath(activeFile.path);
    setTimeout(() => setCopiedPath(null), 1800);
  };

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {locale === 'te'
              ? 'Code On The Go — పూర్తి Android Java ప్రాజెక్ట్ (ZIP)'
              : 'Code On The Go — Complete Android Java Project (ZIP)'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {locale === 'te'
              ? 'Java 17, XML Layouts, Gradle, SharedPreferences, PdfDocument మరియు Share Support తో రెడీగా ఉన్న ప్రాజెక్ట్.'
              : 'Ready-to-build Android Gradle project using Java 17, Material 3 XML Layouts, SharedPreferences local history, JSON backup/restore, PdfDocument export, and FileProvider Share.'}
          </p>
          <p className="mt-2 text-xs text-slate-500 tabular-nums">
            {files.length} total files · {javaCount} Java classes · {xmlCount} XML files · {gradleCount} Gradle &amp; config files
          </p>
        </div>

        <button
          type="button"
          onClick={onDownloadZip}
          disabled={isBuildingZip}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>{isBuildingZip ? copy.buildingZip : copy.zipButtonFull}</span>
        </button>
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
                <th className="py-2.5 px-4 font-semibold">Android Capabilities</th>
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
                    {tool.javaClass}
                  </td>
                  <td className="py-2.5 px-4 text-xs text-slate-600">
                    {tool.androidFeatures.join(' · ')}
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
              <span>CreatorStudioJava/</span>
            </div>
            <div className="flex items-center gap-1 p-0.5 bg-slate-100 rounded-md">
              {(['all', 'java', 'xml', 'gradle'] as const).map((kind) => (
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
                  {kind}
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
                  onClick={() => setSelectedPath(file.path)}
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

      {/* Code On The Go Build Steps */}
      <div className="bg-white border border-slate-200 rounded-xl p-6">
        <h3 className="font-display text-base font-bold text-slate-900">
          {locale === 'te'
            ? 'Code On The Go లో Build చేసే విధానం'
            : 'How to Build in Code On The Go'}
        </h3>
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
      </div>
    </section>
  );
}
