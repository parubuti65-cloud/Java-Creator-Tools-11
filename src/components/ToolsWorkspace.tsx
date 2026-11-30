import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Code2,
  Copy,
  Play,
  Printer,
  Share2,
} from 'lucide-react';
import {
  CREATOR_SKILLS,
  CREATOR_TOOLS,
  UI_COPY,
  type HistoryItem,
  type OutputLanguage,
  type ToolId,
  type UiLocale,
} from '../data/creatorArchitecture';

interface ToolsWorkspaceProps {
  locale: UiLocale;
  activeTool: ToolId;
  onSelectTool: (id: ToolId) => void;
  selectedSkillIds: string[];
  onToggleSkill: (skillId: string) => void;
  onSaveToHistory: (item: HistoryItem) => void;
  onOpenAndroidCode: () => void;
  onOpenHistoryTab: () => void;
}

const DEFAULT_INPUTS: Record<ToolId, Record<string, string>> = {
  script_writer: {
    topic: 'Code On The Go లో Android Java App Build చేయడం ఎలా?',
    niche: 'Telugu Tech & Android Developers',
    duration: '8 minutes',
    tone: 'Practical, Clear & Energetic',
    notes: 'Explain Gradle setup, SharedPreferences, and PdfDocument export simply.',
  },
  seo_title: {
    topic: 'Android Java Creator Tools in Telugu + English',
    keyword: 'code on the go android java project',
    niche: 'Tech Tutorials Telugu',
    notes: 'Target mobile developers building APK directly on phone.',
  },
  shorts_planner: {
    topic: '3 Mistakes Killing Your YouTube Retention in 2026',
    duration: '45 seconds',
    format: 'Fast Breakdown + Screen Demo',
    notes: 'End with a loop connecting back to the 0-second hook.',
  },
  channel_audit: {
    niche: 'Telugu Tech Reviews & Coding',
    subscribers: '14500',
    avgViews: '2900',
    ctr: '4.3',
    retention: '36.5',
    uploadsPerMonth: '8',
    notes: 'Impressions are steady, but viewers drop after the 45-second intro.',
  },
  comment_assistant: {
    topic: 'Code On The Go Complete Java Project Tutorial',
    comment: 'Bro ee project zip file phone lo ela build cheyali? Gradle error vasthunda?',
    tone: 'Helpful Telugu + English Mentor',
  },
  history_backup: {},
};

export function ToolsWorkspace({
  locale,
  activeTool,
  onSelectTool,
  selectedSkillIds,
  onToggleSkill,
  onSaveToHistory,
  onOpenAndroidCode,
  onOpenHistoryTab,
}: ToolsWorkspaceProps) {
  const copy = UI_COPY[locale];
  const [outputLanguage, setOutputLanguage] = useState<OutputLanguage>('bilingual');
  const [inputsByTool, setInputsByTool] = useState<Record<ToolId, Record<string, string>>>(
    DEFAULT_INPUTS
  );
  const [outputText, setOutputText] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const currentToolSpec = useMemo(
    () => CREATOR_TOOLS.find((t) => t.id === activeTool) || CREATOR_TOOLS[0],
    [activeTool]
  );

  const currentInputs = inputsByTool[activeTool] || {};

  useEffect(() => {
    setErrorMsg(null);
    setSavedNotice(false);
  }, [activeTool]);

  const updateInput = (field: string, value: string) => {
    setInputsByTool((prev) => ({
      ...prev,
      [activeTool]: {
        ...(prev[activeTool] || {}),
        [field]: value,
      },
    }));
  };

  const activeSkills = useMemo(
    () => CREATOR_SKILLS.filter((s) => selectedSkillIds.includes(s.id)),
    [selectedSkillIds]
  );

  const auditDiagnostics = useMemo(() => {
    if (activeTool !== 'channel_audit') return null;
    const subs = Number(currentInputs.subscribers || 0);
    const views = Number(currentInputs.avgViews || 0);
    const ctr = Number(currentInputs.ctr || 0);
    const retention = Number(currentInputs.retention || 0);
    const ratio = subs > 0 ? ((views / subs) * 100).toFixed(1) : '0.0';
    const ctrHealth = ctr >= 6 ? 'Strong' : ctr >= 4 ? 'Moderate' : 'Low CTR';
    const retHealth = retention >= 45 ? 'Strong' : retention >= 35 ? 'Moderate' : 'Low Retention';
    return { ratio, ctrHealth, retHealth, ctr, retention };
  }, [activeTool, currentInputs]);

  const handleRunTool = async () => {
    if (activeTool === 'history_backup') {
      onOpenHistoryTab();
      return;
    }

    setIsLoading(true);
    setErrorMsg(null);
    setSavedNotice(false);

    try {
      const res = await fetch('/api/tools/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: activeTool,
          language: outputLanguage,
          skills: activeSkills.map((s) => ({
            id: s.id,
            nameEn: s.nameEn,
            directive: s.directive,
          })),
          inputs: currentInputs,
        }),
      });

      const data = (await res.json()) as { output?: string; error?: string };
      if (!res.ok || !data.output) {
        throw new Error(data.error || 'Failed to run creator tool.');
      }

      setOutputText(data.output);
      const topicLabel =
        currentInputs.topic || currentInputs.niche || currentInputs.comment || currentToolSpec.nameEn;

      onSaveToHistory({
        id: `entry_${Date.now()}`,
        toolId: activeTool,
        toolTitle: currentToolSpec.nameEn,
        language: outputLanguage,
        topic: topicLabel,
        skillIds: selectedSkillIds,
        output: data.output,
        createdAt: new Date().toISOString(),
      });
      setSavedNotice(true);
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unexpected server error.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShareOrCopy = async () => {
    if (!outputText) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentToolSpec.nameEn,
          text: outputText,
        });
        return;
      } catch {
        // User cancelled or share unsupported in iframe; fall back to clipboard
      }
    }
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleCopyOnly = async () => {
    if (!outputText) return;
    await navigator.clipboard.writeText(outputText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleExportPdf = () => {
    if (!outputText) return;
    window.print();
  };

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Sidebar: 6 Tools Selector */}
      <aside className="lg:col-span-3 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-200">
          <h2 className="font-display text-sm font-bold text-slate-900">
            {locale === 'te' ? '6 జావా క్రియేటర్ టూల్స్' : '6 Java Creator Tools'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {locale === 'te' ? 'Python నుండి Javaకు మార్చినవి' : 'Python tools converted to Java'}
          </p>
        </div>

        <div className="divide-y divide-slate-100">
          {CREATOR_TOOLS.map((tool) => {
            const isSelected = tool.id === activeTool;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={() => {
                  if (tool.id === 'history_backup') {
                    onOpenHistoryTab();
                  } else {
                    onSelectTool(tool.id);
                  }
                }}
                className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                  isSelected ? 'bg-blue-50/70' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-semibold ${
                      isSelected ? 'text-blue-900' : 'text-slate-900'
                    }`}
                  >
                    {tool.index}. {locale === 'te' ? tool.nameTe : tool.nameEn}
                  </span>
                </div>
                <p className="mt-1 font-mono text-[11px] text-slate-500 truncate">
                  {tool.javaClass}
                </p>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main Workspace: Inputs + Output */}
      <div className="lg:col-span-9 space-y-6">
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-5 border-b border-slate-100">
            <div>
              <div className="text-xs text-slate-500 flex items-center gap-2 flex-wrap">
                <span className="font-mono text-slate-700">{currentToolSpec.pythonSource}</span>
                <span aria-hidden="true">-&gt;</span>
                <span className="font-mono text-blue-800">{currentToolSpec.javaClass}</span>
              </div>
              <h2 className="mt-1.5 font-display text-xl font-bold text-slate-900">
                {locale === 'te' ? currentToolSpec.nameTe : currentToolSpec.nameEn}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {locale === 'te' ? currentToolSpec.descriptionTe : currentToolSpec.descriptionEn}
              </p>
            </div>

            <button
              type="button"
              onClick={onOpenAndroidCode}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-lg hover:bg-slate-100 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Code2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{locale === 'te' ? 'Java కోడ్ చూడండి' : 'Inspect Java Code'}</span>
            </button>
          </div>

          {/* Language & Skills Bar */}
          <div className="py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                {copy.activeLanguageLabel}:
              </span>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    { id: 'bilingual', label: 'Telugu + English' },
                    { id: 'te', label: 'తెలుగు' },
                    { id: 'en', label: 'English' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOutputLanguage(opt.id)}
                    className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      outputLanguage === opt.id
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-slate-600 tabular-nums">
              {copy.skillsApplied}: <span className="font-semibold text-slate-900">{activeSkills.length}</span> / 11
            </div>
          </div>

          {/* Dynamic Inputs */}
          <div className="pt-5 grid grid-cols-1 md:grid-cols-2 gap-4">
            {activeTool === 'script_writer' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'వీడియో టాపిక్' : 'Video Topic'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.topic || ''}
                    onChange={(e) => updateInput('topic', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ఆడియెన్స్ / నిచ్' : 'Audience / Niche'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.niche || ''}
                    onChange={(e) => updateInput('niche', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'వీడియో నిడివి & టోన్' : 'Target Duration'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.duration || ''}
                    onChange={(e) => updateInput('duration', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ముఖ్య అంశాలు' : 'Key Points & Structure Notes'}
                  </label>
                  <textarea
                    rows={2}
                    value={currentInputs.notes || ''}
                    onChange={(e) => updateInput('notes', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}

            {activeTool === 'seo_title' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'వీడియో విషయం' : 'Video Topic'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.topic || ''}
                    onChange={(e) => updateInput('topic', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ప్రధాన కీవర్డ్' : 'Primary Keyword'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.keyword || ''}
                    onChange={(e) => updateInput('keyword', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ఛానల్ కేటగిరీ' : 'Channel Niche'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.niche || ''}
                    onChange={(e) => updateInput('niche', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'అదనపు వివరాలు' : 'Competitor Angle / Notes'}
                  </label>
                  <textarea
                    rows={2}
                    value={currentInputs.notes || ''}
                    onChange={(e) => updateInput('notes', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}

            {activeTool === 'shorts_planner' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'షార్ట్ ఐడియా' : 'Shorts Concept / Idea'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.topic || ''}
                    onChange={(e) => updateInput('topic', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'నిడివి' : 'Target Duration'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.duration || ''}
                    onChange={(e) => updateInput('duration', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ఫార్మాట్ స్టైల్' : 'Format Style'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.format || ''}
                    onChange={(e) => updateInput('format', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'హుక్ & లూప్ గమనికలు' : 'Hook & Visual Notes'}
                  </label>
                  <textarea
                    rows={2}
                    value={currentInputs.notes || ''}
                    onChange={(e) => updateInput('notes', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}

            {activeTool === 'channel_audit' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ఛానల్ పేరు / నిచ్' : 'Channel Name / Niche'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.niche || ''}
                    onChange={(e) => updateInput('niche', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Subscribers
                  </label>
                  <input
                    type="number"
                    value={currentInputs.subscribers || ''}
                    onChange={(e) => updateInput('subscribers', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Avg Views / Video
                  </label>
                  <input
                    type="number"
                    value={currentInputs.avgViews || ''}
                    onChange={(e) => updateInput('avgViews', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Average CTR (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentInputs.ctr || ''}
                    onChange={(e) => updateInput('ctr', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Average Retention (%)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={currentInputs.retention || ''}
                    onChange={(e) => updateInput('retention', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Uploads per Month
                  </label>
                  <input
                    type="number"
                    value={currentInputs.uploadsPerMonth || ''}
                    onChange={(e) => updateInput('uploadsPerMonth', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm font-mono tabular-nums border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                {auditDiagnostics && (
                  <div className="flex items-center justify-between gap-4 px-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs">
                    <div>
                      <span className="text-slate-500 block">View/Sub Ratio</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {auditDiagnostics.ratio}%
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">CTR Status</span>
                      <span className="font-semibold text-slate-900">
                        {auditDiagnostics.ctrHealth}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Retention</span>
                      <span className="font-semibold text-slate-900">
                        {auditDiagnostics.retHealth}
                      </span>
                    </div>
                  </div>
                )}
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'ప్రస్తుత ఛానల్ సమస్య' : 'Current Challenge'}
                  </label>
                  <textarea
                    rows={2}
                    value={currentInputs.notes || ''}
                    onChange={(e) => updateInput('notes', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}

            {activeTool === 'comment_assistant' && (
              <>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'వ్యూయర్ కామెంట్' : 'Viewer Comment'}
                  </label>
                  <textarea
                    rows={2}
                    value={currentInputs.comment || ''}
                    onChange={(e) => updateInput('comment', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'వీడియో టైటిల్ / సందర్భం' : 'Video Context'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.topic || ''}
                    onChange={(e) => updateInput('topic', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                    {locale === 'te' ? 'రిప్లై టోన్' : 'Creator Persona / Tone'}
                  </label>
                  <input
                    type="text"
                    value={currentInputs.tone || ''}
                    onChange={(e) => updateInput('tone', e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-700"
                  />
                </div>
              </>
            )}
          </div>

          {/* Inline 11 Skills Toggle Strip */}
          <div className="mt-5 pt-4 border-t border-slate-100">
            <p className="text-xs font-semibold text-slate-700 mb-2">
              {locale === 'te'
                ? '11 స్కిల్స్ నుండి యాక్టివ్ స్కిల్స్ ఎంచుకోండి:'
                : 'Select from 11 Creator Skills to apply:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CREATOR_SKILLS.map((skill) => {
                const active = selectedSkillIds.includes(skill.id);
                return (
                  <button
                    key={skill.id}
                    type="button"
                    onClick={() => onToggleSkill(skill.id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-blue-800 text-white border-blue-800'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    {skill.index}. {locale === 'te' ? skill.nameTe : skill.nameEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5 flex items-center justify-between gap-4">
            <span className="text-xs text-slate-500">
              {savedNotice ? copy.saveHistory : ''}
            </span>
            <button
              type="button"
              onClick={handleRunTool}
              disabled={isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Play className="w-4 h-4" aria-hidden="true" />
              <span>{isLoading ? copy.running : copy.runTool}</span>
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-slate-900">
              {locale === 'te' ? 'టూల్ అవుట్‌పుట్ (తెలుగు + English)' : 'Tool Output (Telugu + English)'}
            </h3>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyOnly}
                disabled={!outputText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span>{copy.copied}</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copy</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleShareOrCopy}
                disabled={!outputText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.shareOutput}</span>
              </button>

              <button
                type="button"
                onClick={handleExportPdf}
                disabled={!outputText}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 disabled:opacity-40 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{copy.exportPdf}</span>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg text-sm text-red-800">
              {errorMsg}
            </div>
          )}

          {isLoading ? (
            <div className="mt-5 space-y-3 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-1/3" />
              <div className="h-4 bg-slate-200 rounded w-full" />
              <div className="h-4 bg-slate-200 rounded w-5/6" />
              <div className="h-4 bg-slate-200 rounded w-4/5" />
            </div>
          ) : outputText ? (
            <div id="printable-export" className="mt-4">
              <div className="hidden print:block mb-4">
                <h1 className="text-xl font-bold text-slate-900">
                  {currentToolSpec.nameEn} — {currentToolSpec.nameTe}
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                  CreatorJava Studio · {new Date().toLocaleString()}
                </p>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm text-slate-800 leading-relaxed">
                {outputText}
              </pre>
            </div>
          ) : (
            <div className="py-10 text-center">
              <p className="text-sm font-semibold text-slate-900">{copy.emptyOutputTitle}</p>
              <p className="text-xs text-slate-500 mt-1 max-w-md mx-auto">
                {copy.emptyOutputBody}
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
