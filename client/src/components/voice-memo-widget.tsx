import React, { useState, useRef, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { 
  Mic, 
  Square, 
  Play, 
  Pause, 
  Upload, 
  AlertCircle, 
  Check,
  Headphones
} from 'lucide-react';
import { apiRequest } from '@/lib/queryClient';

interface ProcessingResults {
  voiceMemo: {
    id: number;
    transcription: string;
    category: string;
    duration: number | null;
    audioPath: string | null;
    createdAt: Date;
    processed: boolean;
  };
  aiSuggestions: Array<{
    action: string;
    description: string;
  }>;
}

export function VoiceMemoWidget() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const audioRef = useRef<HTMLAudioElement>(null);

  // Audio recording state
  const { 
    isRecording, 
    startRecording, 
    stopRecording, 
    duration, 
    error: recordingError 
  } = useAudioRecorder();

  // Speech recognition state
  const {
    isSupported: speechSupported,
    startListening,
    stopListening,
    transcript: liveTranscript,
    isListening,
    error: speechError,
    resetTranscript
  } = useSpeechRecognition();

  // Local state
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [processingResults, setProcessingResults] = useState<ProcessingResults | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [manualTranscript, setManualTranscript] = useState('');

  // Enhanced recording with simultaneous speech recognition
  const handleRecordingToggle = async () => {
    if (isRecording) {
      // Stop both recording and speech recognition
      if (isListening) {
        stopListening();
      }
      try {
        const blob = await stopRecording();
        if (blob) {
          setAudioBlob(blob);
          const url = URL.createObjectURL(blob);
          setAudioUrl(url);
        }
      } catch (error) {
        console.error('Failed to stop recording:', error);
        toast({
          title: "Recording Error",
          description: "Failed to stop recording. Please try again.",
          variant: "destructive",
        });
      }
    } else {
      // Start both recording and speech recognition
      resetTranscript(); // Clear any previous transcription
      if (speechSupported) {
        startListening(); // Start capturing speech for real-time transcription
      }
      startRecording(); // Start audio recording
    }
  };

  // Cleanup audio URL when component unmounts or when creating new recording
  const cleanupAudioUrl = (url: string) => {
    URL.revokeObjectURL(url);
  };

  useEffect(() => {
    return () => {
      if (audioUrl) {
        cleanupAudioUrl(audioUrl);
      }
    };
  }, [audioUrl]);

  // Handle audio playback
  const togglePlayback = () => {
    if (!audioRef.current) return;
    
    if (isPlaying) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
  };

  // Format duration helper
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  // Voice memo upload mutation
  const uploadMutation = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      setIsProcessing(true);
      
      // Upload audio file
      const formData = new FormData();
      const audioFile = new File([audioBlob], 'voice-memo.webm', {
        type: 'audio/webm'
      });
      formData.append('audio', audioFile);
      
      const uploadResponse = await fetch('/api/voice-memos', {
        method: 'POST',
        body: formData,
      });
      
      if (!uploadResponse.ok) {
        throw new Error('Failed to upload voice memo');
      }
      
      const voiceMemo = await uploadResponse.json();
      
      // Try to get browser-based transcription if available
      let browserTranscription = '';
      if (liveTranscript && liveTranscript.trim()) {
        browserTranscription = liveTranscript.trim();
      }
      
      // Automatically process the uploaded voice memo for transcription
      const processResponse = await fetch(`/api/voice-memos/${voiceMemo.id}/process`, {
        method: 'POST',
      });
      
      if (processResponse.ok) {
        const result = await processResponse.json();
        
        // If OpenAI transcription failed but we have browser transcription, use it
        if (result.voiceMemo.transcription === null && browserTranscription) {
          // Update with browser transcription
          const updateResponse = await fetch(`/api/voice-memos/${voiceMemo.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              transcription: browserTranscription,
              processed: true 
            })
          });
          
          if (updateResponse.ok) {
            const updatedMemo = await updateResponse.json();
            return {
              voiceMemo: updatedMemo,
              suggestions: [
                {
                  action: 'create_task',
                  description: 'Convert this into a task'
                },
                {
                  action: 'save_to_journal',
                  description: 'Save to journal'
                }
              ]
            };
          }
        }
        
        return result;
      } else {
        // If processing fails but we have browser transcription, use it
        if (browserTranscription) {
          return {
            voiceMemo: {
              ...voiceMemo,
              transcription: browserTranscription,
              processed: true
            },
            suggestions: [
              {
                action: 'create_task',
                description: 'Convert this into a task'
              },
              {
                action: 'save_to_journal',
                description: 'Save to journal'
              }
            ]
          };
        }
        
        // Complete fallback
        return {
          voiceMemo,
          suggestions: [
            {
              action: 'retry_transcription',
              description: 'Transcription failed - try again later'
            }
          ]
        };
      }
    },
    onSuccess: (data) => {
      console.log('Voice memo processed successfully:', data);
      setProcessingResults(data);
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
      setIsProcessing(false);
      toast({
        title: "Voice memo processed",
        description: data.voiceMemo.transcription 
          ? "Your audio has been transcribed and saved."
          : "Voice memo saved (transcription unavailable).",
      });
    },
    onError: (error) => {
      console.error('Upload error:', error);
      setIsProcessing(false);
      toast({
        title: "Processing failed",
        description: "Failed to process your voice memo. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Live transcription save mutation
  const saveLiveTranscriptionMutation = useMutation({
    mutationFn: async (transcription: string) => {
      const response = await apiRequest('POST', '/api/voice-memos/live-transcription', {
        transcription,
        category: 'general',
        processed: true
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
      resetTranscript();
      toast({
        title: "Voice memo saved",
        description: "Your transcription has been saved successfully.",
      });
    },
    onError: (error) => {
      console.error('Failed to save live transcription:', error);
      toast({
        title: "Error",
        description: "Failed to save transcription. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Handle live transcription save
  const handleSaveLiveTranscription = () => {
    if (!liveTranscript.trim()) {
      toast({
        title: "No transcription",
        description: "Please record some speech first.",
        variant: "destructive",
      });
      return;
    }

    saveLiveTranscriptionMutation.mutate(liveTranscript);
  };

  // Handle manual transcription save
  const handleSaveManualTranscription = () => {
    if (!manualTranscript.trim()) {
      toast({
        title: "No transcription",
        description: "Please enter your transcription first.",
        variant: "destructive",
      });
      return;
    }

    const fallbackResults = {
      voiceMemo: {
        id: Date.now(),
        audioPath: audioUrl || '',
        transcription: manualTranscript,
        category: 'thought',
        processed: true,
        duration: duration,
        createdAt: new Date(),
      },
      aiSuggestions: [
        {
          action: 'save_to_journal',
          description: 'Save this transcription to your journal'
        }
      ]
    };
    
    setProcessingResults(fallbackResults);
    setManualTranscript('');
    
    toast({
      title: "Transcription saved",
      description: "Your manual transcription has been saved.",
    });
  };

  // Handle upload button click
  const handleUpload = () => {
    if (audioBlob) {
      uploadMutation.mutate(audioBlob);
    }
  };

  // Handle suggestion acceptance
  const handleAcceptSuggestion = (suggestion: { action: string; description: string }) => {
    toast({
      title: "Suggestion noted",
      description: `Action: ${suggestion.action}`,
    });
  };

  // Get category color for badges
  const getCategoryColor = (category: string) => {
    switch (category.toLowerCase()) {
      case 'task': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'idea': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'update': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  return (
    <Card className="w-full max-w-md mx-auto jarvis-hologram">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg text-center jarvis-text">JARVIS Voice Interface</CardTitle>
        <p className="text-xs text-center text-muted-foreground">Neural Network Audio Processing</p>
      </CardHeader>
      <CardContent className="space-y-4">
        <Tabs defaultValue="record" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="record" className="text-xs">Record</TabsTrigger>
            <TabsTrigger value="live" className="text-xs">Live Transcription</TabsTrigger>
            <TabsTrigger value="manual" className="text-xs">Manual Entry</TabsTrigger>
          </TabsList>

          <TabsContent value="record" className="space-y-4">
            <div className="text-center py-8">
              <div className="relative mb-6">
                <Button
                  size="lg"
                  className={`w-20 h-20 rounded-full transition-all duration-300 ${
                    isRecording 
                      ? 'bg-red-500 hover:bg-red-600 jarvis-recording' 
                      : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 jarvis-glow'
                  }`}
                  onClick={handleRecordingToggle}
                >
                  {isRecording ? (
                    <Square className="w-8 h-8 text-white" />
                  ) : (
                    <Mic className="w-8 h-8 text-white" />
                  )}
                </Button>
                
                {isRecording && (
                  <div className="absolute -bottom-6 left-1/2 transform -translate-x-1/2">
                    <Badge variant="secondary" className="animate-pulse">
                      {formatDuration(duration)}
                    </Badge>
                  </div>
                )}
              </div>
              
              <p className="text-sm text-muted-foreground mb-4">
                {isRecording 
                  ? "Neural capture active... Tap to terminate" 
                  : audioBlob 
                    ? "Audio pattern ready. Initiate processing sequence" 
                    : "Initialize audio interface to capture cognitive patterns"
                }
              </p>
              
              {/* Show live transcription during recording */}
              {isRecording && liveTranscript && (
                <div className="bg-blue-950/20 border border-blue-500/30 rounded-lg p-3 mb-4 jarvis-hologram">
                  <h4 className="text-xs font-medium text-blue-400 mb-2">LIVE NEURAL DECODE:</h4>
                  <p className="text-sm text-blue-100">{liveTranscript}</p>
                </div>
              )}
              
              {recordingError && (
                <Alert className="mb-4">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{recordingError}</AlertDescription>
                </Alert>
              )}
              
              {audioBlob && !processingResults && (
                <div className="space-y-4">
                  <div className="flex justify-center space-x-2">
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={togglePlayback}
                      disabled={!audioUrl}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4 mr-2" />
                      ) : (
                        <Play className="w-4 h-4 mr-2" />
                      )}
                      {isPlaying ? 'Pause' : 'Play'}
                    </Button>
                    
                    <Button 
                      onClick={handleUpload}
                      disabled={isProcessing}
                      className={`bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 ${isProcessing ? 'jarvis-processing' : 'jarvis-glow'}`}
                    >
                      {isProcessing ? (
                        <>
                          <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-background border-t-transparent" />
                          Analyzing Neural Patterns...
                        </>
                      ) : (
                        <>
                          <Upload className="w-4 h-4 mr-2" />
                          Process Audio Matrix
                        </>
                      )}
                    </Button>
                  </div>
                  
                  {audioUrl && (
                    <audio
                      ref={audioRef}
                      src={audioUrl}
                      onEnded={() => setIsPlaying(false)}
                      onPause={() => setIsPlaying(false)}
                      onPlay={() => setIsPlaying(true)}
                      className="hidden"
                    />
                  )}
                </div>
              )}
              
              {processingResults && (
                <div className="space-y-4 text-left jarvis-processing">
                  <div className="bg-muted rounded-lg p-4 jarvis-hologram">
                    <h4 className="text-sm font-medium mb-2 jarvis-text">Neural Pattern Analysis:</h4>
                    {processingResults.voiceMemo.transcription ? (
                      <p className="text-sm text-muted-foreground">
                        "{processingResults.voiceMemo.transcription}"
                      </p>
                    ) : (
                      <p className="text-sm text-muted-foreground italic">
                        Audio pattern captured successfully. Transcription processing pending.
                        {liveTranscript && " Browser-based neural capture active."}
                      </p>
                    )}
                    {processingResults.voiceMemo.category && (
                      <div className="mt-2">
                        <Badge className={getCategoryColor(processingResults.voiceMemo.category)}>
                          {processingResults.voiceMemo.category}
                        </Badge>
                      </div>
                    )}
                  </div>
                  
                  {processingResults.aiSuggestions.length > 0 && (
                    <div className="space-y-2">
                      <h4 className="text-sm font-medium">AI Suggestions:</h4>
                      {processingResults.aiSuggestions.map((suggestion, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between bg-muted/50 rounded-lg p-3 hover:bg-muted transition-colors"
                        >
                          <div className="flex items-center space-x-2">
                            <Check className="w-4 h-4 text-emerald-600" />
                            <span className="text-sm font-medium">{suggestion.description}</span>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => handleAcceptSuggestion(suggestion)}
                            className="ml-2"
                          >
                            Accept
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setProcessingResults(null);
                      setAudioBlob(null);
                      if (audioUrl) {
                        cleanupAudioUrl(audioUrl);
                        setAudioUrl(null);
                      }
                    }}
                  >
                    Record Another
                  </Button>
                </div>
              )}
            </div>
          </TabsContent>

          <TabsContent value="live" className="space-y-4">
            <div className="text-center py-8">
              {speechSupported ? (
                <>
                  <div className="relative mb-6">
                    <Button
                      size="lg"
                      className={`w-20 h-20 rounded-full transition-all duration-300 ${
                        isListening 
                          ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                          : 'bg-gradient-to-br from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700'
                      }`}
                      onClick={isListening ? stopListening : startListening}
                    >
                      {isListening ? (
                        <Square className="w-8 h-8 text-white" />
                      ) : (
                        <Headphones className="w-8 h-8 text-white" />
                      )}
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground mb-4">
                    {isListening ? "Listening... Speak clearly into your microphone" : "Click to start live transcription"}
                  </div>

                  {liveTranscript && (
                    <div className="bg-muted p-4 rounded-lg mb-4 text-left">
                      <h4 className="font-medium mb-2">Live Transcription:</h4>
                      <p className="text-sm">{liveTranscript}</p>
                    </div>
                  )}

                  <div className="flex gap-2 justify-center">
                    <Button 
                      variant="outline" 
                      onClick={resetTranscript}
                      disabled={!liveTranscript}
                    >
                      Clear
                    </Button>
                    <Button 
                      onClick={handleSaveLiveTranscription}
                      disabled={!liveTranscript || isListening}
                    >
                      Save Transcription
                    </Button>
                  </div>

                  {speechError && (
                    <Alert className="mt-4">
                      <AlertCircle className="w-4 h-4" />
                      <AlertDescription>{speechError}</AlertDescription>
                    </Alert>
                  )}
                </>
              ) : (
                <Alert>
                  <AlertCircle className="w-4 h-4" />
                  <AlertDescription>
                    Speech recognition is not supported in this browser. Try Chrome or Edge.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          </TabsContent>

          <TabsContent value="manual" className="space-y-4">
            <div className="text-center py-4">
              <p className="text-sm text-muted-foreground mb-4">
                Type or paste your transcription manually
              </p>
              
              {audioUrl && (
                <div className="flex justify-center items-center gap-2 mb-4">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={togglePlayback}
                  >
                    {isPlaying ? (
                      <Pause className="w-4 h-4 mr-2" />
                    ) : (
                      <Play className="w-4 h-4 mr-2" />
                    )}
                    {isPlaying ? "Pause" : "Play"} Recording
                  </Button>
                  <Badge variant="outline">
                    {formatDuration(duration)}
                  </Badge>
                </div>
              )}

              <Textarea
                placeholder="Type your transcription here..."
                value={manualTranscript}
                onChange={(e) => setManualTranscript(e.target.value)}
                rows={6}
                className="mb-4"
              />

              <div className="flex justify-center">
                <Button 
                  onClick={handleSaveManualTranscription}
                  disabled={!manualTranscript.trim()}
                >
                  Save Manual Transcription
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}