import express from 'express';
import type { Request, Response } from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = 3000;
const HOST = '0.0.0.0';

interface IncomingAttachment {
  type?: 'image' | 'audio' | 'file';
  mimeType?: string;
  data?: string;
  name?: string;
}

interface IncomingMessage {
  sender?: string;
  text?: string;
}

interface GeminiRequestBody {
  prompt?: string;
  systemInstruction?: string;
  userMessage?: string;
  grade?: string;
  subject?: string;
  history?: IncomingMessage[];
  attachment?: IncomingAttachment;
  options?: {
    useThinking?: boolean;
    useSearch?: boolean;
  };
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || !apiKey.trim()) {
    return null;
  }
  return new GoogleGenAI({
    apiKey: apiKey.trim(),
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '25mb' }));

  app.post('/api/gemini', async (req: Request, res: Response) => {
    const ai = getGeminiClient();
    if (!ai) {
      res.status(500).json({
        error: 'GEMINI_API_KEY is not configured on the server.',
      });
      return;
    }

    try {
      const body = (req.body ?? {}) as GeminiRequestBody;
      const textPrompt = body.userMessage ?? body.prompt ?? '';

      if (!textPrompt.trim() && !body.attachment?.data) {
        res.status(400).json({ error: 'Prompt or attachment is required.' });
        return;
      }

      const historyLines = Array.isArray(body.history)
        ? body.history
            .slice(-10)
            .filter((m) => m && typeof m.text === 'string' && m.text.trim())
            .map((m) => `${m.sender === 'user' ? 'الطالب' : 'المعلم'}: ${m.text}`)
        : [];

      const combinedPrompt =
        historyLines.length > 0
          ? `سجل المحادثة السابق:\n${historyLines.join('\n')}\n\nسؤال الطالب الحالي:\n${textPrompt}`
          : textPrompt;

      const inputBlocks: Array<Record<string, string>> = [];

      if (body.attachment?.data && body.attachment?.mimeType) {
        const blockType =
          body.attachment.type === 'image'
            ? 'image'
            : body.attachment.type === 'audio'
              ? 'audio'
              : 'document';
        inputBlocks.push({
          type: blockType,
          mime_type: body.attachment.mimeType,
          data: body.attachment.data,
        });
      }

      if (combinedPrompt.trim()) {
        inputBlocks.push({
          type: 'text',
          text: combinedPrompt,
        });
      }

      const requestPayload: Record<string, unknown> = {
        model: 'gemini-helium',
        input: inputBlocks.length === 1 && inputBlocks[0].type === 'text'
          ? inputBlocks[0].text
          : inputBlocks,
        store: false,
      };

      if (body.systemInstruction && body.systemInstruction.trim()) {
        requestPayload.system_instruction = body.systemInstruction;
      }

      if (body.options?.useThinking) {
        requestPayload.generation_config = {
          thinking_level: 'high',
        };
      }

      if (body.options?.useSearch) {
        requestPayload.tools = [{ type: 'google_search' }];
      }

      const interaction = await ai.interactions.create(
        requestPayload as Parameters<typeof ai.interactions.create>[0]
      );

      const outputText =
        interaction && 'output_text' in interaction
          ? (interaction.output_text ?? 'لا يوجد رد')
          : 'لا يوجد رد';

      res.status(200).json({
        text: outputText,
        candidates: [
          {
            content: {
              parts: [{ text: outputText }],
            },
          },
        ],
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Gemini backend error';
      console.error('Gemini API Error:', message);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV === 'production') {
    const distDir = path.join(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
