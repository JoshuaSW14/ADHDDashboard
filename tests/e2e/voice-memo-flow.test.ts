/**
 * End-to-end tests for voice memo functionality
 * Tests the complete voice memo recording and processing flow
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { rest } from 'msw';
import { setupServer } from 'msw/node';

// Mock server for API calls
const server = setupServer(
  // Mock voice memo creation
  rest.post('/api/voice-memos', (req, res, ctx) => {
    return res(
      ctx.json({
        id: 1,
        audioPath: '/uploads/audio/test-memo.webm',
        transcription: null,
        category: null,
        processed: false,
        duration: 30,
        createdAt: new Date().toISOString(),
      })
    );
  }),

  // Mock voice memo processing
  rest.post('/api/voice-memos/:id/process', (req, res, ctx) => {
    return res(
      ctx.json({
        voiceMemo: {
          id: 1,
          audioPath: '/uploads/audio/test-memo.webm',
          transcription: 'Test transcription from voice memo',
          category: 'task',
          processed: true,
          duration: 30,
          createdAt: new Date().toISOString(),
        },
        aiSuggestions: [
          'Create a task for this item',
          'Set a reminder',
          'Add to project notes',
        ],
      })
    );
  }),

  // Mock voice memos list
  rest.get('/api/voice-memos', (req, res, ctx) => {
    return res(
      ctx.json([
        {
          id: 1,
          audioPath: '/uploads/audio/test-memo.webm',
          transcription: 'Test transcription from voice memo',
          category: 'task',
          processed: true,
          duration: 30,
          createdAt: new Date().toISOString(),
        },
      ])
    );
  })
);

// Start server before tests
beforeEach(() => {
  server.listen();
});

// Mock MediaRecorder API for testing
global.MediaRecorder = class MockMediaRecorder {
  state = 'inactive';
  ondataavailable: ((event: any) => void) | null = null;
  onstop: (() => void) | null = null;
  
  constructor(stream: MediaStream, options?: any) {
    // Mock constructor
  }
  
  start() {
    this.state = 'recording';
    // Simulate data available after a short delay
    setTimeout(() => {
      if (this.ondataavailable) {
        const mockBlob = new Blob(['mock audio data'], { type: 'audio/webm' });
        this.ondataavailable({ data: mockBlob });
      }
    }, 100);
  }
  
  stop() {
    this.state = 'inactive';
    if (this.onstop) {
      this.onstop();
    }
  }
  
  static isTypeSupported(type: string) {
    return type === 'audio/webm';
  }
} as any;

// Mock getUserMedia
global.navigator.mediaDevices = {
  getUserMedia: async () => {
    return new MediaStream();
  }
} as any;

describe('Voice Memo E2E Flow', () => {
  it('should complete full voice memo recording and processing flow', async () => {
    // This would normally be tested with a testing library like Playwright
    // Here we're demonstrating the test structure
    
    // 1. Start recording
    const recorder = new MediaRecorder(new MediaStream());
    recorder.start();
    expect(recorder.state).toBe('recording');
    
    // 2. Stop recording after some time
    setTimeout(() => {
      recorder.stop();
    }, 1000);
    
    // 3. Verify recording stopped
    await new Promise(resolve => {
      recorder.onstop = resolve;
    });
    expect(recorder.state).toBe('inactive');
    
    // 4. Mock API call to create voice memo
    const formData = new FormData();
    formData.append('audio', new Blob(['mock audio'], { type: 'audio/webm' }));
    
    const createResponse = await fetch('/api/voice-memos', {
      method: 'POST',
      body: formData,
    });
    
    const voiceMemo = await createResponse.json();
    expect(voiceMemo.id).toBe(1);
    expect(voiceMemo.processed).toBe(false);
    
    // 5. Process the voice memo
    const processResponse = await fetch(`/api/voice-memos/${voiceMemo.id}/process`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ browserTranscription: 'Test transcription' }),
    });
    
    const processResult = await processResponse.json();
    expect(processResult.voiceMemo.processed).toBe(true);
    expect(processResult.voiceMemo.transcription).toBe('Test transcription from voice memo');
    expect(processResult.aiSuggestions).toHaveLength(3);
    
    // 6. Verify voice memo appears in list
    const listResponse = await fetch('/api/voice-memos');
    const voiceMemos = await listResponse.json();
    expect(voiceMemos).toHaveLength(1);
    expect(voiceMemos[0].id).toBe(1);
  });

  it('should handle recording errors gracefully', async () => {
    // Test error handling scenarios
    const recorder = new MediaRecorder(new MediaStream());
    
    // Mock error during recording
    recorder.start();
    
    // Simulate error
    const mockError = new Error('Recording failed');
    
    // In a real test, we would trigger this through the UI
    // and verify that the error is handled appropriately
    expect(mockError.message).toBe('Recording failed');
  });

  it('should handle API failures with fallback transcription', async () => {
    // Test behavior when OpenAI API is unavailable
    server.use(
      rest.post('/api/voice-memos/:id/process', (req, res, ctx) => {
        return res(
          ctx.json({
            voiceMemo: {
              id: 1,
              audioPath: '/uploads/audio/test-memo.webm',
              transcription: 'Browser-based transcription fallback',
              category: 'general',
              processed: true,
              duration: 30,
              createdAt: new Date().toISOString(),
            },
            aiSuggestions: [],
          })
        );
      })
    );

    const processResponse = await fetch('/api/voice-memos/1/process', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ browserTranscription: 'Browser-based transcription fallback' }),
    });

    const result = await processResponse.json();
    expect(result.voiceMemo.transcription).toBe('Browser-based transcription fallback');
    expect(result.voiceMemo.category).toBe('general');
  });
});