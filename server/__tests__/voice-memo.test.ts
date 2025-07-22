import { describe, it, expect, beforeEach, vi, afterEach } from 'vitest';
import request from 'supertest';
import express from 'express';
import { registerRoutes } from '../routes';
import * as storage from '../storage';

// Mock storage
vi.mock('../storage', () => ({
  storage: {
    createVoiceMemo: vi.fn(),
    getVoiceMemo: vi.fn(),
    updateVoiceMemo: vi.fn(),
    getVoiceMemos: vi.fn(),
    deleteVoiceMemo: vi.fn(),
  }
}));

// Mock OpenAI services
vi.mock('../services/openai', () => ({
  transcribeAudio: vi.fn().mockResolvedValue({ text: 'Test transcription' }),
  categorizeTranscription: vi.fn().mockResolvedValue({
    category: 'task',
    suggestions: [{ action: 'create_task', description: 'Convert to task' }]
  }),
  generateInsights: vi.fn(),
  generateJournalPrompt: vi.fn(),
}));

// Mock audio processor
vi.mock('../services/audioProcessor', () => ({
  saveAudioFile: vi.fn().mockResolvedValue('/path/to/audio.webm'),
  deleteAudioFile: vi.fn(),
  validateAudioFile: vi.fn().mockReturnValue(true),
  getAudioDuration: vi.fn().mockResolvedValue(30),
}));

describe('Voice Memo API', () => {
  let app: express.Application;
  let server: any;

  beforeEach(async () => {
    app = express();
    app.use(express.json());
    server = await registerRoutes(app);
    vi.clearAllMocks();
  });

  afterEach(() => {
    if (server) {
      server.close();
    }
  });

  describe('POST /api/voice-memos', () => {
    it('creates voice memo with audio file', async () => {
      const mockVoiceMemo = {
        id: 1,
        audioPath: '/path/to/audio.webm',
        transcription: null,
        category: null,
        processed: false,
        duration: 30,
        createdAt: new Date(),
      };

      (storage.storage.createVoiceMemo as any).mockResolvedValue(mockVoiceMemo);

      const response = await request(app)
        .post('/api/voice-memos')
        .attach('audio', Buffer.from('fake audio data'), {
          filename: 'test.webm',
          contentType: 'audio/webm'
        })
        .expect(200);

      expect(response.body).toEqual(mockVoiceMemo);
      expect(storage.storage.createVoiceMemo).toHaveBeenCalledWith({
        audioPath: '/path/to/audio.webm',
        transcription: null,
        category: null,
        processed: false,
        duration: 30,
      });
    });

    it('returns error when no audio file provided', async () => {
      const response = await request(app)
        .post('/api/voice-memos')
        .expect(400);

      expect(response.body).toEqual({ error: 'No audio file provided' });
    });
  });

  describe('POST /api/voice-memos/live-transcription', () => {
    it('creates voice memo with live transcription', async () => {
      const mockVoiceMemo = {
        id: 1,
        audioPath: null,
        transcription: 'Test transcription',
        category: 'general',
        processed: true,
        duration: 0,
        createdAt: '2025-07-22T11:18:00.091Z',
      };

      (storage.storage.createVoiceMemo as any).mockResolvedValue(mockVoiceMemo);

      const response = await request(app)
        .post('/api/voice-memos/live-transcription')
        .send({
          transcription: 'Test transcription',
          category: 'general'
        })
        .expect(200);

      expect(response.body).toEqual(mockVoiceMemo);
      expect(storage.storage.createVoiceMemo).toHaveBeenCalledWith({
        audioPath: null,
        transcription: 'Test transcription',
        category: 'general',
        processed: true,
        duration: 0,
      });
    });

    it('returns error when transcription is missing', async () => {
      const response = await request(app)
        .post('/api/voice-memos/live-transcription')
        .send({})
        .expect(400);

      expect(response.body).toEqual({ error: 'Transcription text is required' });
    });

    it('uses default category when not provided', async () => {
      const mockVoiceMemo = {
        id: 1,
        audioPath: null,
        transcription: 'Test transcription',
        category: 'general',
        processed: true,
        duration: 0,
        createdAt: '2025-07-22T11:18:00.091Z',
      };

      (storage.storage.createVoiceMemo as any).mockResolvedValue(mockVoiceMemo);

      await request(app)
        .post('/api/voice-memos/live-transcription')
        .send({
          transcription: 'Test transcription'
        })
        .expect(200);

      expect(storage.storage.createVoiceMemo).toHaveBeenCalledWith({
        audioPath: null,
        transcription: 'Test transcription',
        category: 'general',
        processed: true,
        duration: 0,
      });
    });
  });

  describe('POST /api/voice-memos/:id/process', () => {
    it('processes voice memo successfully', async () => {
      const mockVoiceMemo = {
        id: 1,
        audioPath: '/path/to/audio.webm',
        transcription: null,
        category: null,
        processed: false,
        duration: 30,
        createdAt: new Date(),
      };

      const mockUpdatedMemo = {
        ...mockVoiceMemo,
        transcription: 'Test transcription',
        category: 'task',
        processed: true,
      };

      (storage.storage.getVoiceMemo as any).mockResolvedValue(mockVoiceMemo);
      (storage.storage.updateVoiceMemo as any).mockResolvedValue(mockUpdatedMemo);

      const response = await request(app)
        .post('/api/voice-memos/1/process')
        .expect(200);

      expect(response.body).toEqual({
        voiceMemo: mockUpdatedMemo,
        suggestions: [{ action: 'create_task', description: 'Convert to task' }]
      });
    });

    it('returns error when voice memo not found', async () => {
      (storage.storage.getVoiceMemo as any).mockResolvedValue(undefined);

      const response = await request(app)
        .post('/api/voice-memos/999/process')
        .expect(404);

      expect(response.body).toEqual({ error: 'Voice memo not found' });
    });
  });

  describe('GET /api/voice-memos', () => {
    it('returns list of voice memos', async () => {
      const mockVoiceMemos = [
        {
          id: 1,
          audioPath: '/path/to/audio1.webm',
          transcription: 'First transcription',
          category: 'task',
          processed: true,
          duration: 30,
          createdAt: new Date(),
        },
        {
          id: 2,
          audioPath: null,
          transcription: 'Live transcription',
          category: 'general',
          processed: true,
          duration: 0,
          createdAt: new Date(),
        }
      ];

      (storage.storage.getVoiceMemos as any).mockResolvedValue(mockVoiceMemos);

      const response = await request(app)
        .get('/api/voice-memos')
        .expect(200);

      expect(response.body).toEqual(mockVoiceMemos);
    });
  });

  describe('DELETE /api/voice-memos/:id', () => {
    it('deletes voice memo successfully', async () => {
      (storage.storage.deleteVoiceMemo as any).mockResolvedValue(undefined);

      const response = await request(app)
        .delete('/api/voice-memos/1')
        .expect(200);

      expect(response.body).toEqual({ success: true });
      expect(storage.storage.deleteVoiceMemo).toHaveBeenCalledWith(1);
    });
  });
});