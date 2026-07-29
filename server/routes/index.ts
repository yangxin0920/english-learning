import { Router, type Request, type Response } from 'express';
import { TTSClient, ASRClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

const router = Router();

// Supabase config route
router.get('/api/supabase-config', (_req: Request, res: Response) => {
  try {
    const url = process.env.COZE_SUPABASE_URL;
    const anonKey = process.env.COZE_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      res.status(500).json({ error: 'Supabase credentials not configured' });
      return;
    }

    res.json({ url, anonKey });
  } catch (error) {
    console.error('Failed to get Supabase config:', error);
    res.status(500).json({ error: 'Failed to get Supabase config' });
  }
});

// TTS: Text-to-Speech
router.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text, speaker } = req.body as { text?: string; speaker?: string };

    if (!text) {
      res.status(400).json({ error: 'Missing text parameter' });
      return;
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers as Record<string, string>);
    const config = new Config();
    const client = new TTSClient(config, customHeaders);

    const response = await client.synthesize({
      uid: 'sentence-builder-user',
      text,
      speaker: speaker || 'zh_female_vv_uranus_bigtts',
      audioFormat: 'mp3',
      sampleRate: 24000,
      speechRate: -10,
    });

    res.json({ audioUri: response.audioUri, audioSize: response.audioSize });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'TTS synthesis failed';
    console.error('TTS error:', message);
    res.status(500).json({ error: message });
  }
});

// ASR: Automatic Speech Recognition
router.post('/api/asr', async (req: Request, res: Response) => {
  try {
    const { audioUrl, base64Data } = req.body as { audioUrl?: string; base64Data?: string };

    if (!audioUrl && !base64Data) {
      res.status(400).json({ error: 'Missing audioUrl or base64Data parameter' });
      return;
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(req.headers as Record<string, string>);
    const config = new Config();
    const client = new ASRClient(config, customHeaders);

    const result = await client.recognize({
      uid: 'sentence-builder-user',
      ...(audioUrl ? { url: audioUrl } : { base64Data }),
    });

    res.json({ text: result.text, duration: result.duration });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'ASR recognition failed';
    console.error('ASR error:', message);
    res.status(500).json({ error: message });
  }
});

// Health check
router.get('/api/health', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    env: process.env.COZE_PROJECT_ENV,
    timestamp: new Date().toISOString(),
  });
});

export default router;
