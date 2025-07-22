import { describe, it, expect, beforeEach, vi, Mock } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VoiceMemoWidget } from '@/components/voice-memo-widget';
import { TaskWidget } from '@/components/task-widget';
import CalendarPage from '@/pages/calendar';
import * as queryClient from '@/lib/queryClient';

// Mock all necessary hooks and APIs
vi.mock('@/hooks/use-audio-recorder', () => ({
  useAudioRecorder: () => ({
    isRecording: false,
    startRecording: vi.fn(),
    stopRecording: vi.fn().mockResolvedValue(new Blob()),
    duration: 0,
    error: null,
  }),
}));

const mockSpeechRecognition = {
  isSupported: true,
  startListening: vi.fn(),
  stopListening: vi.fn(),
  transcript: 'Test voice memo for QA testing',
  isListening: false,
  error: null,
  resetTranscript: vi.fn(),
};

vi.mock('@/hooks/use-speech-recognition', () => ({
  useSpeechRecognition: () => mockSpeechRecognition,
}));

vi.mock('@/hooks/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
  }),
}));

vi.mock('@/lib/queryClient', () => ({
  apiRequest: vi.fn(),
}));

const mockApiRequest = queryClient.apiRequest as Mock;

/**
 * QA Agent Test Suite
 * Simulates user interactions to test end-to-end functionality
 */
describe('QA Agent - User Flow Testing', () => {
  let queryClientInstance: QueryClient;

  beforeEach(() => {
    queryClientInstance = new QueryClient({
      defaultOptions: {
        queries: { retry: false },
        mutations: { retry: false },
      },
    });
    vi.clearAllMocks();
  });

  const renderWithProvider = (component: React.ReactElement) => {
    return render(
      <QueryClientProvider client={queryClientInstance}>
        {component}
      </QueryClientProvider>
    );
  };

  describe('Regular User Simulation', () => {
    it('completes full voice memo workflow', async () => {
      mockApiRequest.mockResolvedValue({
        json: () => Promise.resolve({
          id: 1,
          transcription: 'Test voice memo for QA testing',
          category: 'general'
        })
      });

      renderWithProvider(<VoiceMemoWidget />);
      
      // Navigate to live transcription tab
      const liveTab = screen.getByRole('tab', { name: /live transcription/i });
      fireEvent.click(liveTab);
      
      // Verify controls are available
      expect(screen.getByText('Start Speaking')).toBeInTheDocument();
      expect(screen.getByText('Save Transcription')).toBeInTheDocument();
      
      // Save transcription
      const saveButton = screen.getByText('Save Transcription');
      fireEvent.click(saveButton);

      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalledWith(
          'POST',
          '/api/voice-memos/live-transcription',
          expect.objectContaining({
            transcription: 'Test voice memo for QA testing',
            category: 'general',
            processed: true
          })
        );
      });
    });

    it('completes task creation and management workflow', async () => {
      mockApiRequest.mockResolvedValue({
        json: () => Promise.resolve({
          id: 1,
          title: 'QA Test Task',
          completed: false,
          category: 'work'
        })
      });

      renderWithProvider(<TaskWidget />);
      
      // Should show add task functionality
      expect(screen.getByPlaceholderText('Add a new task...')).toBeInTheDocument();
      
      // Add new task
      const input = screen.getByPlaceholderText('Add a new task...');
      fireEvent.change(input, { target: { value: 'QA Test Task' } });
      fireEvent.keyDown(input, { key: 'Enter' });

      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalledWith(
          'POST',
          '/api/tasks',
          expect.objectContaining({
            title: 'QA Test Task'
          })
        );
      });
    });

    it('completes calendar event creation workflow', async () => {
      mockApiRequest.mockResolvedValue({
        json: () => Promise.resolve({
          id: 1,
          title: 'QA Test Event',
          date: '2025-01-01'
        })
      });

      renderWithProvider(<CalendarPage />);
      
      // Open new event dialog
      const addButton = screen.getByRole('button', { name: /add event/i });
      fireEvent.click(addButton);
      
      // Fill event details
      const titleInput = screen.getByPlaceholderText('Event title');
      fireEvent.change(titleInput, { target: { value: 'QA Test Event' } });
      
      // Create event
      const createButton = screen.getByRole('button', { name: /create event/i });
      fireEvent.click(createButton);

      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalledWith(
          'POST',
          '/api/calendar-events',
          expect.objectContaining({
            title: 'QA Test Event'
          })
        );
      });
    });
  });

  describe('Admin User Simulation', () => {
    it('validates all critical functionality is working', async () => {
      // Mock successful responses for all API calls
      mockApiRequest
        .mockResolvedValueOnce({
          json: () => Promise.resolve([]) // tasks
        })
        .mockResolvedValueOnce({
          json: () => Promise.resolve([]) // voice memos
        })
        .mockResolvedValueOnce({
          json: () => Promise.resolve([]) // calendar events
        })
        .mockResolvedValueOnce({
          json: () => Promise.resolve({
            id: 1,
            transcription: 'Admin test memo',
            category: 'admin'
          })
        });

      // Test voice memo widget
      renderWithProvider(<VoiceMemoWidget />);
      
      expect(screen.getByText('Voice Memo Assistant')).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /record/i })).toBeInTheDocument();
      expect(screen.getByRole('tab', { name: /live transcription/i })).toBeInTheDocument();

      // Test task widget
      const { unmount } = renderWithProvider(<TaskWidget />);
      expect(screen.getByPlaceholderText('Add a new task...')).toBeInTheDocument();
      unmount();

      // Test calendar
      renderWithProvider(<CalendarPage />);
      expect(screen.getByText('Calendar & Planning')).toBeInTheDocument();
      expect(screen.getByText('Month')).toBeInTheDocument();
      expect(screen.getByText('Week')).toBeInTheDocument();
    });

    it('handles error scenarios gracefully', async () => {
      // Mock API failures
      mockApiRequest.mockRejectedValue(new Error('API Error'));

      renderWithProvider(<VoiceMemoWidget />);
      
      const liveTab = screen.getByRole('tab', { name: /live transcription/i });
      fireEvent.click(liveTab);
      
      const saveButton = screen.getByText('Save Transcription');
      fireEvent.click(saveButton);

      // Should handle the error without crashing
      await waitFor(() => {
        expect(mockApiRequest).toHaveBeenCalled();
      });
    });
  });

  describe('Edge Case Testing', () => {
    it('handles empty transcription gracefully', () => {
      // Update mock to return empty transcript
      mockSpeechRecognition.transcript = '';

      renderWithProvider(<VoiceMemoWidget />);
      
      const liveTab = screen.getByRole('tab', { name: /live transcription/i });
      fireEvent.click(liveTab);
      
      // Save button should be disabled for empty transcription
      const saveButton = screen.getByText('Save Transcription');
      expect(saveButton).toBeDisabled();
      
      // Reset mock
      mockSpeechRecognition.transcript = 'Test voice memo for QA testing';
    });
  });
});