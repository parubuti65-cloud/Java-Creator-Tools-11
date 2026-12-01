import { useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react';
import {
  Download,
  Film,
  ImagePlus,
  Music,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import type { OutputLanguage, UiLocale } from '../data/creatorArchitecture';

interface PromptToVideoViewProps {
  locale: UiLocale;
  initialPrompt?: string | null;
}

type VideoRatio = '16:9' | '9:16';
type VideoTheme = 'cobalt' | 'slate' | 'paper';
type SoundMode = 'chime' | 'beat' | 'custom' | 'silent';
type VfxStyle = 'fire' | 'neon' | 'clean';
type VideoQuality = '1080p' | '720p';

interface VideoScene {
  label: string;
  heading: string;
  caption: string;
}

interface LoadedPhoto {
  id: string;
  name: string;
  url: string;
  img: HTMLImageElement;
}

const THEME_PALETTES: Record<
  VideoTheme,
  { bg: string; card: string; border: string; accent: string; title: string; body: string }
> = {
  cobalt: {
    bg: '#090D16',
    card: '#131B2E',
    border: '#2B3A55',
    accent: '#F59E0B',
    title: '#F8FAFC',
    body: '#E2E8F0',
  },
  slate: {
    bg: '#141418',
    card: '#222229',
    border: '#3F3F46',
    accent: '#14B8A6',
    title: '#FAFAFA',
    body: '#D4D4D8',
  },
  paper: {
    bg: '#F8FAFC',
    card: '#FFFFFF',
    border: '#CBD5E1',
    accent: '#1E40AF',
    title: '#0F172A',
    body: '#334155',
  },
};

function buildOfflineScenesFromPrompt(
  prompt: string,
  language: OutputLanguage
): VideoScene[] {
  const clean = prompt.trim() || 'Code On The Go లో Android App Build చేయడం ఎలా?';
  const rawParts = clean
    .split(/[.!?\n|]+/)
    .map((p) => p.trim())
    .filter((p) => p.length > 0);

  const topic = rawParts[0] || clean;
  const detail1 =
    rawParts[1] ||
    (language === 'en'
      ? 'Start with a crisp 3-second hook and clear visual proof.'
      : 'మొదటి 3 సెకన్లలోనే బలమైన హుక్ మరియు స్పష్టమైన ఉదాహరణ చూపించండి.');
  const detail2 =
    rawParts[2] ||
    (language === 'en'
      ? 'Walk through the exact steps cleanly with on-screen captions.'
      : 'ప్రతి స్టెప్‌ను స్క్రీన్ క్యాప్షన్లతో సులభంగా వివరించండి.');
  const cta =
    language === 'en'
      ? 'Save, share, and subscribe for the next Telugu + English guide!'
      : 'వీడియో నచ్చితే Save & Share చేసి సబ్‌స్క్రైబ్ చేయండి!';

  if (language === 'te') {
    return [
      { label: '01 · హుక్ (0-3s)', heading: topic, caption: 'ఇప్పుడే పూర్తి వివరాలు చూద్దాం!' },
      { label: '02 · అసలు విషయం', heading: 'ముఖ్యమైన స్టెప్ #1', caption: detail1 },
      { label: '03 · ప్రాక్టికల్ గైడ్', heading: 'స్టెప్-బై-స్టెప్ ప్లాన్', caption: detail2 },
      { label: '04 · ముగింపు & CTA', heading: 'తదుపరి యాక్షన్', caption: cta },
    ];
  }
  if (language === 'en') {
    return [
      { label: '01 · HOOK (0-3s)', heading: topic, caption: 'Here is the exact step-by-step breakdown.' },
      { label: '02 · CORE INSIGHT', heading: 'Key Step #1', caption: detail1 },
      { label: '03 · WALKTHROUGH', heading: 'Actionable Flow', caption: detail2 },
      { label: '04 · CALL TO ACTION', heading: 'Next Step', caption: cta },
    ];
  }
  return [
    { label: '01 · HOOK (0-3s)', heading: topic, caption: 'తెలుగు + English పూర్తి గైడ్ (Zero API Key)' },
    { label: '02 · CORE STEP', heading: 'ముఖ్య అంశం / Key Idea', caption: detail1 },
    { label: '03 · DEMO BEAT', heading: 'లైవ్ వర్క్‌ఫ్లో / Walkthrough', caption: detail2 },
    { label: '04 · LOOP & CTA', heading: 'Follow & Share', caption: cta },
  ];
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines.length > 0 ? lines : [''];
}

function renderPromptVideoFrame(
  ctx: CanvasRenderingContext2D,
  scenes: VideoScene[],
  sceneIdx: number,
  progressInScene: number,
  themeKey: VideoTheme,
  ratio: VideoRatio,
  photos: LoadedPhoto[],
  vfxStyle: VfxStyle,
  secondsPerScene: number,
  fullPhotoOnly: boolean
) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  const baseW = ratio === '9:16' ? 720 : 1280;
  const baseH = ratio === '9:16' ? 1280 : 720;
  const uiScale = w / baseW;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const palette = THEME_PALETTES[themeKey];
  const scene = scenes[sceneIdx] || scenes[0];
  const photo = photos.length > 0 ? photos[sceneIdx % photos.length]?.img : undefined;
  const hasPhoto = Boolean(photo && photo.complete && photo.naturalWidth > 0);
  const sceneSeconds = progressInScene * secondsPerScene;

  // Base background
  ctx.fillStyle = palette.bg;
  ctx.fillRect(0, 0, w, h);

  // Beat pulse (120 BPM = 2 beats/sec) & crisp entry punch (no blurry continuous shake)
  const beatPhase = (sceneSeconds * 2) % 1;
  const beatKick = vfxStyle === 'clean' ? 0 : Math.exp(-beatPhase * 7.5);
  const cutFlash = vfxStyle === 'clean' ? 0 : Math.max(0, 1 - progressInScene / 0.14);
  const shakeAmp = vfxStyle === 'clean' ? 0 : (progressInScene < 0.12 ? cutFlash * 7 : 0);
  const shakeX = Math.sin(progressInScene * 85 + sceneIdx * 3) * shakeAmp;
  const shakeY = Math.cos(progressInScene * 74 + sceneIdx * 5) * (shakeAmp * 0.7);

  // Draw photo directly at native 1080p/720p resolution for razor-sharp clarity
  if (hasPhoto && photo) {
    const scale = Math.max(w / photo.naturalWidth, h / photo.naturalHeight);
    const zoomDir = sceneIdx % 2 === 0 ? 1 : -1;
    const baseZoom = zoomDir > 0 ? 1.01 + 0.09 * progressInScene : 1.10 - 0.08 * progressInScene;
    const kenBurnsZoom = baseZoom + beatKick * 0.015;
    const drawW = photo.naturalWidth * scale * kenBurnsZoom;
    const drawH = photo.naturalHeight * scale * kenBurnsZoom;
    const panX = (w - drawW) * 0.5 + (progressInScene - 0.5) * 24 * uiScale * zoomDir + shakeX * uiScale;
    const panY = (h - drawH) * 0.5 + (progressInScene - 0.5) * 12 * uiScale + shakeY * uiScale;
    ctx.drawImage(photo, panX, panY, drawW, drawH);

    // Keep subject/photo crystal clear in the center; apply scrim only near bottom edge/card
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    if (fullPhotoOnly) {
      grad.addColorStop(0, 'rgba(9, 13, 22, 0.16)');
      grad.addColorStop(0.25, 'rgba(9, 13, 22, 0)');
      grad.addColorStop(0.75, 'rgba(9, 13, 22, 0)');
      grad.addColorStop(1, 'rgba(9, 13, 22, 0.44)');
    } else {
      grad.addColorStop(0, 'rgba(9, 13, 22, 0.14)');
      grad.addColorStop(0.45, 'rgba(9, 13, 22, 0)');
      grad.addColorStop(1, 'rgba(9, 13, 22, 0.86)');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
  } else if (vfxStyle !== 'clean') {
    // Ambient radial spotlight behind text when no photo is uploaded
    const spot = ctx.createRadialGradient(w * 0.5, h * 0.35, 30 * uiScale, w * 0.5, h * 0.45, w * 0.72);
    spot.addColorStop(
      0,
      vfxStyle === 'fire' ? 'rgba(249, 115, 22, 0.24)' : 'rgba(56, 189, 248, 0.22)'
    );
    spot.addColorStop(1, 'rgba(9, 13, 22, 0)');
    ctx.fillStyle = spot;
    ctx.fillRect(0, 0, w, h);
  }

  ctx.save();
  ctx.scale(uiScale, uiScale);
  const lw = baseW;
  const lh = baseH;

  // Fire / Neon glow & rising particles VFX
  if (vfxStyle !== 'clean') {
    const isFire = vfxStyle === 'fire';
    const glowHeight = lh * 0.36;
    const fireGlow = ctx.createLinearGradient(0, lh - glowHeight, 0, lh);
    fireGlow.addColorStop(0, 'rgba(0,0,0,0)');
    fireGlow.addColorStop(
      1,
      isFire
        ? `rgba(249, 115, 22, ${0.18 + beatKick * 0.16})`
        : `rgba(14, 165, 233, ${0.16 + beatKick * 0.14})`
    );
    ctx.fillStyle = fireGlow;
    ctx.fillRect(0, lh - glowHeight, lw, glowHeight);

    // Deterministic rising glowing sparks / embers
    const sparkCount = 26;
    for (let i = 0; i < sparkCount; i++) {
      const seed = (i * 137.5 + sceneIdx * 53.1) % 100;
      const life = ((progressInScene * (1.15 + (i % 4) * 0.28)) + seed / 100) % 1;
      const px = ((seed / 100) * lw + Math.sin(life * 8 + i) * 28 + lw) % lw;
      const py = lh - life * (lh * 0.88);
      const radius = 2 + (i % 4) * 1.4 + beatKick * 1.4;
      const alpha = Math.sin(life * Math.PI) * 0.85;
      ctx.fillStyle = isFire
        ? i % 3 === 0
          ? `rgba(253, 224, 71, ${alpha})`
          : `rgba(251, 146, 60, ${alpha})`
        : i % 2 === 0
          ? `rgba(56, 189, 248, ${alpha})`
          : `rgba(245, 158, 11, ${alpha})`;
      ctx.beginPath();
      ctx.arc(px, py, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    // Anamorphic light sweep across scene entry
    if (progressInScene < 0.45) {
      const sweepX = (progressInScene / 0.45) * (lw + 300) - 150;
      const sweep = ctx.createLinearGradient(sweepX - 90, 0, sweepX + 90, lh);
      sweep.addColorStop(0, 'rgba(255,255,255,0)');
      sweep.addColorStop(0.5, isFire ? 'rgba(251,191,36,0.16)' : 'rgba(56,189,248,0.16)');
      sweep.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sweep;
      ctx.fillRect(0, 0, lw, lh);
    }
  }

  // Top accent bar + RS RIYA watermark pill
  ctx.fillStyle = palette.accent;
  ctx.fillRect(0, 0, lw, 10);

  ctx.fillStyle = 'rgba(9, 13, 22, 0.68)';
  ctx.strokeStyle = 'rgba(245, 158, 11, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(ratio === '9:16' ? 40 : 56, 28, 168, 34, 17);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FBBF24';
  ctx.font = 'bold 16px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('RS RIYA · PRO', ratio === '9:16' ? 60 : 76, 51);

  const pad = ratio === '9:16' ? 42 : 64;

  if (!fullPhotoOnly || !hasPhoto) {
    const cardX = pad + shakeX * 0.35;
    const cardY =
      (hasPhoto
        ? ratio === '9:16'
          ? Math.round(lh * 0.58)
          : Math.round(lh * 0.52)
        : ratio === '9:16'
          ? 150
          : 100) +
      shakeY * 0.35;
    const cardW = lw - pad * 2;
    const cardH = lh - cardY - (ratio === '9:16' ? 140 : 102);

    // Slide card surface
    ctx.fillStyle = hasPhoto ? 'rgba(9, 13, 22, 0.80)' : palette.card;
    ctx.strokeStyle =
      vfxStyle === 'fire'
        ? 'rgba(245, 158, 11, 0.55)'
        : vfxStyle === 'neon'
          ? 'rgba(56, 189, 248, 0.55)'
          : hasPhoto
            ? 'rgba(148, 163, 184, 0.35)'
            : palette.border;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cardX, cardY, cardW, cardH, 20);
    ctx.fill();
    ctx.stroke();

    // Top label inside card
    ctx.fillStyle = hasPhoto || vfxStyle !== 'clean' ? '#FBBF24' : palette.accent;
    ctx.font = `bold ${ratio === '9:16' ? 21 : 19}px "JetBrains Mono", "Noto Sans Telugu", monospace`;
    ctx.fillText(scene.label, cardX + 32, cardY + 48);

    // Scene counter on right
    ctx.fillStyle = hasPhoto ? '#CBD5E1' : palette.body;
    ctx.font = `600 ${ratio === '9:16' ? 17 : 16}px "JetBrains Mono", monospace`;
    ctx.fillText(`0${sceneIdx + 1} / 0${scenes.length}`, cardX + cardW - 112, cardY + 48);

    const ease = Math.min(1, progressInScene / 0.24);
    const slideOffset = (1 - ease) * 20;

    ctx.save();
    ctx.globalAlpha = Math.max(0.25, ease);

    // Heading
    ctx.fillStyle = hasPhoto ? '#F8FAFC' : palette.title;
    const headingFontSize = hasPhoto ? (ratio === '9:16' ? 30 : 32) : ratio === '9:16' ? 38 : 42;
    ctx.font = `bold ${headingFontSize}px "Plus Jakarta Sans", "Noto Sans Telugu", sans-serif`;
    const headingLines = wrapText(ctx, scene.heading, cardW - 64);
    let y = cardY + (hasPhoto ? 100 : ratio === '9:16' ? 146 : 132) + slideOffset;
    headingLines.slice(0, hasPhoto ? 2 : 4).forEach((line) => {
      ctx.fillText(line, cardX + 32, y);
      y += headingFontSize * 1.24;
    });

    // Hairline divider
    y += 8;
    ctx.strokeStyle = hasPhoto ? 'rgba(245, 158, 11, 0.32)' : palette.border;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(cardX + 32, y);
    ctx.lineTo(cardX + cardW - 32, y);
    ctx.stroke();

    // Caption body
    y += 34;
    ctx.fillStyle = hasPhoto ? '#E2E8F0' : palette.body;
    const bodyFontSize = hasPhoto ? (ratio === '9:16' ? 23 : 22) : 27;
    ctx.font = `500 ${bodyFontSize}px "DM Sans", "Noto Sans Telugu", sans-serif`;
    const bodyLines = wrapText(ctx, scene.caption, cardW - 64);
    bodyLines.slice(0, hasPhoto ? 3 : 5).forEach((line) => {
      ctx.fillText(line, cardX + 32, y);
      y += bodyFontSize * 1.34;
    });

    ctx.restore();
  }

  // Cut flash overlay at scene entry
  if (cutFlash > 0.01) {
    ctx.fillStyle =
      vfxStyle === 'fire'
        ? `rgba(253, 224, 71, ${cutFlash * 0.30})`
        : `rgba(255, 255, 255, ${cutFlash * 0.25})`;
    ctx.fillRect(0, 0, lw, lh);
  }

  // Bottom progress bar
  const barY = lh - (ratio === '9:16' ? 80 : 56);
  ctx.fillStyle = hasPhoto ? 'rgba(51, 65, 85, 0.85)' : palette.border;
  ctx.beginPath();
  ctx.roundRect(pad, barY, lw - pad * 2, 10, 5);
  ctx.fill();

  const totalFraction = (sceneIdx + progressInScene) / scenes.length;
  ctx.fillStyle = palette.accent;
  ctx.beginPath();
  ctx.roundRect(pad, barY, Math.max(16, (lw - pad * 2) * totalFraction), 10, 5);
  ctx.fill();
  ctx.restore();
}

function scheduleSynthAudioTrack(
  audioCtx: AudioContext,
  targetNode: AudioNode,
  sceneCount: number,
  secondsPerScene: number,
  soundMode: SoundMode
) {
  if (soundMode === 'silent') return;
  const now = audioCtx.currentTime + 0.03;
  const rootFreqs = [130.81, 98.0, 110.0, 87.31]; // Deep cinematic bass roots
  const padFreqs = [261.63, 196.0, 220.0, 174.61];
  const chimeFreqs = [523.25, 587.33, 659.25, 783.99];

  for (let s = 0; s < sceneCount; s++) {
    const start = now + s * secondsPerScene;
    const dur = secondsPerScene;

    // Cinematic sub-pad + fifth harmonic
    const padOsc = audioCtx.createOscillator();
    const padGain = audioCtx.createGain();
    padOsc.type = soundMode === 'beat' ? 'triangle' : 'sine';
    padOsc.frequency.setValueAtTime(padFreqs[s % padFreqs.length], start);
    padGain.gain.setValueAtTime(0.001, start);
    padGain.gain.linearRampToValueAtTime(0.12, start + 0.14);
    padGain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    padOsc.connect(padGain);
    padGain.connect(targetNode);
    padOsc.start(start);
    padOsc.stop(start + dur + 0.05);

    // Sub-bass cinematic impact boom on cut
    const boomOsc = audioCtx.createOscillator();
    const boomGain = audioCtx.createGain();
    boomOsc.type = 'sine';
    boomOsc.frequency.setValueAtTime(rootFreqs[s % rootFreqs.length] * 1.35, start);
    boomOsc.frequency.exponentialRampToValueAtTime(46, start + 0.42);
    boomGain.gain.setValueAtTime(soundMode === 'beat' ? 0.28 : 0.18, start);
    boomGain.gain.exponentialRampToValueAtTime(0.001, start + 0.48);
    boomOsc.connect(boomGain);
    boomGain.connect(targetNode);
    boomOsc.start(start);
    boomOsc.stop(start + 0.5);

    // Transition chime shimmer
    const chimeOsc = audioCtx.createOscillator();
    const chimeGain = audioCtx.createGain();
    chimeOsc.type = 'triangle';
    chimeOsc.frequency.setValueAtTime(chimeFreqs[s % chimeFreqs.length], start);
    chimeGain.gain.setValueAtTime(0.14, start);
    chimeGain.gain.exponentialRampToValueAtTime(0.001, start + 0.75);
    chimeOsc.connect(chimeGain);
    chimeGain.connect(targetNode);
    chimeOsc.start(start);
    chimeOsc.stop(start + 0.8);

    // Punchy 120 BPM Creator Beat (Kick + Snare snap)
    if (soundMode === 'beat') {
      const beatsInScene = Math.floor(dur * 2);
      for (let b = 0; b < beatsInScene; b++) {
        const beatTime = start + b * 0.5;
        const kickOsc = audioCtx.createOscillator();
        const kickGain = audioCtx.createGain();
        kickOsc.type = 'sine';
        kickOsc.frequency.setValueAtTime(145, beatTime);
        kickOsc.frequency.exponentialRampToValueAtTime(44, beatTime + 0.13);
        kickGain.gain.setValueAtTime(0.32, beatTime);
        kickGain.gain.exponentialRampToValueAtTime(0.001, beatTime + 0.17);
        kickOsc.connect(kickGain);
        kickGain.connect(targetNode);
        kickOsc.start(beatTime);
        kickOsc.stop(beatTime + 0.19);

        // Snare / accent on off-beat
        if (b % 2 === 1) {
          const snapOsc = audioCtx.createOscillator();
          const snapGain = audioCtx.createGain();
          snapOsc.type = 'sawtooth';
          snapOsc.frequency.setValueAtTime(280, beatTime);
          snapOsc.frequency.exponentialRampToValueAtTime(95, beatTime + 0.08);
          snapGain.gain.setValueAtTime(0.11, beatTime);
          snapGain.gain.exponentialRampToValueAtTime(0.001, beatTime + 0.1);
          snapOsc.connect(snapGain);
          snapGain.connect(targetNode);
          snapOsc.start(beatTime);
          snapOsc.stop(beatTime + 0.11);
        }
      }
    }
  }
}

export function PromptToVideoView({ locale, initialPrompt }: PromptToVideoViewProps) {
  const [language, setLanguage] = useState<OutputLanguage>('bilingual');
  const [prompt, setPrompt] = useState(
    initialPrompt ||
      'ఫోన్‌లోనే Android App Build చేయడం ఎలా? ముందుగా ZIP extract చేయండి. Code On The Go లో Run నొక్కి APK ఇన్‌స్టాల్ చేయండి.'
  );
  useEffect(() => {
    if (initialPrompt && initialPrompt.trim().length > 0) {
      setPrompt(initialPrompt);
      setScenes(buildOfflineScenesFromPrompt(initialPrompt, language));
      setSceneIdx(0);
    }
  }, [initialPrompt, language]);
  const [ratio, setRatio] = useState<VideoRatio>('16:9');
  const [theme, setTheme] = useState<VideoTheme>('cobalt');
  const [vfxStyle, setVfxStyle] = useState<VfxStyle>('fire');
  const [fullPhotoOnly, setFullPhotoOnly] = useState<boolean>(false);
  const [quality, setQuality] = useState<VideoQuality>('1080p');
  const [soundMode, setSoundMode] = useState<SoundMode>('beat');
  const [customAudio, setCustomAudio] = useState<{ name: string; buffer: AudioBuffer } | null>(null);
  const [previewAudioOn, setPreviewAudioOn] = useState<boolean>(false);
  const [secondsPerScene, setSecondsPerScene] = useState<number>(3);
  const [photos, setPhotos] = useState<LoadedPhoto[]>([]);
  const [scenes, setScenes] = useState<VideoScene[]>(() =>
    buildOfflineScenesFromPrompt(
      'ఫోన్‌లోనే Android App Build చేయడం ఎలా? ముందుగా ZIP extract చేయండి. Code On The Go లో Run నొక్కి APK ఇన్‌స్టాల్ చేయండి.',
      'bilingual'
    )
  );

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);

  const canvasDimensions = useMemo(() => {
    if (quality === '1080p') {
      return ratio === '9:16' ? { w: 1080, h: 1920 } : { w: 1920, h: 1080 };
    }
    return ratio === '9:16' ? { w: 720, h: 1280 } : { w: 1280, h: 720 };
  }, [ratio, quality]);

  useEffect(() => {
    return () => {
      photos.forEach((p) => URL.revokeObjectURL(p.url));
    };
  }, [photos]);

  useEffect(() => {
    if (!isPlaying || isExporting) {
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        renderPromptVideoFrame(
          ctx,
          scenes,
          sceneIdx,
          0.95,
          theme,
          ratio,
          photos,
          vfxStyle,
          secondsPerScene,
          fullPhotoOnly
        );
      }
      return;
    }

    let rafId = 0;
    let start = performance.now();
    const durationMs = secondsPerScene * 1000;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(1, elapsed / durationMs);
      const ctx = canvasRef.current?.getContext('2d');
      if (ctx) {
        renderPromptVideoFrame(
          ctx,
          scenes,
          sceneIdx,
          progress,
          theme,
          ratio,
          photos,
          vfxStyle,
          secondsPerScene,
          fullPhotoOnly
        );
      }

      if (elapsed >= durationMs) {
        start = now;
        setSceneIdx((prev) => (prev + 1) % scenes.length);
      } else {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isPlaying, isExporting, sceneIdx, scenes, secondsPerScene, theme, ratio, photos, vfxStyle, fullPhotoOnly]);

  // Play synth or custom MP3 preview when preview audio is enabled
  useEffect(() => {
    if (!previewAudioOn || !isPlaying || isExporting || soundMode === 'silent') return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    if (soundMode === 'custom' && customAudio) {
      const src = ctx.createBufferSource();
      src.buffer = customAudio.buffer;
      src.loop = true;
      const offsetSec = (sceneIdx * secondsPerScene) % Math.max(0.5, customAudio.buffer.duration);
      src.connect(ctx.destination);
      src.start(ctx.currentTime + 0.02, offsetSec, secondsPerScene);
    } else {
      scheduleSynthAudioTrack(ctx, ctx.destination, 1, secondsPerScene, soundMode === 'custom' ? 'beat' : soundMode);
    }
    const timer = window.setTimeout(() => {
      ctx.close().catch(() => {});
    }, secondsPerScene * 1000);

    return () => {
      window.clearTimeout(timer);
      ctx.close().catch(() => {});
    };
  }, [previewAudioOn, isPlaying, isExporting, sceneIdx, secondsPerScene, soundMode, customAudio]);

  const handlePhotoUpload = (ev: ChangeEvent<HTMLInputElement>) => {
    const fileList = ev.target.files;
    if (!fileList || fileList.length === 0) return;

    const picked = Array.from(fileList).slice(0, 4);
    const nextPhotos: LoadedPhoto[] = [];

    picked.forEach((file, idx) => {
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        setPhotos((curr) => [...curr]);
      };
      img.src = url;
      nextPhotos.push({
        id: `${Date.now()}_${idx}`,
        name: file.name,
        url,
        img,
      });
    });

    setPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return nextPhotos;
    });
    setExportStatus(
      locale === 'te'
        ? `${nextPhotos.length} ఫోటో(లు) వీడియోకి జత చేయబడ్డాయి!`
        : `${nextPhotos.length} photo(s) added with Ken Burns zoom!`
    );
    ev.target.value = '';
  };

  const handleClearPhotos = () => {
    setPhotos((prev) => {
      prev.forEach((p) => URL.revokeObjectURL(p.url));
      return [];
    });
  };

  const handleAudioUpload = async (ev: ChangeEvent<HTMLInputElement>) => {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) throw new Error('AudioContext unsupported');
      const ctx = new AudioCtx();
      const arrayBuf = await file.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arrayBuf);
      ctx.close().catch(() => {});
      setCustomAudio({ name: file.name, buffer: decoded });
      setSoundMode('custom');
      setExportStatus(
        locale === 'te'
          ? `సొంత పాట (${file.name}) జత చేయబడింది!`
          : `Custom audio (${file.name}) attached!`
      );
    } catch {
      setExportStatus(
        locale === 'te'
          ? 'ఈ ఆడియో ఫైల్ డీకోడ్ కాలేదు — MP3 లేదా WAV ఎంచుకోండి.'
          : 'Could not decode that audio file — please choose MP3 or WAV.'
      );
    }
  };

  const handleBuildScenesFromPrompt = () => {
    const next = buildOfflineScenesFromPrompt(prompt, language);
    setScenes(next);
    setSceneIdx(0);
    setIsPlaying(true);
    setExportStatus(
      locale === 'te'
        ? 'API Key లేకుండానే ప్రాంప్ట్ నుండి 4 వీడియో సీన్లు తయారయ్యాయి!'
        : '4 video scenes generated offline from your prompt (no API key used).'
    );
  };

  const handleUpdateScene = (index: number, field: 'heading' | 'caption', value: string) => {
    setScenes((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
  };

  const handleExportWebm = async () => {
    const canvas = canvasRef.current;
    if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) {
      setExportStatus(
        locale === 'te'
          ? 'ఈ బ్రౌజర్‌లో వీడియో ఎక్స్‌పోర్ట్ సపోర్ట్ లేదు — Chrome లేదా Edge వాడండి.'
          : 'MediaRecorder video export is unsupported in this browser — try Chrome or Edge.'
      );
      return;
    }

    setIsExporting(true);
    setIsPlaying(false);
    const totalSeconds = scenes.length * secondsPerScene;
    setExportStatus(
      locale === 'te'
        ? `సౌండ్ + ఫోటోలతో ${totalSeconds}s వీడియో (.webm) రెడీ అవుతోంది...`
        : `Rendering ${totalSeconds}s offline video with sound (.webm)...`
    );

    const videoStream = canvas.captureStream(30);
    let audioCtx: AudioContext | null = null;
    let combinedStream: MediaStream = videoStream;

    if (soundMode !== 'silent') {
      try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (AudioCtx) {
          audioCtx = new AudioCtx();
          await audioCtx.resume();
          const dest = audioCtx.createMediaStreamDestination();
          if (soundMode === 'custom' && customAudio) {
            const src = audioCtx.createBufferSource();
            src.buffer = customAudio.buffer;
            src.loop = true;
            const gain = audioCtx.createGain();
            gain.gain.setValueAtTime(0.95, audioCtx.currentTime);
            src.connect(gain);
            gain.connect(dest);
            src.start(audioCtx.currentTime + 0.02);
            src.stop(audioCtx.currentTime + totalSeconds + 0.1);
          } else {
            scheduleSynthAudioTrack(audioCtx, dest, scenes.length, secondsPerScene, soundMode === 'custom' ? 'beat' : soundMode);
          }
          combinedStream = new MediaStream([
            ...videoStream.getVideoTracks(),
            ...dest.stream.getAudioTracks(),
          ]);
        }
      } catch {
        combinedStream = videoStream;
      }
    }

    const preferredMimes = [
      'video/webm;codecs=vp9,opus',
      'video/webm;codecs=vp8,opus',
      'video/webm;codecs=vp9',
      'video/webm',
    ];
    const mimeType = preferredMimes.find((m) => MediaRecorder.isTypeSupported(m)) || 'video/webm';

    const recorder = new MediaRecorder(combinedStream, {
      mimeType,
      videoBitsPerSecond: quality === '1080p' ? 12_000_000 : 6_000_000,
      audioBitsPerSecond: 192_000,
    });
    const chunks: BlobPart[] = [];

    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    recorder.onstop = () => {
      if (audioCtx) {
        audioCtx.close().catch(() => {});
      }
      const blob = new Blob(chunks, { type: 'video/webm' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `CreatorVideo-${ratio === '9:16' ? 'Shorts' : 'YouTube'}.webm`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setIsExporting(false);
      setIsPlaying(true);
      setExportStatus(
        locale === 'te'
          ? `సౌండ్ తో కూడిన వీడియో డౌన్‌లోడ్ అయింది (${a.download})!`
          : `Downloaded ${a.download} (${soundMode === 'silent' ? 'Silent' : 'With Audio'})!`
      );
    };

    recorder.start();
    const ctx = canvas.getContext('2d');
    const msPerScene = secondsPerScene * 1000;
    const totalMs = msPerScene * scenes.length;
    const recStart = performance.now();
    let lastReportedPct = -5;

    const step = (now: number) => {
      const elapsed = now - recStart;
      if (elapsed >= totalMs) {
        recorder.stop();
        return;
      }
      const idx = Math.min(scenes.length - 1, Math.floor(elapsed / msPerScene));
      const prog = (elapsed % msPerScene) / msPerScene;
      const pct = Math.min(99, Math.round((elapsed / totalMs) * 100));
      setSceneIdx(idx);
      if (pct >= lastReportedPct + 5) {
        lastReportedPct = pct;
        setExportStatus(
          locale === 'te'
            ? `సౌండ్ + ఫోటోలతో ${totalSeconds}s వీడియో తయారవుతోంది (${pct}%)...`
            : `Rendering ${totalSeconds}s video (${pct}%)...`
        );
      }
      if (ctx) {
        renderPromptVideoFrame(
          ctx,
          scenes,
          idx,
          prog,
          theme,
          ratio,
          photos,
          vfxStyle,
          secondsPerScene,
          fullPhotoOnly
        );
      }
      requestAnimationFrame(step);
    };

    requestAnimationFrame(step);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Prompt, Photos & Sound Controls */}
      <div className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-5 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-slate-900">
            {locale === 'te'
              ? 'Prompt & Photo to Video (API Key లేకుండా)'
              : 'Offline Prompt & Photo to Video (No API Key)'}
          </h2>
          <p className="mt-1 text-xs text-slate-600 leading-relaxed">
            {locale === 'te'
              ? 'ఫోటోలు + సౌండ్ + తెలుగు/ఇంగ్లీష్ ప్రాంప్ట్ కలిపి ఎలాంటి API Key లేకుండానే నేరుగా వీడియో (.webm / Android MP4) తయారు చేయండి.'
              : 'Combine 1-4 photos, synthesized music/beats, and Telugu or English captions into a downloadable video with zero API keys.'}
          </p>
        </div>

        {/* Photo Upload (Photo-to-Video) */}
        <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-800">
              {locale === 'te' ? 'ఫోటోలు ఎంచుకోండి (Photo to Video)' : 'Photos (1-4 Slideshow + Zoom)'}
            </span>
            {photos.length > 0 && (
              <button
                type="button"
                onClick={handleClearPhotos}
                className="inline-flex items-center gap-1 text-xs font-medium text-red-700 hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>{locale === 'te' ? 'తొలగించు' : 'Clear'}</span>
              </button>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={handlePhotoUpload}
            className="hidden"
          />

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-blue-900 bg-white border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
          >
            <ImagePlus className="w-4 h-4" aria-hidden="true" />
            <span>
              {photos.length > 0
                ? locale === 'te'
                  ? `${photos.length} ఫోటోలు ఉన్నాయి — మార్చండి`
                  : `${photos.length} Photo(s) Ready — Change`
                : locale === 'te'
                  ? 'గ్యాలరీ నుండి 1-4 ఫోటోలు ఎంచుకోండి'
                  : 'Upload 1-4 Photos from Device'}
            </span>
          </button>

          {photos.length > 0 && (
            <div className="grid grid-cols-4 gap-2 pt-1">
              {photos.map((p, idx) => (
                <div key={p.id} className="relative rounded-md overflow-hidden border border-slate-200 aspect-square bg-slate-900">
                  <img src={p.url} alt={`Scene ${idx + 1}`} className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {locale === 'te' ? 'మీ వీడియో ప్రాంప్ట్ (Prompt)' : 'Your Video Prompt'}
          </label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Write 2-4 sentences in Telugu or English..."
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-700"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {locale === 'te' ? 'వీడియో ఫార్మాట్' : 'Aspect Ratio'}
            </label>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(['16:9', '9:16'] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRatio(r)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                    ratio === r ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {r === '16:9' ? '16:9 YT' : '9:16 Shorts'}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {locale === 'te' ? 'సౌండ్ / మ్యూజిక్' : 'Sound Track'}
            </label>
            <select
              value={soundMode}
              onChange={(e) => setSoundMode(e.target.value as SoundMode)}
              className="w-full px-3 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              <option value="beat">Creator Beat (120 BPM)</option>
              <option value="chime">Ambient Music</option>
              <option value="custom">Custom MP3 / Song</option>
              <option value="silent">Silent (No Audio)</option>
            </select>
          </div>
        </div>

        {/* Custom MP3 / Audio Upload */}
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg flex flex-wrap items-center justify-between gap-2">
          <input
            ref={audioInputRef}
            type="file"
            accept="audio/*"
            onChange={handleAudioUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => audioInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-900 bg-white border border-slate-300 rounded-md hover:bg-slate-100 cursor-pointer"
          >
            <Music className="w-3.5 h-3.5 text-amber-600" />
            <span>
              {customAudio
                ? `${customAudio.name.slice(0, 22)}${customAudio.name.length > 22 ? '...' : ''}`
                : locale === 'te'
                  ? 'సొంత MP3 పాట అప్‌లోడ్ చేయండి'
                  : 'Upload Custom MP3 / Audio'}
            </span>
          </button>
          {customAudio && (
            <button
              type="button"
              onClick={() => {
                setCustomAudio(null);
                if (soundMode === 'custom') setSoundMode('beat');
              }}
              className="text-xs font-medium text-red-700 hover:underline cursor-pointer"
            >
              {locale === 'te' ? 'తొలగించు' : 'Remove'}
            </button>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1.5">
            {locale === 'te' ? 'సినిమాటిక్ VFX & లేఅవుట్' : 'Cinematic VFX & Photo Mode'}
          </label>
          <div className="grid grid-cols-3 gap-1.5 p-1 bg-slate-100 rounded-lg">
            {([
              { id: 'fire', label: locale === 'te' ? 'Fire + Shake' : 'Fire & Glow' },
              { id: 'neon', label: locale === 'te' ? 'Beat Neon' : 'Beat Neon' },
              { id: 'clean', label: locale === 'te' ? 'Clean Studio' : 'Clean Studio' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setVfxStyle(item.id)}
                className={`py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer transition-colors ${
                  vfxStyle === item.id
                    ? 'bg-slate-950 text-amber-400 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setFullPhotoOnly(false)}
              className={`py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                !fullPhotoOnly ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? 'టెక్స్ట్ + ఫోటో కార్డ్' : 'Show Captions'}
            </button>
            <button
              type="button"
              onClick={() => setFullPhotoOnly(true)}
              className={`py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                fullPhotoOnly ? 'bg-slate-950 text-amber-400 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? 'Full Photo VFX (టెక్స్ట్ వద్దు)' : 'Full Photo Only'}
            </button>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => setQuality('1080p')}
              className={`py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                quality === '1080p' ? 'bg-slate-950 text-amber-400 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? '1080p Full HD (అధిక క్లారిటీ)' : '1080p Full HD (Ultra Clear)'}
            </button>
            <button
              type="button"
              onClick={() => setQuality('720p')}
              className={`py-1.5 px-2 text-xs font-semibold rounded-md cursor-pointer ${
                quality === '720p' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              {locale === 'te' ? '720p HD (ఫాస్ట్)' : '720p HD (Fast)'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {locale === 'te' ? 'భాష' : 'Language'}
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value as OutputLanguage)}
              className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              <option value="bilingual">TE + EN</option>
              <option value="te">తెలుగు</option>
              <option value="en">English</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {locale === 'te' ? 'థీమ్' : 'Theme'}
            </label>
            <select
              value={theme}
              onChange={(e) => setTheme(e.target.value as VideoTheme)}
              className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg"
            >
              <option value="cobalt">Obsidian Gold</option>
              <option value="slate">Charcoal</option>
              <option value="paper">Daylight</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1.5">
              {locale === 'te' ? 'సమయం' : 'Duration'}
            </label>
            <select
              value={secondsPerScene}
              onChange={(e) => setSecondsPerScene(Number(e.target.value))}
              className="w-full px-2.5 py-2 text-xs font-medium bg-white border border-slate-300 rounded-lg tabular-nums"
            >
              <option value={2}>8s (2s/scene)</option>
              <option value={3}>12s (3s/scene)</option>
              <option value={5}>20s (5s/scene)</option>
              <option value={7.5}>30s (Short)</option>
              <option value={15}>60s (Full Short)</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={handleBuildScenesFromPrompt}
          disabled={isExporting}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>
            {locale === 'te'
              ? 'ప్రాంప్ట్ & ఫోటో సీన్లు తయారు చేయండి'
              : 'Generate Video Scenes (Offline)'}
          </span>
        </button>

        {/* Editable Scene Cards */}
        <div className="pt-2 border-t border-slate-200 space-y-3">
          <div className="text-xs font-semibold text-slate-700">
            {locale === 'te' ? 'సీన్ టెక్స్ట్ ఎడిట్ (ఐచ్ఛికం)' : 'Edit Scene Captions'}
          </div>
          {scenes.map((scene, idx) => (
            <div key={scene.label} className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
              <div className="text-[11px] font-mono font-semibold text-blue-800">{scene.label}</div>
              <input
                type="text"
                value={scene.heading}
                onChange={(e) => handleUpdateScene(idx, 'heading', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs font-semibold bg-white border border-slate-200 rounded"
              />
              <input
                type="text"
                value={scene.caption}
                onChange={(e) => handleUpdateScene(idx, 'caption', e.target.value)}
                className="w-full px-2.5 py-1.5 text-xs bg-white border border-slate-200 rounded"
              />
            </div>
          ))}
        </div>
      </div>

      {/* Right: Live Video Preview & WebM Export */}
      <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Film className="w-4 h-4 text-blue-800" aria-hidden="true" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              {locale === 'te' ? 'లైవ్ వీడియో ప్రివ్యూ (సౌండ్ + ఫోటోలు)' : 'Live Preview & Export (Sound + Photos)'}
            </h3>
          </div>

          <button
            type="button"
            onClick={handleExportWebm}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-800 rounded-lg hover:bg-blue-900 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              {isExporting
                ? locale === 'te'
                  ? 'వీడియో తయారవుతోంది...'
                  : 'Rendering Video...'
                : locale === 'te'
                  ? 'వీడియో డౌన్‌లోడ్ (.webm)'
                  : 'Download Video (.webm)'}
            </span>
          </button>
        </div>

        {exportStatus && (
          <div className="px-5 py-2.5 bg-blue-50 border-b border-blue-200 text-xs font-medium text-blue-900">
            {exportStatus}
          </div>
        )}

        <div className="p-5 bg-slate-100 flex justify-center">
          <canvas
            ref={canvasRef}
            width={canvasDimensions.w}
            height={canvasDimensions.h}
            className={`rounded-lg border border-slate-300 bg-slate-950 ${
              ratio === '9:16' ? 'max-h-[540px] w-auto aspect-[9/16]' : 'w-full aspect-[16/9]'
            }`}
          />
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPlaying((p) => !p)}
              disabled={isExporting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 cursor-pointer"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pause' : 'Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => setPreviewAudioOn((v) => !v)}
              disabled={isExporting || soundMode === 'silent'}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border rounded-lg cursor-pointer ${
                previewAudioOn && soundMode !== 'silent'
                  ? 'bg-blue-50 border-blue-200 text-blue-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
              title="Toggle live preview sound"
            >
              {previewAudioOn && soundMode !== 'silent' ? (
                <Volume2 className="w-3.5 h-3.5" />
              ) : (
                <VolumeX className="w-3.5 h-3.5" />
              )}
              <span>{previewAudioOn ? 'Sound On' : 'Preview Sound'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSceneIdx(0);
                setIsPlaying(true);
              }}
              disabled={isExporting}
              className="p-2 text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
              aria-label="Restart video"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {scenes.map((s, idx) => (
              <button
                key={s.label}
                type="button"
                disabled={isExporting}
                onClick={() => {
                  setIsPlaying(false);
                  setSceneIdx(idx);
                }}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  sceneIdx === idx ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                }`}
              >
                0{idx + 1}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
