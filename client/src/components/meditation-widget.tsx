import { useState, useRef, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, Square, Headphones, Volume2, VolumeX } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Slider } from '@/components/ui/slider';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface MeditationSession {
  type: string;
  duration: number;
  completed: boolean;
}

interface LoFiAudioManager {
  audioContext: AudioContext | null;
  oscillators: OscillatorNode[];
  gainNodes: GainNode[];
  isPlaying: boolean;
}

export function MeditationWidget() {
  const [selectedType, setSelectedType] = useState('breathing');
  const [isActive, setIsActive] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(300); // 5 minutes default
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale' | 'pause'>('inhale');
  const [breathingProgress, setBreathingProgress] = useState(0);
  const [isLoFiPlaying, setIsLoFiPlaying] = useState(false);
  const [volume, setVolume] = useState([50]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const breathingTimerRef = useRef<NodeJS.Timeout | null>(null);
  const loFiManagerRef = useRef<LoFiAudioManager>({
    audioContext: null,
    oscillators: [],
    gainNodes: [],
    isPlaying: false
  });
  
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const durations = [
    { label: '3 minutes', value: 180 },
    { label: '5 minutes', value: 300 },
    { label: '10 minutes', value: 600 },
    { label: '15 minutes', value: 900 },
    { label: '20 minutes', value: 1200 },
  ];

  const meditationTypes = [
    { label: 'Breathing Exercise', value: 'breathing' },
    { label: 'Body Scan', value: 'body-scan' },
    { label: 'Mindfulness', value: 'mindfulness' },
    { label: 'Focus Session', value: 'focus' },
  ];

  // Create meditation session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (session: MeditationSession) => {
      const response = await apiRequest('POST', '/api/meditation-sessions', session);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/analytics/weekly'] });
      toast({
        title: "Session completed",
        description: "Great job on completing your meditation session!",
      });
    },
  });

  // Initialize lo-fi audio manager
  const initializeLoFiAudio = () => {
    if (loFiManagerRef.current.audioContext) return;

    try {
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
      loFiManagerRef.current.audioContext = audioContext;
    } catch (error) {
      console.error('Failed to initialize audio context:', error);
      toast({
        title: "Audio unavailable",
        description: "Lo-fi music is not supported in your browser",
        variant: "destructive",
      });
    }
  };

  // Create lo-fi ambient sounds
  const startLoFiAudio = () => {
    const manager = loFiManagerRef.current;
    if (!manager.audioContext || manager.isPlaying) return;

    try {
      // Create multiple oscillators for layered ambient sound
      const frequencies = [55, 82.41, 110, 146.83]; // Bass notes in Am scale
      
      manager.oscillators = [];
      manager.gainNodes = [];

      frequencies.forEach((freq, index) => {
        const oscillator = manager.audioContext!.createOscillator();
        const gainNode = manager.audioContext!.createGain();
        const filterNode = manager.audioContext!.createBiquadFilter();

        oscillator.type = index % 2 === 0 ? 'sine' : 'triangle';
        oscillator.frequency.setValueAtTime(freq, manager.audioContext!.currentTime);
        
        // Add slight detuning for warmth
        oscillator.detune.setValueAtTime(Math.random() * 10 - 5, manager.audioContext!.currentTime);

        filterNode.type = 'lowpass';
        filterNode.frequency.setValueAtTime(800, manager.audioContext!.currentTime);
        filterNode.Q.setValueAtTime(0.5, manager.audioContext!.currentTime);

        // Very low volume for ambient background
        const baseVolume = (volume[0] / 100) * 0.05; // Max 5% volume
        gainNode.gain.setValueAtTime(baseVolume * (1 - index * 0.2), manager.audioContext!.currentTime);

        oscillator.connect(filterNode);
        filterNode.connect(gainNode);
        gainNode.connect(manager.audioContext!.destination);

        oscillator.start();
        manager.oscillators.push(oscillator);
        manager.gainNodes.push(gainNode);
      });

      manager.isPlaying = true;
      setIsLoFiPlaying(true);
    } catch (error) {
      console.error('Failed to start lo-fi audio:', error);
      toast({
        title: "Audio error",
        description: "Failed to start lo-fi music",
        variant: "destructive",
      });
    }
  };

  // Stop lo-fi audio with proper cleanup
  const stopLoFiAudio = () => {
    const manager = loFiManagerRef.current;
    if (!manager.isPlaying) return;

    try {
      // Fade out gracefully
      manager.gainNodes.forEach((gainNode, index) => {
        gainNode.gain.exponentialRampToValueAtTime(
          0.001, 
          manager.audioContext!.currentTime + 0.5
        );
      });

      // Stop and disconnect after fade
      setTimeout(() => {
        manager.oscillators.forEach(osc => {
          try {
            osc.stop();
            osc.disconnect();
          } catch (e) {
            // Oscillator may already be stopped
          }
        });
        
        manager.gainNodes.forEach(gain => {
          try {
            gain.disconnect();
          } catch (e) {
            // May already be disconnected
          }
        });

        manager.oscillators = [];
        manager.gainNodes = [];
        manager.isPlaying = false;
        setIsLoFiPlaying(false);
      }, 500);
    } catch (error) {
      console.error('Error stopping lo-fi audio:', error);
      // Force cleanup
      manager.oscillators = [];
      manager.gainNodes = [];
      manager.isPlaying = false;
      setIsLoFiPlaying(false);
    }
  };

  // Update volume
  useEffect(() => {
    const manager = loFiManagerRef.current;
    if (manager.isPlaying && manager.gainNodes.length > 0) {
      const baseVolume = (volume[0] / 100) * 0.05;
      manager.gainNodes.forEach((gainNode, index) => {
        gainNode.gain.setValueAtTime(
          baseVolume * (1 - index * 0.2), 
          manager.audioContext!.currentTime
        );
      });
    }
  }, [volume]);

  // Breathing exercise timing
  const breathingCycle = {
    inhale: 4000,
    hold: 2000,
    exhale: 6000,
    pause: 1000
  };

  const startBreathingTimer = () => {
    const phases: Array<keyof typeof breathingCycle> = ['inhale', 'hold', 'exhale', 'pause'];
    let currentPhaseIndex = 0;
    let phaseStartTime = Date.now();

    const updateBreathing = () => {
      const currentPhase = phases[currentPhaseIndex];
      const phaseDuration = breathingCycle[currentPhase];
      const elapsed = Date.now() - phaseStartTime;
      const progress = Math.min(elapsed / phaseDuration, 1);

      setBreathingPhase(currentPhase);
      setBreathingProgress(progress);

      if (progress >= 1) {
        currentPhaseIndex = (currentPhaseIndex + 1) % phases.length;
        phaseStartTime = Date.now();
      }

      if (isActive) {
        breathingTimerRef.current = setTimeout(updateBreathing, 50);
      }
    };

    updateBreathing();
  };

  const startMeditation = () => {
    setIsActive(true);
    
    // Start countdown timer
    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          stopMeditation(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    // Start breathing timer if breathing exercise
    if (selectedType === 'breathing') {
      startBreathingTimer();
    }

    toast({
      title: "Session started",
      description: `${timeRemaining / 60} minute ${meditationTypes.find(t => t.value === selectedType)?.label} session begun`,
    });
  };

  const stopMeditation = (completed = false) => {
    setIsActive(false);
    
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }

    if (breathingTimerRef.current) {
      clearTimeout(breathingTimerRef.current);
      breathingTimerRef.current = null;
    }

    // Stop lo-fi music when meditation ends
    if (isLoFiPlaying) {
      stopLoFiAudio();
    }

    if (completed) {
      // Log meditation session
      const originalDuration = durations.find(d => d.value === timeRemaining + (Date.now() - (timerRef.current ? Date.now() : Date.now())))?.value || 300;
      createSessionMutation.mutate({
        type: selectedType,
        duration: Math.floor(originalDuration / 60),
        completed: true,
      });
    }

    // Reset state
    setBreathingPhase('inhale');
    setBreathingProgress(0);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getBreathingInstruction = () => {
    switch (breathingPhase) {
      case 'inhale': return 'Breathe In...';
      case 'hold': return 'Hold...';
      case 'exhale': return 'Breathe Out...';
      case 'pause': return 'Pause...';
      default: return 'Focus...';
    }
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopLoFiAudio();
      if (timerRef.current) clearInterval(timerRef.current);
      if (breathingTimerRef.current) clearTimeout(breathingTimerRef.current);
    };
  }, []);

  return (
    <Card className="w-full h-fit">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Headphones className="h-5 w-5" />
          Meditation & Focus
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isActive ? (
          <>
            <div className="space-y-3">
              <div>
                <label className="text-sm font-medium">Session Type</label>
                <Select value={selectedType} onValueChange={setSelectedType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {meditationTypes.map(type => (
                      <SelectItem key={type.value} value={type.value}>
                        {type.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium">Duration</label>
                <Select value={timeRemaining.toString()} onValueChange={(value) => setTimeRemaining(parseInt(value))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {durations.map(duration => (
                      <SelectItem key={duration.value} value={duration.value.toString()}>
                        {duration.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium">Lo-Fi Focus Music</label>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!isLoFiPlaying) {
                        initializeLoFiAudio();
                        startLoFiAudio();
                      } else {
                        stopLoFiAudio();
                      }
                    }}
                  >
                    {isLoFiPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                </div>
                
                {isLoFiPlaying && (
                  <div className="space-y-1">
                    <label className="text-xs text-muted-foreground">Volume</label>
                    <Slider
                      value={volume}
                      onValueChange={setVolume}
                      max={100}
                      step={1}
                      className="w-full"
                    />
                  </div>
                )}
              </div>
            </div>

            <Button onClick={startMeditation} className="w-full">
              <Play className="mr-2 h-4 w-4" />
              Start Session
            </Button>
          </>
        ) : (
          <>
            <div className="text-center space-y-4">
              <div className="text-3xl font-mono font-bold">
                {formatTime(timeRemaining)}
              </div>
              
              {selectedType === 'breathing' && (
                <div className="space-y-3">
                  <div className="text-lg font-medium">
                    {getBreathingInstruction()}
                  </div>
                  
                  <div className="flex justify-center">
                    <div 
                      className="w-24 h-24 rounded-full border-4 border-primary transition-all duration-100"
                      style={{
                        transform: `scale(${0.8 + (breathingProgress * 0.4)})`,
                        opacity: 0.7 + (breathingProgress * 0.3)
                      }}
                    />
                  </div>
                </div>
              )}
              
              {selectedType !== 'breathing' && (
                <div className="text-muted-foreground">
                  Focus on your {selectedType === 'focus' ? 'breath and let go of distractions' : selectedType.replace('-', ' ')}
                </div>
              )}
            </div>

            <div className="flex gap-2">
              <Button onClick={() => stopMeditation(false)} variant="outline" className="flex-1">
                <Square className="mr-2 h-4 w-4" />
                Stop
              </Button>
              <Button 
                variant="outline"
                size="sm"
                onClick={() => {
                  if (!isLoFiPlaying) {
                    initializeLoFiAudio();
                    startLoFiAudio();
                  } else {
                    stopLoFiAudio();
                  }
                }}
              >
                {isLoFiPlaying ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              </Button>
            </div>

            {isLoFiPlaying && (
              <div className="space-y-1">
                <label className="text-xs text-muted-foreground">Music Volume</label>
                <Slider
                  value={volume}
                  onValueChange={setVolume}
                  max={100}
                  step={1}
                  className="w-full"
                />
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}