import { useState, useEffect, useRef } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, RotateCcw, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface PomodoroPreset {
  work: number;
  break: number;
  label: string;
}

const PRESETS: Record<string, PomodoroPreset> = {
  '25-5': { work: 25, break: 5, label: '25/5 min' },
  '15-3': { work: 15, break: 3, label: '15/3 min' },
  '50-10': { work: 50, break: 10, label: '50/10 min' },
};

/**
 * Pomodoro timer with reflection prompts after completion
 */
export function PomodoroTimer() {
  const [selectedPreset, setSelectedPreset] = useState('25-5');
  const [timeLeft, setTimeLeft] = useState(PRESETS['25-5'].work * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionType, setSessionType] = useState<'work' | 'break'>('work');
  const [sessionCount, setSessionCount] = useState(0);
  const [currentSessionId, setCurrentSessionId] = useState<number | null>(null);
  const [showReflectionModal, setShowReflectionModal] = useState(false);
  const [focusRating, setFocusRating] = useState<number | null>(null);
  const [reflection, setReflection] = useState('');

  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Create pomodoro session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: {
      duration: number;
      sessionType: 'work' | 'break';
    }) => {
      const response = await apiRequest('POST', '/api/pomodoro-sessions', sessionData);
      return response.json();
    },
    onSuccess: (session) => {
      setCurrentSessionId(session.id);
    },
  });

  // Update pomodoro session mutation
  const updateSessionMutation = useMutation({
    mutationFn: async (data: {
      id: number;
      completed: boolean;
      focusRating?: number;
      reflection?: string;
    }) => {
      const response = await apiRequest('PATCH', `/api/pomodoro-sessions/${data.id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
      toast({
        title: "Session saved",
        description: "Your focus session has been recorded.",
      });
    },
  });

  // Timer effect
  useEffect(() => {
    if (isActive && timeLeft > 0) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    };
  }, [isActive, timeLeft]);

  // Handle session completion
  useEffect(() => {
    if (timeLeft === 0 && isActive) {
      handleSessionComplete();
    }
  }, [timeLeft, isActive]);

  const handleSessionComplete = () => {
    setIsActive(false);
    
    if (sessionType === 'work') {
      // Work session completed - show reflection modal
      setSessionCount(prev => prev + 1);
      setShowReflectionModal(true);
      
      // Play completion sound (if supported)
      try {
        const audio = new Audio();
        audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhGTGH4vbLdyAAEIJQSjHzm9zWo3wEME4F2BF/5kUdEHKJ0vLOc1wCLI7k+O2UQhEMUKzk9U';
        audio.play().catch(() => {
          // Ignore audio play errors
        });
      } catch (error) {
        // Ignore audio errors
      }

      toast({
        title: "Work session complete! 🎉",
        description: "Great job on your focus session!",
      });
    } else {
      // Break completed - start next work session
      toast({
        title: "Break complete",
        description: "Ready for the next focus session?",
      });
      switchToWorkSession();
    }
  };

  const startTimer = () => {
    if (!isActive && !currentSessionId) {
      // Create new session
      const preset = PRESETS[selectedPreset];
      const duration = sessionType === 'work' ? preset.work : preset.break;
      
      createSessionMutation.mutate({
        duration,
        sessionType,
      });
    }
    setIsActive(true);
  };

  const pauseTimer = () => {
    setIsActive(false);
  };

  const resetTimer = () => {
    setIsActive(false);
    const preset = PRESETS[selectedPreset];
    const duration = sessionType === 'work' ? preset.work : preset.break;
    setTimeLeft(duration * 60);
    setCurrentSessionId(null);
    setFocusRating(null);
    setReflection('');
  };

  const switchToBreakSession = () => {
    const preset = PRESETS[selectedPreset];
    setSessionType('break');
    setTimeLeft(preset.break * 60);
    setIsActive(true);
    setCurrentSessionId(null);
  };

  const switchToWorkSession = () => {
    const preset = PRESETS[selectedPreset];
    setSessionType('work');
    setTimeLeft(preset.work * 60);
    setIsActive(false);
    setCurrentSessionId(null);
  };

  const handlePresetChange = (value: string) => {
    if (!isActive) {
      setSelectedPreset(value);
      const preset = PRESETS[value];
      const duration = sessionType === 'work' ? preset.work : preset.break;
      setTimeLeft(duration * 60);
    }
  };

  const handleSaveReflection = () => {
    if (currentSessionId) {
      updateSessionMutation.mutate({
        id: currentSessionId,
        completed: true,
        focusRating: focusRating || undefined,
        reflection: reflection || undefined,
      });
    }
    
    setShowReflectionModal(false);
    setFocusRating(null);
    setReflection('');
    
    // Offer to start break
    if (sessionCount < 4) {
      switchToBreakSession();
    } else {
      // Longer break after 4 sessions
      toast({
        title: "Time for a longer break!",
        description: "You've completed 4 focus sessions. Take a 30-minute break.",
      });
      resetTimer();
      setSessionCount(0);
    }
  };

  const handleSkipReflection = () => {
    if (currentSessionId) {
      updateSessionMutation.mutate({
        id: currentSessionId,
        completed: true,
      });
    }
    
    setShowReflectionModal(false);
    setFocusRating(null);
    setReflection('');
    switchToBreakSession();
  };

  // Format time display
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const preset = PRESETS[selectedPreset];
  const totalSeconds = (sessionType === 'work' ? preset.work : preset.break) * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;
  const circumference = 2 * Math.PI * 50;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  return (
    <>
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Focus Timer</CardTitle>
            <Select
              value={selectedPreset}
              onValueChange={handlePresetChange}
              disabled={isActive}
            >
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.entries(PRESETS).map(([key, preset]) => (
                  <SelectItem key={key} value={key}>
                    {preset.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            {/* Circular Progress Ring */}
            <div className="relative w-48 h-48 mx-auto mb-6">
              <svg className="w-48 h-48 transform -rotate-90" viewBox="0 0 120 120">
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  className="text-muted/20"
                />
                <circle
                  cx="60"
                  cy="60"
                  r="50"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="8"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className={`transition-all duration-1000 ease-linear ${
                    sessionType === 'work' ? 'text-primary' : 'text-emerald-500'
                  }`}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <div className="text-3xl font-bold text-foreground">{formatTime(timeLeft)}</div>
                <div className="text-sm text-muted-foreground">
                  {sessionType === 'work' ? 'Focus Session' : 'Break Time'}
                </div>
              </div>
            </div>
            
            <div className="flex justify-center space-x-4 mb-4">
              {!isActive ? (
                <Button
                  onClick={startTimer}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-3"
                  disabled={createSessionMutation.isPending}
                >
                  <Play className="w-5 h-5 mr-2" />
                  Start
                </Button>
              ) : (
                <Button
                  onClick={pauseTimer}
                  variant="outline"
                  className="px-6 py-3"
                >
                  <Pause className="w-5 h-5 mr-2" />
                  Pause
                </Button>
              )}
              
              <Button
                onClick={resetTimer}
                variant="outline"
                className="px-6 py-3"
                disabled={isActive}
              >
                <RotateCcw className="w-5 h-5 mr-2" />
                Reset
              </Button>
            </div>
            
            <p className="text-sm text-muted-foreground">
              Session {sessionCount + 1} of 4 today
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Reflection Modal */}
      <Dialog open={showReflectionModal} onOpenChange={setShowReflectionModal}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Session Complete! 🎉</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <p className="text-muted-foreground">
              Great job on your focus session! How did it go?
            </p>
            
            <div>
              <Label className="text-sm font-medium">Rate your focus (1-5):</Label>
              <div className="flex space-x-2 mt-2">
                {[1, 2, 3, 4, 5].map((rating) => (
                  <Button
                    key={rating}
                    variant={focusRating === rating ? "default" : "outline"}
                    size="sm"
                    className="w-8 h-8 p-0"
                    onClick={() => setFocusRating(rating)}
                  >
                    {rating}
                  </Button>
                ))}
              </div>
            </div>
            
            <div>
              <Label htmlFor="reflection" className="text-sm font-medium">
                Quick reflection:
              </Label>
              <Textarea
                id="reflection"
                placeholder="What worked well? Any distractions?"
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="mt-2 resize-none"
                rows={3}
              />
            </div>
            
            <div className="flex space-x-3">
              <Button
                onClick={handleSaveReflection}
                className="flex-1"
                disabled={updateSessionMutation.isPending}
              >
                Save & Continue
              </Button>
              <Button
                variant="outline"
                onClick={handleSkipReflection}
              >
                Skip
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
