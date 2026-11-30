import { useEffect, useRef, useState } from 'react';
import { Download, Film, Image as ImageIcon, Pause, Play, RotateCcw, SkipBack, SkipForward } from 'lucide-react';
import apkWorkflowImgUrl from '../assets/images/apk_help_workflow_1796050361176.jpg';
import { CREATOR_TOOLS, type UiLocale } from '../data/creatorArchitecture';

interface HelpVisualGuideProps {
  locale: UiLocale;
}

interface WalkthroughScene {
  index: string;
  durationMs: number;
  titleEn: string;
  titleTe: string;
  subtitleEn: string;
  subtitleTe: string;
  bulletsEn: string[];
  bulletsTe: string[];
  accentHex: string;
}

const SCENES: WalkthroughScene[] = [
  {
    index: '01',
    durationMs: 5000,
    titleEn: 'Download ZIP & Install APK',
    titleTe: 'ZIP డౌన్‌లోడ్ & APK ఇన్‌స్టాల్',
    subtitleEn: 'Build on Android with Code On The Go or on Windows 11 x64',
    subtitleTe: 'Code On The Go తో ఫోన్‌లో APK బిల్డ్ చేసి ఇన్‌స్టాల్ చేయండి',
    bulletsEn: [
      'Extract CreatorStudioJava into an empty folder',
      'Open in Code On The Go -> Run / Build APK',
      'Tap Install and open CreatorJava Studio',
    ],
    bulletsTe: [
      'CreatorStudioJava ఫోల్డర్‌ను కొత్త ఖాళీ ఫోల్డర్‌లో అన్‌జిప్ చేయండి',
      'Code On The Go లో Open Project -> Run నొక్కండి',
      'Install నొక్కి CreatorJava Studio యాప్ ఓపెన్ చేయండి',
    ],
    accentHex: '#1E40AF',
  },
  {
    index: '02',
    durationMs: 5000,
    titleEn: 'Switch Language & Pick Any of 6 Tools',
    titleTe: 'భాష మార్చి 6 టూల్స్‌లో ఒకటి ఎంచుకోండి',
    subtitleEn: 'Full Telugu + English support inside every screen',
    subtitleTe: 'ప్రతి స్క్రీన్‌లో తెలుగు + ఇంగ్లీష్ ఆప్షన్లు సిద్ధంగా ఉంటాయి',
    bulletsEn: [
      'Tap తెలుగు / EN at top right for app UI language',
      'Choose Script, SEO, Shorts, Audit, or Comment tool',
      'Tap Load Sample to auto-fill example inputs fast',
    ],
    bulletsTe: [
      'పైభాగంలో ఉన్న తెలుగు / EN బటన్‌తో యాప్ భాష మార్చండి',
      'Script, SEO, Shorts, Audit లేదా Comment టూల్ ఓపెన్ చేయండి',
      'Load Sample నొక్కితే వెంటనే శాంపిల్ డేటా నిండుతుంది',
    ],
    accentHex: '#0F766E',
  },
  {
    index: '03',
    durationMs: 5000,
    titleEn: 'Apply 11 Creator Skills & Generate',
    titleTe: '11 క్రియేటర్ స్కిల్స్ జోడించి అవుట్‌పుట్ పొందండి',
    subtitleEn: 'Local Java 17 engine runs offline with instant output',
    subtitleTe: 'ఇంటర్నెట్ లేకుండానే లోకల్ Java ఇంజిన్‌తో స్క్రిప్ట్ తయారవుతుంది',
    bulletsEn: [
      'Tap Select Skills to check any of the 11 skills',
      'Pick Telugu + English, తెలుగు, or English output',
      'Tap Generate Output -> auto-saves to SharedPreferences',
    ],
    bulletsTe: [
      'Select Skills నొక్కి 11 స్కిల్స్‌లో కావలసినవి ఎంచుకోండి',
      'Telugu + English, తెలుగు, లేదా English అవుట్‌పుట్ ఎంచుకోండి',
      'Generate Output నొక్కగానే SharedPreferencesలో సేవ్ అవుతుంది',
    ],
    accentHex: '#1D4ED8',
  },
  {
    index: '04',
    durationMs: 5000,
    titleEn: 'Copy, Share, Save PDF & Backup JSON',
    titleTe: 'Copy, Share, Save PDF & JSON బ్యాకప్',
    subtitleEn: 'Export A4 Unicode PDFs and portable JSON backups',
    subtitleTe: 'తెలుగు + ఇంగ్లీష్ A4 PDFలు మరియు JSON బ్యాకప్ సేవ్ చేయండి',
    bulletsEn: [
      'Copy or Share directly to WhatsApp / YouTube Studio',
      'Save PDF saves A4 Unicode PDF to phone Downloads',
      'Star favorites & Backup JSON before changing phones',
    ],
    bulletsTe: [
      'Copy లేదా Share ద్వారా WhatsApp / Notes లోకి పంపండి',
      'Save PDF తో ఫోన్ Downloadsలో A4 PDF సేవ్ అవుతుంది',
      '★ Star చేసి Backup JSON ద్వారా డేటా భద్రపరచండి',
    ],
    accentHex: '#0F172A',
  },
];

function drawSceneOnCanvas(
  ctx: CanvasRenderingContext2D,
  sceneIndex: number,
  progressInScene: number,
  locale: UiLocale
) {
  const width = ctx.canvas.width;
  const height = ctx.canvas.height;
  const scene = SCENES[sceneIndex];

  // Clean light canvas
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, width, height);

  // Subtle top accent bar
  ctx.fillStyle = scene.accentHex;
  ctx.fillRect(0, 0, width, 10);

  // Top header row
  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 24px "Plus Jakarta Sans", "Noto Sans Telugu", sans-serif';
  ctx.fillText('CreatorJava Studio · Visual Help Guide', 48, 56);

  ctx.fillStyle = '#475569';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText(`STEP ${scene.index} / 04`, width - 190, 56);

  // Main card container
  const cardX = 48;
  const cardY = 84;
  const cardW = width - 96;
  const cardH = height - 148;
  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#CBD5E1';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 16);
  ctx.fill();
  ctx.stroke();

  // Left step index block
  ctx.fillStyle = scene.accentHex;
  ctx.beginPath();
  ctx.roundRect(cardX + 32, cardY + 32, 92, 92, 14);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 38px "JetBrains Mono", monospace';
  ctx.fillText(scene.index, cardX + 54, cardY + 92);

  // Title & subtitle (bilingual crisp render)
  const primaryTitle = locale === 'te' ? scene.titleTe : scene.titleEn;
  const secondaryTitle = locale === 'te' ? scene.titleEn : scene.titleTe;
  const subtitle = locale === 'te' ? scene.subtitleTe : scene.subtitleEn;

  ctx.fillStyle = '#0F172A';
  ctx.font = 'bold 34px "Plus Jakarta Sans", "Noto Sans Telugu", sans-serif';
  ctx.fillText(primaryTitle, cardX + 148, cardY + 70);

  ctx.fillStyle = '#1E40AF';
  ctx.font = '600 20px "Noto Sans Telugu", "DM Sans", sans-serif';
  ctx.fillText(secondaryTitle, cardX + 148, cardY + 104);

  ctx.fillStyle = '#475569';
  ctx.font = '500 19px "DM Sans", "Noto Sans Telugu", sans-serif';
  ctx.fillText(subtitle, cardX + 32, cardY + 162);

  // Divider line
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cardX + 32, cardY + 186);
  ctx.lineTo(cardX + cardW - 32, cardY + 186);
  ctx.stroke();

  // Animated bullets (reveal smoothly with progressInScene)
  const bullets = locale === 'te' ? scene.bulletsTe : scene.bulletsEn;
  const altBullets = locale === 'te' ? scene.bulletsEn : scene.bulletsTe;

  bullets.forEach((line, idx) => {
    const threshold = idx * 0.18;
    const alpha = Math.max(0.15, Math.min(1, (progressInScene - threshold) / 0.25));
    const y = cardY + 236 + idx * 74;

    ctx.save();
    ctx.globalAlpha = alpha;

    ctx.fillStyle = scene.accentHex;
    ctx.beginPath();
    ctx.arc(cardX + 46, y - 6, 8, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#0F172A';
    ctx.font = '600 22px "DM Sans", "Noto Sans Telugu", sans-serif';
    ctx.fillText(line, cardX + 70, y);

    ctx.fillStyle = '#64748B';
    ctx.font = '400 16px "DM Sans", "Noto Sans Telugu", sans-serif';
    ctx.fillText(altBullets[idx], cardX + 70, y + 26);

    ctx.restore();
  });

  // Bottom progress bar
  const barX = 48;
  const barY = height - 40;
  const barW = width - 96;
  ctx.fillStyle = '#E2E8F0';
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 10, 5);
  ctx.fill();

  const totalProgress = (sceneIndex + progressInScene) / SCENES.length;
  ctx.fillStyle = scene.accentHex;
  ctx.beginPath();
  ctx.roundRect(barX, barY, Math.max(12, barW * totalProgress), 10, 5);
  ctx.fill();
}

export function HelpVisualGuide({ locale }: HelpVisualGuideProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [sceneProgress, setSceneProgress] = useState(1);
  const [isRecordingVideo, setIsRecordingVideo] = useState(false);
  const [videoNotice, setVideoNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) drawSceneOnCanvas(ctx, sceneIdx, 1, locale);
      return;
    }

    let rafId = 0;
    let startTime = performance.now();
    const currentScene = SCENES[sceneIdx];

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / currentScene.durationMs);
      setSceneProgress(progress);

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        drawSceneOnCanvas(ctx, sceneIdx, progress, locale);
      }

      if (elapsed >= currentScene.durationMs) {
        startTime = now;
        setSceneIdx((prev) => (prev + 1) % SCENES.length);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, sceneIdx, locale]);

  const handleSelectScene = (nextIdx: number) => {
    setSceneIdx((nextIdx + SCENES.length) % SCENES.length);
    setSceneProgress(1);
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) drawSceneOnCanvas(ctx, (nextIdx + SCENES.length) % SCENES.length, 1, locale);
  };

  const handleDownloadPosterPng = async () => {
    const posterCanvas = document.createElement('canvas');
    posterCanvas.width = 1600;
    posterCanvas.height = 1040;
    const ctx = posterCanvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#F8FAFC';
    ctx.fillRect(0, 0, posterCanvas.width, posterCanvas.height);

    ctx.fillStyle = '#0F172A';
    ctx.font = 'bold 38px "Plus Jakarta Sans", "Noto Sans Telugu", sans-serif';
    ctx.fillText('CreatorJava Studio APK — Visual Help Guide (తెలుగు + English)', 60, 68);

    ctx.fillStyle = '#475569';
    ctx.font = '500 22px "DM Sans", "Noto Sans Telugu", sans-serif';
    ctx.fillText('6 Java Creator Tools · 11 Skills · Offline SharedPreferences · A4 PDF & JSON Backup', 60, 106);

    // Draw generated diagram at top if loaded
    await new Promise<void>((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        ctx.drawImage(img, 60, 132, 1480, 440);
        resolve();
      };
      img.onerror = () => resolve();
      img.src = apkWorkflowImgUrl;
    });

    // Draw 4 crisp bilingual step cards across the bottom
    const cardW = 350;
    const gap = 26;
    SCENES.forEach((s, i) => {
      const x = 60 + i * (cardW + gap);
      const y = 604;
      const h = 380;
      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#CBD5E1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(x, y, cardW, h, 14);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = s.accentHex;
      ctx.font = 'bold 24px "JetBrains Mono", monospace';
      ctx.fillText(`STEP ${s.index}`, x + 22, y + 42);

      ctx.fillStyle = '#0F172A';
      ctx.font = 'bold 21px "Plus Jakarta Sans", "Noto Sans Telugu", sans-serif';
      ctx.fillText(s.titleEn, x + 22, y + 78, cardW - 44);

      ctx.fillStyle = '#1E40AF';
      ctx.font = '600 18px "Noto Sans Telugu", sans-serif';
      ctx.fillText(s.titleTe, x + 22, y + 108, cardW - 44);

      ctx.fillStyle = '#334155';
      ctx.font = '500 16px "DM Sans", "Noto Sans Telugu", sans-serif';
      s.bulletsTe.forEach((b, bi) => {
        ctx.fillText(`• ${b}`, x + 22, y + 158 + bi * 68, cardW - 44);
        ctx.fillStyle = '#64748B';
        ctx.font = '400 14px "DM Sans", sans-serif';
        ctx.fillText(s.bulletsEn[bi], x + 32, y + 182 + bi * 68, cardW - 54);
        ctx.fillStyle = '#334155';
        ctx.font = '500 16px "DM Sans", "Noto Sans Telugu", sans-serif';
      });
    });

    posterCanvas.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CreatorJavaStudio-APK-Help-Poster.png';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }, 'image/png');
  };

  const handleDownloadShortVideo = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setVideoNotice(
        locale === 'te'
          ? 'ఈ బ్రౌజర్‌లో వీడియో రికార్డింగ్ సపోర్ట్ లేదు — పైన ఉన్న Play బటన్ లేదా Download Help Photo వాడండి.'
          : 'Video recording is not supported in this browser — use the interactive player or Download Help Poster PNG.'
      );
      return;
    }

    setIsRecordingVideo(true);
    setIsPlaying(false);
    setVideoNotice(
      locale === 'te'
        ? '12 సెకన్ల చిన్న హెల్ప్ వీడియో (.webm) తయారవుతోంది...'
        : 'Rendering 12-second Help Walkthrough video (.webm)...'
    );

    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
      ? 'video/webm;codecs=vp9'
      : 'video/webm';
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'CreatorJavaStudio-APK-Help-Video.webm';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setIsRecordingVideo(false);
      setIsPlaying(true);
      setVideoNotice(
        locale === 'te'
          ? 'వీడియో డౌన్‌లోడ్ అయింది: CreatorJavaStudio-APK-Help-Video.webm'
          : 'Downloaded CreatorJavaStudio-APK-Help-Video.webm'
      );
    };

    recorder.start();
    const ctx = canvas.getContext('2d');
    const msPerScene = 3000;
    const totalMs = msPerScene * SCENES.length;
    const recStart = performance.now();

    const stepFrame = (now: number) => {
      const elapsed = now - recStart;
      if (elapsed >= totalMs) {
        recorder.stop();
        return;
      }
      const sIdx = Math.min(SCENES.length - 1, Math.floor(elapsed / msPerScene));
      const p = (elapsed % msPerScene) / msPerScene;
      setSceneIdx(sIdx);
      setSceneProgress(p);
      if (ctx) drawSceneOnCanvas(ctx, sIdx, p, locale);
      requestAnimationFrame(stepFrame);
    };

    requestAnimationFrame(stepFrame);
  };

  const activeScene = SCENES[sceneIdx];

  return (
    <section className="space-y-8">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 pb-6 border-b border-slate-200">
        <div>
          <h2 className="font-display text-2xl font-bold text-slate-900">
            {locale === 'te'
              ? 'APK & యాప్ హెల్ప్ — ఫోటో మరియు చిన్న వీడియో గైడ్'
              : 'APK & App Help — Visual Photo & Short Video Guide'}
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 max-w-2xl">
            {locale === 'te'
              ? 'CreatorJava Studio APK ఎలా ఇన్‌స్టాల్ చేసి వాడాలో చిన్న వీడియోలో చూడండి లేదా హెల్ప్ ఫోటో (PNG) డౌన్‌లోడ్ చేసుకోండి.'
              : 'Watch the step-by-step animated walkthrough video or download the bilingual Help Infographic Poster PNG and WebM video.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleDownloadPosterPng}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <span>
              {locale === 'te' ? 'హెల్ప్ ఫోటో డౌన్‌లోడ్ (PNG)' : 'Download Help Photo (PNG)'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDownloadShortVideo}
            disabled={isRecordingVideo}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Film className="w-4 h-4" aria-hidden="true" />
            <span>
              {isRecordingVideo
                ? locale === 'te'
                  ? 'వీడియో తయారవుతోంది...'
                  : 'Recording Video...'
                : locale === 'te'
                  ? 'చిన్న వీడియో డౌన్‌లోడ్ (.webm)'
                  : 'Download Short Video (.webm)'}
            </span>
          </button>
        </div>
      </div>

      {videoNotice && (
        <div className="px-4 py-2.5 bg-blue-50 border border-blue-200 rounded-lg text-xs font-medium text-blue-900">
          {videoNotice}
        </div>
      )}

      {/* Playable Short Video Walkthrough Player */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              {locale === 'te'
                ? 'చిన్న హెల్ప్ వీడియో ప్లేయర్ (4 స్టెప్స్)'
                : 'Short Help Video Walkthrough (4 Steps)'}
            </h3>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            Step {activeScene.index} / 0{SCENES.length} · {Math.round(sceneProgress * 100)}%
          </span>
        </div>

        <div className="p-4 sm:p-6 bg-slate-100 flex justify-center">
          <canvas
            ref={canvasRef}
            width={1120}
            height={560}
            className="w-full max-w-[1040px] aspect-[2/1] rounded-lg border border-slate-200 bg-slate-50"
          />
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleSelectScene(sceneIdx - 1)}
              disabled={isRecordingVideo}
              aria-label="Previous step"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <SkipBack className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={isRecordingVideo}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>
            <button
              type="button"
              onClick={() => handleSelectScene(sceneIdx + 1)}
              disabled={isRecordingVideo}
              aria-label="Next step"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <SkipForward className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setSceneIdx(0);
                setIsPlaying(true);
              }}
              disabled={isRecordingVideo}
              aria-label="Restart"
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-lg">
            {SCENES.map((s, idx) => (
              <button
                key={s.index}
                type="button"
                disabled={isRecordingVideo}
                onClick={() => {
                  setIsPlaying(false);
                  handleSelectScene(idx);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  sceneIdx === idx
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {s.index}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Visual Photo Diagram */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div>
            <h3 className="font-display text-base font-bold text-slate-900">
              {locale === 'te'
                ? 'ఫోటో రూపంలో APK వర్క్‌ఫ్లో గైడ్'
                : 'Visual APK Workflow Diagram'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              01. ZIP Extract · 02. Code On The Go Build · 03. 6 Tools + 11 Skills · 04. A4 PDF &amp; JSON Backup
            </p>
          </div>
          <button
            type="button"
            onClick={handleDownloadPosterPng}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-blue-800 border border-blue-200 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{locale === 'te' ? 'ఫోటో సేవ్ చేయండి' : 'Save Poster PNG'}</span>
          </button>
        </div>

        <div className="p-4 bg-slate-50 border-b border-slate-200">
          <img
            src={apkWorkflowImgUrl}
            alt="CreatorJava Studio APK 4-step workflow: ZIP extraction, Code On The Go Java build, 6 mobile tools and 11 skills, and A4 PDF plus JSON backup export"
            referrerPolicy="no-referrer"
            className="w-full max-w-4xl mx-auto rounded-lg border border-slate-200 object-cover"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-slate-200">
          {SCENES.map((s) => (
            <div key={s.index} className="p-4 space-y-1.5">
              <div className="font-mono text-xs font-bold text-blue-800">STEP {s.index}</div>
              <div className="text-sm font-semibold text-slate-900">
                {locale === 'te' ? s.titleTe : s.titleEn}
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {locale === 'te' ? s.bulletsTe[0] : s.bulletsEn[0]}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 6 Tools Visual Quick Cards */}
      <div className="space-y-3">
        <h3 className="font-display text-base font-bold text-slate-900">
          {locale === 'te'
            ? 'APK లోని 6 టూల్స్ త్వరిత గైడ్'
            : 'Quick Visual Reference — All 6 APK Tools'}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CREATOR_TOOLS.map((tool) => (
            <div
              key={tool.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-2"
            >
              <div className="text-xs font-mono text-blue-800 tabular-nums">
                {tool.index} · {tool.javaClass}
              </div>
              <h4 className="font-display text-sm font-bold text-slate-900">
                {tool.nameEn} / {tool.nameTe}
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                {locale === 'te' ? tool.descriptionTe : tool.descriptionEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
