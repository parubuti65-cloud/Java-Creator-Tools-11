export type UiLocale = 'en' | 'te';
export type OutputLanguage = 'bilingual' | 'te' | 'en';
export type ToolId =
  | 'script_writer'
  | 'seo_title'
  | 'shorts_planner'
  | 'channel_audit'
  | 'comment_assistant'
  | 'history_backup';

export interface CreatorToolSpec {
  id: ToolId;
  index: string;
  nameEn: string;
  nameTe: string;
  pythonSource: string;
  javaClass: string;
  xmlLayout: string;
  androidFeatures: string[];
  descriptionEn: string;
  descriptionTe: string;
}

export interface CreatorSkillSpec {
  id: string;
  index: string;
  category: 'Scripting' | 'Discovery' | 'Shorts' | 'Growth' | 'Community';
  nameEn: string;
  nameTe: string;
  pythonModule: string;
  javaMethod: string;
  descriptionEn: string;
  descriptionTe: string;
  directive: string;
  defaultTools: ToolId[];
}

export interface HistoryItem {
  id: string;
  toolId: ToolId;
  toolTitle: string;
  language: OutputLanguage;
  topic: string;
  skillIds: string[];
  output: string;
  createdAt: string;
  favorite?: boolean;
}

export const CREATOR_TOOLS: CreatorToolSpec[] = [
  {
    id: 'script_writer',
    index: '01',
    nameEn: 'AI Script Writer',
    nameTe: 'AI స్క్రిప్ట్ రైటర్',
    pythonSource: 'tools/script_writer.py',
    javaClass: 'tools/ScriptWriterTool.java',
    xmlLayout: 'res/layout/activity_tool_workspace.xml',
    androidFeatures: ['Telugu + English', 'PdfDocument Export', 'Intent Share', 'SharedPreferences'],
    descriptionEn: 'Generates structured 0-15s hooks, pattern interrupts, teaching beats, and CTAs in Telugu, English, or Tenglish.',
    descriptionTe: 'తెలుగు, ఇంగ్లీష్ లేదా తెంగ్లీష్‌లో 0-15s హుక్, స్టోరీ బీట్స్ మరియు CTAతో పూర్తి వీడియో స్క్రిప్ట్ తయారు చేస్తుంది.',
  },
  {
    id: 'seo_title',
    index: '02',
    nameEn: 'SEO & Title Generator',
    nameTe: 'SEO & టైటిల్ జనరేటర్',
    pythonSource: 'tools/seo_title_generator.py',
    javaClass: 'tools/SeoTitleGeneratorTool.java',
    xmlLayout: 'res/layout/activity_tool_workspace.xml',
    androidFeatures: ['CTR Angles', 'Telugu + English Tags', 'PDF Brief', 'Share Intent'],
    descriptionEn: 'Creates 5 high-CTR title angles, thumbnail copy, bilingual keyword clusters, and ready-to-paste descriptions.',
    descriptionTe: 'అధిక CTR టైటిల్స్, థంబ్‌నెయిల్ టెక్స్ట్, తెలుగు+ఇంగ్లీష్ కీవర్డ్స్ మరియు డిస్క్రిప్షన్‌ను అందిస్తుంది.',
  },
  {
    id: 'shorts_planner',
    index: '03',
    nameEn: 'Shorts Planner',
    nameTe: 'షార్ట్స్ ప్లానర్',
    pythonSource: 'tools/shorts_planner.py',
    javaClass: 'tools/ShortsPlannerTool.java',
    xmlLayout: 'res/layout/activity_tool_workspace.xml',
    androidFeatures: ['60s Beat Sheet', 'Loop Ending', 'On-Screen Captions', 'PDF & Share'],
    descriptionEn: 'Maps second-by-second 9:16 vertical storyboards with visual cues, spoken lines, and seamless loop endings.',
    descriptionTe: '9:16 షార్ట్స్ కోసం సెకండ్-బై-సెకండ్ స్టోరీబోర్డ్, విజువల్ క్యూస్ మరియు లూప్ ఎండింగ్ ప్లాన్ చేస్తుంది.',
  },
  {
    id: 'channel_audit',
    index: '04',
    nameEn: 'Channel Audit',
    nameTe: 'ఛానల్ ఆడిట్',
    pythonSource: 'tools/channel_audit.py',
    javaClass: 'tools/ChannelAuditTool.java',
    xmlLayout: 'res/layout/activity_tool_workspace.xml',
    androidFeatures: ['CTR & Retention Math', '14-Day Plan', 'PDF Report', 'History Log'],
    descriptionEn: 'Evaluates CTR, average view duration, view-to-subscriber velocity, and upload cadence with a 14-day recovery plan.',
    descriptionTe: 'CTR, రిటెన్షన్, వ్యూస్ నిష్పత్తిని లెక్కించి 14 రోజుల గ్రోత్ యాక్షన్ ప్లాన్‌ను PDF రిపోర్ట్‌గా ఇస్తుంది.',
  },
  {
    id: 'comment_assistant',
    index: '05',
    nameEn: 'Comment Assistant',
    nameTe: 'కామెంట్ అసిస్టెంట్',
    pythonSource: 'tools/comment_assistant.py',
    javaClass: 'tools/CommentAssistantTool.java',
    xmlLayout: 'res/layout/activity_tool_workspace.xml',
    androidFeatures: ['Sentiment Check', '3 Reply Tones', 'Pinned CTA', 'Quick Share'],
    descriptionEn: 'Classifies viewer intent and crafts warm Telugu, English, and Tenglish replies plus pinned comments and follow-up ideas.',
    descriptionTe: 'వ్యూయర్ కామెంట్ భావాన్ని గుర్తించి 3 రకాల తెలుగు+ఇంగ్లీష్ రిప్లైలు, పిన్డ్ కామెంట్ సూచిస్తుంది.',
  },
  {
    id: 'history_backup',
    index: '06',
    nameEn: 'Local History & Backup',
    nameTe: 'లోకల్ హిస్టరీ & బ్యాకప్',
    pythonSource: 'tools/history_backup.py',
    javaClass: 'tools/HistoryBackupTool.java',
    xmlLayout: 'res/layout/activity_history_backup.xml',
    androidFeatures: ['SharedPreferences', 'JSON Backup', 'Restore Validator', 'PDF Archive'],
    descriptionEn: 'Stores every run locally in SharedPreferences / LocalStorage and exports/restores full portable JSON bundles.',
    descriptionTe: 'అన్ని ఫలితాలను SharedPreferencesలో సేవ్ చేసి, JSON బ్యాకప్ మరియు రీస్టోర్ సదుపాయాన్ని ఇస్తుంది.',
  },
];

export const CREATOR_SKILLS: CreatorSkillSpec[] = [
  {
    id: 'skill_01_hook_architecture',
    index: '01',
    category: 'Scripting',
    nameEn: '3-Second Hook Architecture',
    nameTe: '3-సెకన్ల హుక్ నిర్మాణం',
    pythonModule: 'skills/hook_architecture.py',
    javaMethod: 'SkillRegistry.buildHookSkill()',
    descriptionEn: 'Opens with an immediate curiosity gap, visual stakes, or bold outcome within the first 15 seconds.',
    descriptionTe: 'మొదటి 15 సెకన్లలోనే వీక్షకుడి ఆసక్తిని పెంచే బలమైన ఓపెనింగ్ హుక్‌ను తయారు చేస్తుంది.',
    directive: 'Open with a sharp curiosity gap or concrete outcome in the first 10-15 seconds without slow greetings.',
    defaultTools: ['script_writer', 'shorts_planner'],
  },
  {
    id: 'skill_02_retention_pacing',
    index: '02',
    category: 'Scripting',
    nameEn: 'Retention Beat Pacing',
    nameTe: 'రిటెన్షన్ బీట్ పేసింగ్',
    pythonModule: 'skills/retention_pacing.py',
    javaMethod: 'SkillRegistry.buildRetentionSkill()',
    descriptionEn: 'Inserts open loops, pattern interrupts, and B-roll shifts every 45-60 seconds to prevent mid-roll drop-off.',
    descriptionTe: 'ప్రతి 45-60 సెకన్లకు ఒక కొత్త ఇంటరప్ట్ మరియు ఓపెన్ లూప్ జోడించి వాచ్-టైమ్ పెంచుతుంది.',
    directive: 'Structure content into escalating beats with pattern interrupts and open loops before transitions.',
    defaultTools: ['script_writer'],
  },
  {
    id: 'skill_03_bilingual_tenglish',
    index: '03',
    category: 'Scripting',
    nameEn: 'Telugu-English Code-Mixing',
    nameTe: 'తెలుగు-ఇంగ్లీష్ సహజ శైలి',
    pythonModule: 'skills/bilingual_tenglish.py',
    javaMethod: 'SkillRegistry.buildBilingualSkill()',
    descriptionEn: 'Blends natural conversational Telugu with crisp English technical terms that Andhra/Telangana audiences actually search.',
    descriptionTe: 'సహజమైన తెలుగు సంభాషణతో అవసరమైన ఇంగ్లీష్ టెక్నికల్ పదాలను కలిపి సులభంగా అర్థమయ్యేలా రాస్తుంది.',
    directive: 'Use natural Telugu conversational cadence while keeping technical keywords clear in English for maximum clarity.',
    defaultTools: ['script_writer', 'seo_title', 'comment_assistant'],
  },
  {
    id: 'skill_04_ctr_psychology',
    index: '04',
    category: 'Discovery',
    nameEn: 'CTR Title Psychology',
    nameTe: 'CTR టైటిల్ సైకాలజీ',
    pythonModule: 'skills/ctr_psychology.py',
    javaMethod: 'SkillRegistry.buildCtrTitleSkill()',
    descriptionEn: 'Crafts titles under 60 characters balancing contrarian framing, time-bound proof, and specificity.',
    descriptionTe: '60 అక్షరాలలోపు ఉంటూ క్లిక్ చేయాలనిపించే క్యూరియాసిటీ మరియు ప్రూఫ్ ఆధారిత టైటిల్స్ ఇస్తుంది.',
    directive: 'Keep titles concise (<62 chars), front-load the emotional hook, and pair each title with 2-3 word thumbnail copy.',
    defaultTools: ['seo_title'],
  },
  {
    id: 'skill_05_keyword_clustering',
    index: '05',
    category: 'Discovery',
    nameEn: 'Bilingual Keyword Clustering',
    nameTe: 'ద్విభాషా కీవర్డ్ క్లస్టరింగ్',
    pythonModule: 'skills/keyword_clustering.py',
    javaMethod: 'SkillRegistry.buildKeywordClusterSkill()',
    descriptionEn: 'Maps high-intent English search phrases alongside transliterated Telugu queries (e.g., "how to" + "ela cheyali").',
    descriptionTe: 'ఇంగ్లీష్ సెర్చ్ పదాలతో పాటు తెలుగు మరియు తెంగ్లీష్ సెర్చ్ కీవర్డ్స్‌ను ఒకే క్లస్టర్‌లో చేర్చుతుంది.',
    directive: 'Include both standard English search terms and transliterated Telugu/regional search phrases in metadata.',
    defaultTools: ['seo_title'],
  },
  {
    id: 'skill_06_thumbnail_brief',
    index: '06',
    category: 'Discovery',
    nameEn: 'Thumbnail Contrast Brief',
    nameTe: 'థంబ్‌నెయిల్ కాంట్రాస్ట్ బ్రీఫ్',
    pythonModule: 'skills/thumbnail_brief.py',
    javaMethod: 'SkillRegistry.buildThumbnailBriefSkill()',
    descriptionEn: 'Defines 3-element thumbnail composition: 1 focal subject, 1 emotional expression/proof object, and <=3 text words.',
    descriptionTe: 'థంబ్‌నెయిల్‌లో 3 అంశాల నియమం (సబ్జెక్ట్, ఎక్స్‌ప్రెషన్/ప్రూఫ్, 3 పదాల టెక్స్ట్) స్పష్టంగా సూచిస్తుంది.',
    directive: 'Provide a clear 3-element thumbnail visual brief that complements—not repeats—the video title.',
    defaultTools: ['seo_title', 'script_writer'],
  },
  {
    id: 'skill_07_shorts_loop',
    index: '07',
    category: 'Shorts',
    nameEn: '60s Seamless Loop Scripting',
    nameTe: '60s సీమ్‌లెస్ లూప్ స్క్రిప్టింగ్',
    pythonModule: 'skills/shorts_loop.py',
    javaMethod: 'SkillRegistry.buildShortsLoopSkill()',
    descriptionEn: 'Engineers the final sentence of a Short to grammatically flow directly back into the opening 0-second line.',
    descriptionTe: 'షార్ట్ చివరి వాక్యం మళ్లీ మొదటి సెకండ్‌కు కనెక్ట్ అయ్యేలా లూప్ ఎండింగ్‌ను డిజైన్ చేస్తుంది.',
    directive: 'Design the ending line so it loops seamlessly back into the first 2 seconds for >100% replay rate.',
    defaultTools: ['shorts_planner'],
  },
  {
    id: 'skill_08_caption_rhythm',
    index: '08',
    category: 'Shorts',
    nameEn: 'Vertical Caption Rhythm',
    nameTe: 'వర్టికల్ క్యాప్షన్ రిథమ్',
    pythonModule: 'skills/caption_rhythm.py',
    javaMethod: 'SkillRegistry.buildCaptionRhythmSkill()',
    descriptionEn: 'Breaks dialogue into 2-4 word high-contrast visual bursts timed every 1.5 seconds for silent mobile scrollers.',
    descriptionTe: 'మొబైల్ స్క్రీన్‌పై సులభంగా చదివేలా ప్రతి 1.5 సెకన్లకు 2-4 పదాల క్యాప్షన్లను విభజిస్తుంది.',
    directive: 'Format on-screen captions in crisp 2-4 word bursts optimized for vertical 9:16 safe zones.',
    defaultTools: ['shorts_planner'],
  },
  {
    id: 'skill_09_channel_diagnostics',
    index: '09',
    category: 'Growth',
    nameEn: 'CTR & Retention Diagnostics',
    nameTe: 'CTR & రిటెన్షన్ డయాగ్నస్టిక్స్',
    pythonModule: 'skills/channel_diagnostics.py',
    javaMethod: 'SkillRegistry.buildChannelAuditSkill()',
    descriptionEn: 'Separates packaging problems (CTR < 4.5%) from content pacing problems (Retention < 38%) with clear benchmarks.',
    descriptionTe: 'ప్యాకేజింగ్ సమస్యలు (తక్కువ CTR) మరియు కంటెంట్ పేసింగ్ సమస్యలను (తక్కువ రిటెన్షన్) వేరుగా విశ్లేషిస్తుంది.',
    directive: 'Diagnose packaging (CTR) separately from pacing (AVD/Retention) and give specific numeric targets.',
    defaultTools: ['channel_audit'],
  },
  {
    id: 'skill_10_comment_conversion',
    index: '10',
    category: 'Community',
    nameEn: 'Comment-to-Community Loop',
    nameTe: 'కామెంట్-టు-కమ్యూనిటీ లూప్',
    pythonModule: 'skills/comment_conversion.py',
    javaMethod: 'SkillRegistry.buildCommentReplySkill()',
    descriptionEn: 'Turns viewer questions into pinned-comment polls, friendly replies, and future Shorts/video topics.',
    descriptionTe: 'వ్యూయర్ ప్రశ్నలను పిన్డ్ కామెంట్ చర్చలుగా మరియు తదుపరి వీడియో ఐడియాలుగా మారుస్తుంది.',
    directive: 'Include a natural follow-up question in replies to encourage two-way comment threads and next-video demand.',
    defaultTools: ['comment_assistant'],
  },
  {
    id: 'skill_11_archive_portability',
    index: '11',
    category: 'Growth',
    nameEn: 'Local Archive & JSON Portability',
    nameTe: 'లోకల్ ఆర్కైవ్ & JSON బ్యాకప్',
    pythonModule: 'skills/archive_portability.py',
    javaMethod: 'SkillRegistry.buildArchiveSkill()',
    descriptionEn: 'Structures creator outputs for SharedPreferences persistence, A4 PdfDocument export, and lossless JSON backup/restore.',
    descriptionTe: 'సృష్టించిన స్క్రిప్ట్స్ మరియు ఆడిట్స్‌ను SharedPreferences, PDF ఎగుమతి మరియు JSON బ్యాకప్‌కు సిద్ధం చేస్తుంది.',
    directive: 'Format output cleanly with structured headings suitable for PDF export, messaging share, and local archiving.',
    defaultTools: ['history_backup', 'channel_audit', 'script_writer'],
  },
];

export const UI_COPY = {
  en: {
    brand: 'RS RIYA',
    navVideo: 'Photo to Video',
    navAnalyzer: 'Photo & Video Analyzer',
    navTools: '6 Tools',
    navSkills: '11 Skills',
    navAndroid: 'Android & Win11',
    navHelp: 'Help Guide',
    downloadZip: 'RS RIYA APK ZIP',
    heroTitle: 'RS RIYA — Premium Creator & Photo-to-Video Studio',
    heroSubtitle:
      'Upload 1–4 photos with synthesized sound for offline MP4/WebM reels, plus 6 Telugu + English YouTube creator tools & 11 skills ready for Code On The Go.',
    activeLanguageLabel: 'Output Language',
    uiLanguageLabel: 'Interface',
    runTool: 'Run Tool',
    running: 'Generating...',
    saveHistory: 'Saved to Local History',
    exportPdf: 'Export PDF',
    shareOutput: 'Share / Copy',
    copied: 'Copied',
    skillsApplied: 'Active Skills',
    emptyOutputTitle: 'Ready to generate',
    emptyOutputBody: 'Fill in the inputs on the left, choose any of the 11 creator skills, and run the tool.',
    zipButtonFull: 'Download RS RIYA Android ZIP',
    buildingZip: 'Packaging ZIP...',
  },
  te: {
    brand: 'RS RIYA',
    navVideo: 'ఫొటో టూ వీడియో',
    navAnalyzer: 'ఫోటో & వీడియో అనలైజర్',
    navTools: '6 టూల్స్',
    navSkills: '11 స్కిల్స్',
    navAndroid: 'ఆండ్రాయిడ్ & Win11',
    navHelp: 'హెల్ప్ గైడ్',
    downloadZip: 'RS RIYA APK ZIP',
    heroTitle: 'RS RIYA — ప్రీమియం క్రియేటర్ & ఫొటో-టూ-వీడియో స్టూడియో',
    heroSubtitle:
      'ఫోటోలు అప్‌లోడ్ చేసి సౌండ్‌తో ఆఫ్‌లైన్ MP4/WebM వీడియోలు తయారు చేయండి. తెలుగు + ఇంగ్లీష్ 6 జావా టూల్స్ & 11 స్కిల్స్ Code On The Go కోసం సిద్ధంగా ఉన్నాయి.',
    activeLanguageLabel: 'అవుట్‌పుట్ భాష',
    uiLanguageLabel: 'ఇంటర్‌ఫేస్',
    runTool: 'టూల్ రన్ చేయండి',
    running: 'తయారవుతోంది...',
    saveHistory: 'లోకల్ హిస్టరీలో సేవ్ అయింది',
    exportPdf: 'PDF ఎగుమతి',
    shareOutput: 'షేర్ / కాపీ',
    copied: 'కాపీ అయింది',
    skillsApplied: 'ఎంచుకున్న స్కిల్స్',
    emptyOutputTitle: 'ప్రారంభించడానికి సిద్ధంగా ఉంది',
    emptyOutputBody: 'ఎడమవైపు వివరాలను నమోదు చేసి, కావాల్సిన స్కిల్స్ ఎంచుకొని టూల్ రన్ చేయండి.',
    zipButtonFull: 'RS RIYA Android ZIP డౌన్‌లోడ్ చేయండి',
    buildingZip: 'ZIP తయారవుతోంది...',
  },
};

