import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Middleware for parsing JSON with generous size limit for audio base64
  app.use(express.json({ limit: '25mb' }));

  // Shared Gemini Client Helper
  const getGeminiClient = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error('GEMINI_API_KEY is missing in environment variables');
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  };

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'Vision Blow' });
  });

  // AI Prompt Generation endpoint
  app.post('/api/gemini/generate-prompt', async (req, res) => {
    try {
      const { topic, style = 'Photorealistic', mediaType = 'image' } = req.body;
      if (!topic) {
        return res.status(400).json({ error: 'Topic is required' });
      }

      const ai = getGeminiClient();
      const promptText = `You are a master AI Prompt Engineer for Vision Blow (an elite prompt platform).
Generate ONE highly optimized, detailed, cinematic ${mediaType} prompt in 100% ENGLISH.
Topic: "${topic}"
Style: "${style}"

Requirements:
- Must be strictly in English.
- Include photography/cinema terms, lighting specs, lens details, resolution flags (e.g. --ar 16:9 --v 6.0 or motion flags).
- Return ONLY the clean prompt string without conversational intro or quotes.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: promptText,
      });

      const generatedPrompt = response.text ? response.text.trim() : '';
      res.json({ prompt: generatedPrompt });
    } catch (error: any) {
      console.error('Error in /api/gemini/generate-prompt:', error);
      res.status(500).json({
        error: error.message || 'Failed to generate prompt via Gemini',
      });
    }
  });

  // Audio Transcription endpoint using gemini-3.5-flash as specified in requirements
  app.post('/api/gemini/transcribe', async (req, res) => {
    try {
      const { audioBase64, mimeType = 'audio/webm' } = req.body;
      if (!audioBase64) {
        return res.status(400).json({ error: 'Audio data is required' });
      }

      const ai = getGeminiClient();
      const audioPart = {
        inlineData: {
          mimeType,
          data: audioBase64.replace(/^data:audio\/\w+;base64,/, ''),
        },
      };

      const textPart = {
        text: 'Transcribe this spoken audio accurately. Translate or structure it into a clean, descriptive English AI prompt suitable for Midjourney/Runway/Sora. Return ONLY the final transcribed English prompt string.',
      };

      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash',
        contents: { parts: [audioPart, textPart] },
      });

      const transcription = response.text ? response.text.trim() : '';
      res.json({ transcription });
    } catch (error: any) {
      console.error('Error in /api/gemini/transcribe:', error);
      res.status(500).json({
        error: error.message || 'Audio transcription failed',
      });
    }
  });

  // Vite development vs production server setup
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true, host: '0.0.0.0', port: 3000 },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Vision Blow server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
