import { useState, useEffect } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mic, Send, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';

interface JournalPrompt {
  prompt: string;
  emoji: string;
}

/**
 * Quick-pulse journaling widget with daily prompts and mood tracking
 */
export function JournalWidget() {
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [journalEntry, setJournalEntry] = useState('');
  const [isVoiceMode, setIsVoiceMode] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();
  const {
    isRecording,
    startRecording,
    stopRecording,
    duration,
    error: recordingError,
  } = useAudioRecorder();

  // Fetch today's journal prompt
  const { data: prompt, isLoading: promptLoading } = useQuery<JournalPrompt>({
    queryKey: ['/api/journal-prompt'],
    staleTime: 24 * 60 * 60 * 1000, // Cache for 24 hours
  });

  // Create journal entry mutation
  const createEntryMutation = useMutation({
    mutationFn: async (entryData: {
      content: string;
      mood?: string;
      prompt?: string;
      isVoiceEntry?: boolean;
    }) => {
      const response = await apiRequest('POST', '/api/journal-entries', entryData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/journal-entries'] });
      toast({
        title: "Journal entry saved",
        description: "Your thoughts have been recorded.",
      });
      setJournalEntry('');
      setSelectedMood('');
      setIsVoiceMode(false);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to save entry",
        description: error.message,
      });
    },
  });

  const moods = [
    { emoji: '🤩', name: 'excited' },
    { emoji: '😊', name: 'happy' },
    { emoji: '😐', name: 'neutral' },
    { emoji: '😴', name: 'tired' },
    { emoji: '😰', name: 'stressed' },
  ];

  const handleSaveEntry = () => {
    if (!journalEntry.trim()) {
      toast({
        variant: "destructive",
        title: "Empty entry",
        description: "Please write something before saving.",
      });
      return;
    }

    createEntryMutation.mutate({
      content: journalEntry,
      mood: selectedMood,
      prompt: prompt?.prompt,
      isVoiceEntry: isVoiceMode,
    });
  };

  const handleVoiceJournal = async () => {
    if (!isRecording) {
      setIsVoiceMode(true);
      await startRecording();
    } else {
      const audioBlob = await stopRecording();
      if (audioBlob) {
        // In a real app, you would transcribe this audio and add it to the journal entry
        // For now, we'll just indicate that voice input was used
        toast({
          title: "Voice recording complete",
          description: "Voice transcription would be processed here.",
        });
        setJournalEntry(prev => 
          prev + (prev ? ' ' : '') + '[Voice note recorded - transcription would appear here]'
        );
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <span>Quick-Pulse Journal</span>
          <Sparkles className="w-5 h-5 text-amber-500" />
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Daily Prompt */}
        <div>
          <Label className="text-sm font-medium text-muted-foreground">
            Today's prompt:
          </Label>
          {promptLoading ? (
            <div className="bg-muted animate-pulse rounded-lg p-3 mt-2 h-6" />
          ) : (
            <p className="text-primary font-medium mt-1">
              {typeof prompt === 'string' ? `"${prompt}"` : `"${prompt?.prompt}" ${prompt?.emoji || ''}`}
            </p>
          )}
        </div>

        {/* Mood Selector */}
        <div>
          <Label className="text-sm font-medium text-muted-foreground mb-2 block">
            How are you feeling?
          </Label>
          <div className="flex space-x-2">
            {moods.map((mood) => (
              <button
                key={mood.name}
                className={`text-2xl p-2 rounded-lg transition-colors ${
                  selectedMood === mood.name
                    ? 'bg-primary/20 ring-2 ring-primary'
                    : 'hover:bg-muted'
                }`}
                onClick={() => setSelectedMood(
                  selectedMood === mood.name ? '' : mood.name
                )}
                title={mood.name}
              >
                {mood.emoji}
              </button>
            ))}
          </div>
        </div>

        {/* Journal Entry */}
        <div className="space-y-3">
          <Textarea
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            placeholder="Share your thoughts or use voice input..."
            rows={4}
            className="resize-none"
          />
          
          <div className="flex space-x-2">
            <Button
              onClick={handleSaveEntry}
              disabled={createEntryMutation.isPending || !journalEntry.trim()}
              className="flex-1"
            >
              {createEntryMutation.isPending ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-background border-t-transparent" />
                  Saving...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4 mr-2" />
                  Save Entry
                </>
              )}
            </Button>
            
            <Button
              variant="outline"
              onClick={handleVoiceJournal}
              className={`px-4 ${isRecording ? 'bg-red-50 border-red-200 text-red-700' : ''}`}
            >
              {isRecording ? (
                <>
                  <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse mr-2" />
                  {Math.floor(duration / 60)}:{(duration % 60).toString().padStart(2, '0')}
                </>
              ) : (
                <Mic className="w-4 h-4" />
              )}
            </Button>
          </div>
          
          {recordingError && (
            <p className="text-sm text-destructive">{recordingError}</p>
          )}
          
          {isVoiceMode && !isRecording && (
            <p className="text-sm text-muted-foreground">
              Voice mode activated. Your recording will be transcribed and added to your entry.
            </p>
          )}
        </div>

        {/* Recent Entries Count */}
        <div className="pt-2 border-t border-border">
          <p className="text-xs text-muted-foreground">
            Keep the momentum going! Daily journaling helps track your thoughts and moods.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
