import { useRef, useState, type ChangeEvent } from 'react';
import { Copy, Check, Film, Image as ImageIcon, ScanSearch, Sparkles, ArrowRight } from 'lucide-react';
import type { UiLocale } from '../data/creatorArchitecture';

interface MediaAnalyzerViewProps {
  locale: UiLocale;
  onUsePromptInVideo?: (prompt: string) => void;
}

interface FrameSample {
  timeLabel: string;
  dataUrl: string;
  mood: string;
  brightnessPct: number;
}

interface AnalysisReport {
  kind: 'photo' | 'video';
  fileName: string;
  dimensions: string;
  aspectLabel: string;
  durationSec?: number;
  frames: FrameSample[];
  dominantTone: string;
  summaryText: string;
  suggestedPrompt: string;
}

function analyzeCanvasTone(ctx: CanvasRenderingContext2D, w: number, h: number): {
  brightnessPct: number;
  toneEn: string;
  toneTe: string;
} {
  const data = ctx.getImageData(0, 0, w, h).data;
  let rSum = 0;
  let gSum = 0;
  let bSum = 0;
  let count = 0;
  const step = 16;
  for (let i = 0; i < data.length; i += 4 * step) {
    rSum += data[i];
    gSum += data[i + 1];
    bSum += data[i + 2];
    count++;
  }
  const r = rSum / Math.max(1, count);
  const g = gSum / Math.max(1, count);
  const b = bSum / Math.max(1, count);
  const luma = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const brightnessPct = Math.round(luma * 100);

  let toneEn = 'Balanced Natural Lighting';
  let toneTe = 'సహజమైన & సమతుల్య లైటింగ్';
  if (brightnessPct < 32) {
    toneEn = 'Moody / Low-Light Cinematic';
    toneTe = 'డార్క్ & సినిమాటిక్ లైటింగ్';
  } else if (brightnessPct > 72) {
    toneEn = 'Bright & High-Key Daylight';
    toneTe = 'చాలా బ్రైట్ & డేలైట్ విజువల్';
  } else if (r > b + 22) {
    toneEn = 'Warm Golden / Fire Tone';
    toneTe = 'వార్మ్ గోల్డెన్ / ఫైర్ టోన్';
  } else if (b > r + 18) {
    toneEn = 'Cool Neon / Cobalt Tone';
    toneTe = 'కూల్ నియాన్ / బ్లూ టోన్';
  }

  return { brightnessPct, toneEn, toneTe };
}

export function MediaAnalyzerView({ locale, onUsePromptInVideo }: MediaAnalyzerViewProps) {
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoInputRef = useRef<HTMLInputElement | null>(null);
  const [outputLang, setOutputLang] = useState<'bilingual' | 'te' | 'en'>('bilingual');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [report, setReport] = useState<AnalysisReport | null>(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyzePhoto = (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;

    setIsAnalyzing(true);
    setStatusMsg(locale === 'te' ? 'ఫోటోను పరిశీలిస్తోంది...' : 'Analyzing photo locally...');

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const sampleW = Math.min(320, img.naturalWidth || 320);
      const sampleH = Math.max(1, Math.round((sampleW / Math.max(1, img.naturalWidth)) * (img.naturalHeight || 320)));
      const canvas = document.createElement('canvas');
      canvas.width = sampleW;
      canvas.height = sampleH;
      const ctx = canvas.getContext('2d');
      let brightnessPct = 55;
      let toneEn = 'Balanced Lighting';
      let toneTe = 'సమతుల్య లైటింగ్';
      let thumbUrl = url;
      if (ctx) {
        ctx.drawImage(img, 0, 0, sampleW, sampleH);
        const res = analyzeCanvasTone(ctx, sampleW, sampleH);
        brightnessPct = res.brightnessPct;
        toneEn = res.toneEn;
        toneTe = res.toneTe;
        thumbUrl = canvas.toDataURL('image/jpeg', 0.9);
      }
      URL.revokeObjectURL(url);

      const isPortrait = img.naturalHeight >= img.naturalWidth;
      const aspectLabel = isPortrait ? '9:16 Vertical (Shorts / Reels)' : '16:9 Landscape (YouTube)';
      const dims = `${img.naturalWidth} × ${img.naturalHeight}`;

      const suggestedPrompt =
        outputLang === 'en'
          ? `Showcase this ${toneEn.toLowerCase()} visual in ${isPortrait ? '9:16 Shorts' : '16:9 YouTube'}. Start with a bold 3-second hook and highlight the key story.`
          : `ఈ ${toneTe} ఫోటోతో అద్భుతమైన వీడియో చూడండి. మొదటి 3 సెకన్లలోనే ముఖ్యమైన హుక్ మరియు వివరాలను చూపించండి.`;

      const summaryText =
        outputLang === 'en'
          ? [
              `PHOTO ANALYSIS (LOCAL · ZERO API KEY)`,
              `• File: ${file.name}`,
              `• Resolution: ${dims} · ${aspectLabel}`,
              `• Lighting & Color Tone: ${toneEn} (Brightness: ${brightnessPct}%)`,
              `• Recommended VFX: ${brightnessPct < 45 ? 'Fire & Glow (adds warmth & sparks)' : 'Beat Neon or Clean Studio'}`,
              ``,
              `Note: For full on-device ML Kit object detection (people, objects, nature, food), build and run the RS RIYA Android APK on your phone.`,
            ].join('\n')
          : [
              `ఫోటో విశ్లేషణ (Photo Analysis · స్థానికంగా ఆఫ్‌లైన్)`,
              `• ఫైల్: ${file.name}`,
              `• రిజల్యూషన్: ${dims} · ${aspectLabel}`,
              `• లైటింగ్ & కలర్ టోన్: ${toneTe} (బ్రైట్‌నెస్: ${brightnessPct}%)`,
              `• సూచించిన VFX: ${brightnessPct < 45 ? 'Fire & Glow (బ్రైట్‌నెస్ & స్పార్క్స్ కోసం)' : 'Beat Neon లేదా Clean Studio'}`,
              `• YouTube / Shorts ట్యాగ్స్: #TeluguCreator #Shorts #RSRiya #Trending`,
              ``,
              `ముఖ్య గమనిక: ఫోటోలోని వస్తువులు/వ్యక్తులను ML Kit ద్వారా గుర్తించడానికి RS RIYA Android APK ను ఫోన్‌లో వాడండి.`,
            ].join('\n');

      setReport({
        kind: 'photo',
        fileName: file.name,
        dimensions: dims,
        aspectLabel,
        frames: [{ timeLabel: 'Photo', dataUrl: thumbUrl, mood: toneTe, brightnessPct }],
        dominantTone: outputLang === 'en' ? toneEn : toneTe,
        summaryText,
        suggestedPrompt,
      });
      setIsAnalyzing(false);
      setStatusMsg(null);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      setIsAnalyzing(false);
      setStatusMsg(locale === 'te' ? 'ఫోటో చదవలేకపోయింది.' : 'Could not read image file.');
    };
    img.src = url;
  };

  const handleAnalyzeVideo = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;

    setIsAnalyzing(true);
    setStatusMsg(locale === 'te' ? 'వీడియో నుండి 3 నమూనా ఫ్రేమ్‌లను పరిశీలిస్తోంది...' : 'Extracting 3 sample frames from video...');

    const url = URL.createObjectURL(file);
    const video = document.createElement('video');
    video.muted = true;
    video.playsInline = true;
    video.preload = 'auto';
    video.src = url;

    try {
      await new Promise<void>((resolve, reject) => {
        video.onloadedmetadata = () => resolve();
        video.onerror = () => reject(new Error('Video load failed'));
      });

      const duration = Math.max(1, video.duration || 1);
      const vw = video.videoWidth || 720;
      const vh = video.videoHeight || 1280;
      const isPortrait = vh >= vw;
      const aspectLabel = isPortrait ? '9:16 Vertical (Shorts / Reels)' : '16:9 Landscape (YouTube)';

      const sampleRatios = [0.15, 0.5, 0.85];
      const frames: FrameSample[] = [];
      const canvas = document.createElement('canvas');
      const sw = Math.min(360, vw);
      const sh = Math.max(1, Math.round((sw / vw) * vh));
      canvas.width = sw;
      canvas.height = sh;
      const ctx = canvas.getContext('2d');

      for (const r of sampleRatios) {
        const targetTime = Math.min(Math.max(0.1, duration * r), Math.max(0.1, duration - 0.1));
        video.currentTime = targetTime;
        await new Promise<void>((resolve) => {
          const onSeeked = () => {
            video.removeEventListener('seeked', onSeeked);
            resolve();
          };
          video.addEventListener('seeked', onSeeked);
        });
        if (ctx) {
          ctx.drawImage(video, 0, 0, sw, sh);
          const tone = analyzeCanvasTone(ctx, sw, sh);
          frames.push({
            timeLabel: `${targetTime.toFixed(1)}s`,
            dataUrl: canvas.toDataURL('image/jpeg', 0.88),
            mood: outputLang === 'en' ? tone.toneEn : tone.toneTe,
            brightnessPct: tone.brightnessPct,
          });
        }
      }

      const avgBright = Math.round(
        frames.reduce((acc, f) => acc + f.brightnessPct, 0) / Math.max(1, frames.length)
      );
      const suggestedPrompt =
        outputLang === 'en'
          ? `Highlight reel (${Math.round(duration)}s): Fast 3-second hook, smooth beat cuts, and crisp Telugu + English captions.`
          : `${Math.round(duration)} సెకన్ల వీడియో హైలైట్: మొదటి 3 సెకన్లలో బలమైన హుక్, ఫాస్ట్ కట్స్ మరియు క్యాప్షన్స్‌తో షార్ట్ తయారు చేయండి.`;

      const summaryText =
        outputLang === 'en'
          ? [
              `VIDEO ANALYSIS (3 SAMPLE FRAMES · LOCAL)`,
              `• File: ${file.name}`,
              `• Duration: ${duration.toFixed(1)}s · ${vw} × ${vh} · ${aspectLabel}`,
              `• Avg Brightness across 3 frames: ${avgBright}%`,
              ...frames.map((f, i) => `• Frame ${i + 1} (${f.timeLabel}): ${f.mood} (${f.brightnessPct}%)`),
              ``,
              `Important: Full spoken-word audio transcript is not included yet (requires dedicated speech recognition). On Android APK, ML Kit also detects objects/scenes across these 3 frames offline.`,
            ].join('\n')
          : [
              `వీడియో విశ్లేషణ (3 నమూనా ఫ్రేమ్‌లు · స్థానికంగా ఆఫ్‌లైన్)`,
              `• ఫైల్: ${file.name}`,
              `• నిడివి: ${duration.toFixed(1)} సెకన్లు · ${vw} × ${vh} · ${aspectLabel}`,
              `• సగటు బ్రైట్‌నెస్: ${avgBright}%`,
              ...frames.map((f, i) => `• ఫ్రేమ్ ${i + 1} (${f.timeLabel}): ${f.mood} (${f.brightnessPct}%)`),
              ``,
              `ముఖ్యమైన విషయం: వీడియోలో మాట్లాడే మాటల పూర్తి Transcript ఇంకా లేదు (దానికి ప్రత్యేక Speech Recognition అవసరం). Android APK లో ML Kit ద్వారా ఈ 3 ఫ్రేమ్‌లలోని వస్తువులు కూడా గుర్తిస్తుంది.`,
            ].join('\n');

      setReport({
        kind: 'video',
        fileName: file.name,
        dimensions: `${vw} × ${vh}`,
        aspectLabel,
        durationSec: duration,
        frames,
        dominantTone: frames[1]?.mood || frames[0]?.mood || 'Balanced',
        summaryText,
        suggestedPrompt,
      });
      setStatusMsg(null);
    } catch {
      setStatusMsg(locale === 'te' ? 'వీడియో ఫ్రేమ్‌లను చదవలేకపోయింది.' : 'Could not analyze that video file.');
    } finally {
      URL.revokeObjectURL(url);
      setIsAnalyzing(false);
    }
  };

  const handleCopy = async () => {
    if (!report) return;
    await navigator.clipboard.writeText(report.summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {locale === 'te' ? 'Photo & Video Analyzer (ఆఫ్‌లైన్ ML Kit)' : 'Photo & Video Analyzer (Offline)'}
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            {locale === 'te'
              ? 'ఫోటో లేదా వీడియో (3 నమూనా ఫ్రేమ్‌లు) అప్‌లోడ్ చేసి వివరాలు & క్రియేటర్ హుక్స్ పొందండి. Android APK లో Google ML Kit ఆఫ్‌లైన్ లో వస్తువులను కూడా గుర్తిస్తుంది.'
              : 'Inspect photos or 3 sample video frames locally with zero API keys. In the Android APK, Google ML Kit labels objects and scenes on-device.'}
          </p>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {locale === 'te' ? 'అవుట్‌పుట్ భాష' : 'Report Language'}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {([
              { id: 'bilingual', label: 'TE + EN' },
              { id: 'te', label: 'తెలుగు' },
              { id: 'en', label: 'English' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setOutputLang(item.id)}
                className={`py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                  outputLang === item.id ? 'bg-slate-950 text-amber-400 shadow-sm' : 'text-slate-600'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <input
          ref={photoInputRef}
          type="file"
          accept="image/*"
          onChange={handleAnalyzePhoto}
          className="hidden"
        />
        <input
          ref={videoInputRef}
          type="file"
          accept="video/*"
          onChange={handleAnalyzeVideo}
          className="hidden"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => photoInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 disabled:opacity-60 cursor-pointer"
          >
            <ImageIcon className="w-4 h-4" />
            <span>{locale === 'te' ? 'ఫోటో విశ్లేషించండి' : 'Analyze Photo'}</span>
          </button>

          <button
            type="button"
            disabled={isAnalyzing}
            onClick={() => videoInputRef.current?.click()}
            className="inline-flex items-center justify-center gap-2 px-4 py-3 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
          >
            <Film className="w-4 h-4 text-amber-400" />
            <span>{locale === 'te' ? 'వీడియో (3 ఫ్రేమ్‌లు)' : 'Analyze Video (3 Frames)'}</span>
          </button>
        </div>

        {statusMsg && (
          <div className="p-3 rounded-lg bg-blue-50 border border-blue-200 text-xs font-medium text-blue-900">
            {statusMsg}
          </div>
        )}

        <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-700 space-y-1.5 leading-relaxed">
          <div className="font-semibold text-slate-900">
            {locale === 'te' ? 'ముఖ్యమైన వివరాలు:' : 'How On-Device Analysis Works:'}
          </div>
          <p>• {locale === 'te' ? 'Photo analysis: ఫోన్‌లోనే ML Kit ద్వారా వస్తువులు, అంశాలను గుర్తిస్తుంది.' : 'Photo analysis: Detects objects and labels on-device via ML Kit in the Android APK.'}</p>
          <p>• {locale === 'te' ? 'Video analysis: 3 నమూనా ఫ్రేమ్‌లను పరిశీలించి వివరాలు ఇస్తుంది.' : 'Video analysis: Extracts 3 sample frames across the video and summarizes visual scenes.'}</p>
          <p>• {locale === 'te' ? 'వీడియోలో మాట్లాడే మాటల పూర్తి Transcript మాత్రం ఇంకా లేదు (ప్రత్యేక Speech Recognition అవసరం).' : 'Full spoken-word audio transcript is not included yet (requires dedicated Speech Recognition).'}</p>
        </div>
      </div>

      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <ScanSearch className="w-4 h-4 text-amber-600" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              {locale === 'te' ? 'విశ్లేషణ ఫలితం (Analysis Report)' : 'Analysis Report'}
            </h3>
          </div>

          {report && (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 cursor-pointer"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-700" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied' : 'Copy'}</span>
              </button>

              {onUsePromptInVideo && (
                <button
                  type="button"
                  onClick={() => onUsePromptInVideo(report.suggestedPrompt)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-950 bg-amber-400 rounded-lg hover:bg-amber-300 cursor-pointer"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{locale === 'te' ? 'వీడియో మేకర్‌కు పంపండి' : 'Use in Video Maker'}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}
        </div>

        {!report ? (
          <div className="p-10 text-center text-slate-500 text-sm">
            {locale === 'te'
              ? 'ఎడమవైపు ఉన్న ఫోటో లేదా వీడియో బటన్ నొక్కి ఆఫ్‌లైన్ విశ్లేషణ ప్రారంభించండి.'
              : 'Upload a photo or video on the left to inspect frames and generate creator insights.'}
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className={`grid gap-3 ${report.frames.length > 1 ? 'grid-cols-3' : 'grid-cols-1 max-w-xs'}`}>
              {report.frames.map((frame, i) => (
                <div key={i} className="rounded-lg overflow-hidden border border-slate-200 bg-slate-950">
                  <img src={frame.dataUrl} alt={frame.timeLabel} className="w-full h-36 object-cover" />
                  <div className="px-2.5 py-1.5 text-[11px] font-mono text-amber-300 flex items-center justify-between">
                    <span>{frame.timeLabel}</span>
                    <span>{frame.brightnessPct}%</span>
                  </div>
                </div>
              ))}
            </div>

            <pre className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 whitespace-pre-wrap leading-relaxed font-sans">
              {report.summaryText}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
