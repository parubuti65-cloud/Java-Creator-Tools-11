import 'dotenv/config';
import express from 'express';
import type { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

interface ToolRunBody {
  toolId: string;
  language: 'en' | 'te' | 'bilingual';
  skills?: Array<{ id: string; nameEn: string; directive: string }>;
  inputs: Record<string, string>;
}

function getLanguageInstruction(lang: 'en' | 'te' | 'bilingual'): string {
  if (lang === 'te') {
    return 'Write the entire output in natural, engaging spoken Telugu script (తెలుగు) suitable for YouTube creators, keeping essential technical/YouTube terms clear.';
  }
  if (lang === 'bilingual') {
    return 'Write the output bilingually in Telugu (తెలుగు) and English side-by-side or section-by-section (natural Tenglish / Telugu + clear English) so creators can present in Telugu while keeping English SEO clarity.';
  }
  return 'Write the entire output in crisp, high-retention creator English.';
}

function buildToolPrompt(body: ToolRunBody): { systemInstruction: string; userPrompt: string } {
  const langRule = getLanguageInstruction(body.language);
  const activeSkills = (body.skills || [])
    .map((s) => `- ${s.nameEn}: ${s.directive}`)
    .join('\n');

  const skillSection = activeSkills
    ? `\nApply these selected Creator Skills rigorously:\n${activeSkills}`
    : '';

  const inp = body.inputs || {};

  switch (body.toolId) {
    case 'script_writer':
      return {
        systemInstruction: `You are an expert YouTube Script Architect (Java ScriptWriterTool engine). ${langRule}${skillSection}\nFormat with clear headings: Hook (0-15s), Pattern Interrupt & Intro, Core Story/Teaching Beats, Retention Bridge, and Call-To-Action. Do not use markdown code fences around the whole output.`,
        userPrompt: `Topic: ${inp.topic || 'Tech Tutorial'}\nAudience / Niche: ${inp.niche || 'General Creators'}\nTarget Duration: ${inp.duration || '8 minutes'}\nTone: ${inp.tone || 'Energetic & Practical'}\nKey Points to Cover: ${inp.notes || 'Cover practical steps and real examples.'}`,
      };

    case 'seo_title':
      return {
        systemInstruction: `You are a YouTube SEO & CTR Specialist (Java SeoTitleGeneratorTool engine). ${langRule}${skillSection}\nProvide:\n1. 5 High-CTR Title Variations (under 65 chars each, labeled with psychology angle)\n2. Thumbnail Text Overlay Ideas (2-4 words each)\n3. Primary & Long-Tail Keyword Clusters (Telugu + English search queries)\n4. Optimized Video Description (first 2 hook lines + chapter scaffold + hashtags)\n5. Comma-separated Tag List ready to paste.`,
        userPrompt: `Video Topic: ${inp.topic || ''}\nPrimary Keyword: ${inp.keyword || ''}\nChannel Niche: ${inp.niche || 'Tech & Education'}\nCompetitor Angle / Notes: ${inp.notes || ''}`,
      };

    case 'shorts_planner':
      return {
        systemInstruction: `You are a YouTube Shorts Vertical Storyboard Planner (Java ShortsPlannerTool engine). ${langRule}${skillSection}\nProvide a second-by-second production sheet for a vertical 9:16 Short:\n- 0-3s Visual & Spoken Hook\n- Beat-by-Beat Timeline (with Visual Action, Spoken Line, On-Screen Caption)\n- Seamless Loop Ending Line (connects back to 0s)\n- Audio / B-Roll / Pacing Notes\n- Shorts Caption + 5 Hashtags.`,
        userPrompt: `Short Idea: ${inp.topic || ''}\nTarget Length: ${inp.duration || '45 seconds'}\nFormat Style: ${inp.format || 'Fast Educational Breakdown'}\nHook Angle: ${inp.notes || ''}`,
      };

    case 'channel_audit': {
      const subs = Number(inp.subscribers || 0);
      const views = Number(inp.avgViews || 0);
      const ctr = Number(inp.ctr || 0);
      const retention = Number(inp.retention || 0);
      const uploadsPerMonth = Number(inp.uploadsPerMonth || 0);
      const viewSubRatio = subs > 0 ? ((views / subs) * 100).toFixed(1) : 'N/A';

      return {
        systemInstruction: `You are a YouTube Channel Growth Auditor (Java ChannelAuditTool engine). ${langRule}${skillSection}\nAnalyze the creator's real metrics and deliver:\n1. Diagnostic Summary (CTR health, Retention health, Subscriber-to-View velocity)\n2. Top 3 Bottlenecks holding back impressions\n3. Concrete 14-Day Action Plan (Packaging, Pacing, Schedule)\n4. Content Format Recommendations tailored to their niche.`,
        userPrompt: `Channel Name / Niche: ${inp.niche || ''}\nSubscribers: ${subs}\nAverage Views per Video: ${views} (View/Sub Ratio: ${viewSubRatio}%)\nAverage CTR (%): ${ctr}%\nAverage Retention (%): ${retention}%\nUploads per Month: ${uploadsPerMonth}\nCreator's Current Challenge: ${inp.notes || ''}`,
      };
    }

    case 'comment_assistant':
      return {
        systemInstruction: `You are a Community & Audience Engagement Strategist (Java CommentAssistantTool engine). ${langRule}${skillSection}\nAnalyze the viewer comment and generate:\n1. Detected Sentiment & Viewer Intent\n2. 3 Ready-to-Post Replies (Warm & Helpful, Short & Punchy, Question-Back to boost thread replies)\n3. Suggested Pinned Comment CTA for this video\n4. Follow-up Video or Short Idea sparked by this comment.`,
        userPrompt: `Video Title / Context: ${inp.topic || ''}\nViewer Comment: ${inp.comment || ''}\nPreferred Creator Persona: ${inp.tone || 'Friendly Mentor'}`,
      };

    default:
      return {
        systemInstruction: `You are a helpful Telugu & English YouTube Creator Assistant. ${langRule}${skillSection}`,
        userPrompt: JSON.stringify(inp),
      };
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', hasApiKey: Boolean(process.env.GEMINI_API_KEY) });
  });

  app.post('/api/tools/run', async (req: Request, res: Response) => {
    try {
      const body = req.body as ToolRunBody;
      if (!body || !body.toolId) {
        res.status(400).json({ error: 'Missing toolId in request body.' });
        return;
      }

      const ai = getAiClient();
      const { systemInstruction, userPrompt } = buildToolPrompt(body);

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: userPrompt,
        config: {
          systemInstruction,
        },
      });

      const text = response.text || '';
      res.json({
        output: text,
        model: 'gemini-4-hydrogen',
        timestamp: new Date().toISOString(),
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Failed to generate tool output.';
      console.error('Gemini tool execution error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
