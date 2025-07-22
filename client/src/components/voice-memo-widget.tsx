import { useState, useRef } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Mic, Square, Play, Pause, Upload, Check, AlertCircle, Headphones } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useSpeechRecognition } from '@/hooks/use-speech-recognition';
import { formatDuration, blobToFile, createAudioUrl, cleanupAudioUrl } from '@/lib/audio-utils';
import { apiRequest } from '@/lib/queryClient';
import { VoiceMemo } from '@shared/schema';
import { useToast } from '@/hooks/use-toast';

interface VoiceMemoSuggestion {
  action: string;
  description: string;
}

interface ProcessResponse {
  voiceMemo: VoiceMemo;
  suggestions: VoiceMemoSuggestion[];
}

/**
 * Voice memo recording widget with AI transcription and categorization
 */
export function VoiceMemoWidget() {
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [processingResults, setProcessingResults] = useState<ProcessResponse | null>(null);
  const [manualTranscript, setManualTranscript] = useState('');
  const [activeTab, setActiveTab] = useState('record');
  
  const audioRef = useRef<HTMLAudioElement>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const {
    isRecording,
    startRecording,
    stopRecording,
    duration,
    error: recordingError,
  } = useAudioRecorder();

  const {
    isSupported: speechSupported,
    startListening,
    stopListening,
    transcript: liveTranscript,
    isListening,
    error: speechError,
    resetTranscript,
  } = useSpeechRecognition();

  // Upload voice memo mutation
  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('audio', file);
      
      const response = await apiRequest('POST', '/api/voice-memos', formData);
      return response.json();
    },
    onSuccess: (voiceMemo: VoiceMemo) => {
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
      toast({
        title: "Voice memo uploaded",
        description: "Your voice memo is being processed...",
      });
      
      // Automatically process the voice memo
      processMutation.mutate(voiceMemo.id);
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Upload failed",
        description: error.message,
      });
    },
  });

  // Process voice memo mutation
  const processMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('POST', `/api/voice-memos/${id}/process`);
      const data = await response.json();
      return data as ProcessResponse;
    },
    onSuccess: (results) => {
      setProcessingResults(results);
      queryClient.invalidateQueries({ queryKey: ['/api/voice-memos'] });
      toast({
        title: "Processing complete",
        description: "Your voice memo has been transcribed and categorized.",
      });
    },
    onError: (error) => {
      // Fallback when API quota is exceeded - suggest using free transcription
      toast({
        title: "AI Processing unavailable",
        description: "Try the 'Live Transcription' tab for free speech-to-text using your browser.",
        variant: "destructive",
      });
      setActiveTab('live');
    },
  });

  // Handle recording start
  const handleStartRecording = async () => {
    // Cleanup previous recording
    if (audioUrl) {
      cleanupAudioUrl(audioUrl);
      setAudioUrl(null);
    }
    setAudioBlob(null);
    setProcessingResults(null);
    
    await startRecording();
  };

  // Handle recording stop
  const handleStopRecording = async () => {
    const blob = await stopRecording();
    if (blob) {
      setAudioBlob(blob);
      const url = createAudioUrl(blob);
      setAudioUrl(url);
    }
  };

  // Handle audio upload
  const handleUpload = () => {
    if (!audioBlob) return;
    
    const file = blobToFile(audioBlob, `voice_memo_${Date.now()}.webm`);
    uploadMutation.mutate(file);
  };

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

    const fallbackResults = {
      voiceMemo: {
        id: Date.now(),
        audioPath: '',
        transcription: liveTranscript,
        category: 'thought',
        processed: true,
        duration: null,
        createdAt: new Date(),
      },
      suggestions: [
        {
          action: 'save_to_journal',
          description: 'Save this transcription to your journal'
        },
        {
          action: 'create_task',
          description: 'Convert this into a task'
        }
      ]
    };
    
    setProcessingResults(fallbackResults);
    toast({
      title: "Transcription saved",
      description: "Your voice memo has been transcribed using browser speech recognition.",
    });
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
      suggestions: [
        {
          action: 'save_to_journal',
          description: 'Save this transcription to your journal'
        }
      ]
    };
    
    setProcessingResults(fallbackResults);
    toast({
      title: "Manual transcription saved",
      description: "Your transcription has been saved.",
    });
  };

  // Handle audio playback
  const togglePlayback = () => {
    if (!audioRef.current || !audioUrl) return;
    
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  // Handle suggestion acceptance
  const handleAcceptSuggestion = (suggestion: VoiceMemoSuggestion) => {
    // This would typically navigate to the appropriate page or open a modal
    toast({
      title: "Suggestion accepted",
      description: `Action: ${suggestion.action}`,
    });
    
    // TODO: Implement actual suggestion actions
    console.log('Accepting suggestion:', suggestion);
  };

  // Get category color
  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'task': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/20 dark:text-emerald-200';
      case 'idea': return 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-200';
      case 'update': return 'bg-amber-100 text-amber-800 dark:bg-amber-900/20 dark:text-amber-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-200';
    }
  };

  const isProcessing = uploadMutation.isPending || processMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>Voice Memo Assistant</CardTitle>
          <Badge variant="secondary">Free Transcription</Badge>
        </div>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-3 h-auto">
            <TabsTrigger value="record" className="text-xs sm:text-sm px-2 py-2 text-wrap">
              Record & Upload
            </TabsTrigger>
            <TabsTrigger value="live" className="text-xs sm:text-sm px-2 py-2 text-wrap">
              Live Transcription
            </TabsTrigger>
            <TabsTrigger value="manual" className="text-xs sm:text-sm px-2 py-2 text-wrap">
              Manual Entry
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="record" className="space-y-4">
        <div className="text-center py-8">
          {/* Recording Interface */}
          <div className="relative mb-6">
            <Button
              size="lg"
              className={`w-20 h-20 rounded-full transition-all duration-300 ${
                isRecording 
                  ? 'bg-red-500 hover:bg-red-600 animate-pulse' 
                  : 'bg-gradient-to-br from-red-500 to-red-600 hover:from-red-600 hover:to-red-700'
              }`}
              onClick={isRecording ? handleStopRecording : handleStartRecording}
              disabled={isProcessing}
            >
              {isRecording ? (
                <Square className="w-8 h-8 text-white" />
              ) : (
                <Mic className="w-8 h-8 text-white" />
              )}
            </Button>
            
            {/* Recording duration display */}
            {(isRecording || duration > 0) && (
              <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2">
                <Badge variant="outline" className="bg-background">
                  {formatDuration(duration)}
                </Badge>
              </div>
            )}
          </div>
          
          {/* Waveform visualization placeholder */}
          {isRecording && (
            <div className="flex justify-center items-end space-x-1 mb-4 h-12">
              {[20, 40, 60, 80, 50, 30, 10].map((height, index) => (
                <div
                  key={index}
                  className={`w-1 bg-primary rounded-full transition-all duration-300 animate-pulse`}
                  style={{ 
                    height: `${height}%`, 
                    animationDelay: `${index * 0.1}s` 
                  }}
                />
              ))}
            </div>
          )}
          
          <p className="text-sm text-muted-foreground mb-4">
            {isRecording 
              ? "Recording... Tap to stop" 
              : audioBlob 
                ? "Recording ready. Upload to transcribe" 
                : "Tap to start recording your thoughts, tasks, or ideas"
            }
          </p>
          
          {/* Recording Error */}
          {recordingError && (
            <Alert className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{recordingError}</AlertDescription>
            </Alert>
          )}
          
          {/* Audio playback and upload controls */}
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
                  className="bg-primary hover:bg-primary/90"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-background border-t-transparent" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 mr-2" />
                      Upload & Transcribe
                    </>
                  )}
                </Button>
              </div>
              
              {/* Audio element for playback */}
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
          
          {/* Processing Results */}
          {processingResults && (
            <div className="space-y-4 text-left">
              <div className="bg-muted rounded-lg p-4">
                <h4 className="text-sm font-medium mb-2">Transcription:</h4>
                <p className="text-sm text-muted-foreground">
                  "{processingResults.voiceMemo.transcription}"
                </p>
                {processingResults.voiceMemo.category && (
                  <div className="mt-2">
                    <Badge className={getCategoryColor(processingResults.voiceMemo.category)}>
                      {processingResults.voiceMemo.category}
                    </Badge>
                  </div>
                )}
              </div>
              
              {processingResults.suggestions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-sm font-medium">AI Suggestions:</h4>
                  {processingResults.suggestions.map((suggestion, index) => (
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
            <div className="py-4">
              <div className="text-center mb-4">
                <h3 className="font-medium mb-2">Manual Transcription</h3>
                <p className="text-sm text-muted-foreground">
                  Play your recording and type what you hear, or enter any voice memo content manually.
                </p>
              </div>

              {audioUrl && (
                <div className="flex items-center justify-center gap-4 mb-4">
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
