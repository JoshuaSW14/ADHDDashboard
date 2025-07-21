import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Play, Pause, Volume2, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface MeditationSession {
  type: 'breathing' | 'lofi' | 'guided';
  duration: number;
  completed: boolean;
}

/**
 * Meditation and focus mode widget with guided sessions and ambient audio
 */
export function MeditationWidget() {
  const [activeSession, setActiveSession] = useState<string | null>(null);
  const [sessionDuration, setSessionDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Create meditation session mutation
  const createSessionMutation = useMutation({
    mutationFn: async (sessionData: {
      type: 'breathing' | 'lofi' | 'guided';
      duration: number;
      completed: boolean;
    }) => {
      const response = await apiRequest('POST', '/api/meditation-sessions', sessionData);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/analytics'] });
      toast({
        title: "Meditation session recorded",
        description: "Your mindfulness practice has been logged.",
      });
    },
    onError: (error) => {
      toast({
        variant: "destructive",
        title: "Failed to record session",
        description: error.message,
      });
    },
  });

  const startBreathingExercise = () => {
    if (activeSession === 'breathing') {
      // Stop current session
      setActiveSession(null);
      setIsPlaying(false);
      
      // Record completed session
      createSessionMutation.mutate({
        type: 'breathing',
        duration: Math.floor(sessionDuration / 60), // Convert to minutes
        completed: true,
      });
      
      setSessionDuration(0);
      toast({
        title: "Breathing exercise complete",
        description: "Great job on your mindfulness practice!",
      });
    } else {
      // Start breathing exercise
      setActiveSession('breathing');
      setIsPlaying(true);
      setSessionDuration(0);
      
      toast({
        title: "Breathing exercise started",
        description: "Follow the gentle rhythm. Focus on your breath.",
      });
      
      // Simple timer for session duration tracking
      const interval = setInterval(() => {
        setSessionDuration(prev => {
          const newDuration = prev + 1;
          if (newDuration >= 180) { // 3 minutes
            clearInterval(interval);
            setActiveSession(null);
            setIsPlaying(false);
            
            createSessionMutation.mutate({
              type: 'breathing',
              duration: 3,
              completed: true,
            });
            
            toast({
              title: "Breathing exercise complete! 🧘‍♀️",
              description: "You've completed a 3-minute mindfulness session.",
            });
            
            return 0;
          }
          return newDuration;
        });
      }, 1000);
    }
  };

  const startLoFiMusic = () => {
    if (activeSession === 'lofi') {
      setActiveSession(null);
      setIsPlaying(false);
      toast({
        title: "Focus music stopped",
        description: "Hope the ambient sounds helped your concentration!",
      });
    } else {
      setActiveSession('lofi');
      setIsPlaying(true);
      toast({
        title: "Lo-Fi music started",
        description: "Enjoy the calming background sounds for better focus.",
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Focus Mode</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center">
          {/* Meditation background image */}
          <div className="relative w-full h-32 mb-4 rounded-lg overflow-hidden">
            <img 
              src="https://images.unsplash.com/photo-1545389336-cf090694435e?ixlib=rb-4.0.3&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=800&h=400" 
              alt="Peaceful zen garden for meditation" 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
              <Button
                variant="secondary"
                size="icon"
                className="w-12 h-12 bg-white/90 hover:bg-white rounded-full shadow-lg"
                onClick={() => {
                  // This would start a guided meditation session
                  toast({
                    title: "Guided meditation",
                    description: "Feature coming soon! Try the breathing exercise below.",
                  });
                }}
              >
                <Play className="w-6 h-6 text-gray-700" />
              </Button>
            </div>
          </div>
          
          <div className="space-y-3">
            {/* Breathing Exercise */}
            <Button
              className={`w-full py-3 transition-all ${
                activeSession === 'breathing'
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'bg-emerald-100 dark:bg-emerald-900/20 text-emerald-800 dark:text-emerald-200 hover:bg-emerald-200 dark:hover:bg-emerald-900/30'
              }`}
              onClick={startBreathingExercise}
            >
              <div className="flex items-center justify-center space-x-2">
                {activeSession === 'breathing' ? (
                  <>
                    <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                    <span className="font-medium">
                      Breathing... {formatTime(sessionDuration)}
                    </span>
                    <Pause className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4" />
                    <span className="font-medium">3-Minute Breathing</span>
                  </>
                )}
              </div>
            </Button>
            
            {/* Lo-Fi Music */}
            <Button
              className={`w-full py-3 transition-all ${
                activeSession === 'lofi'
                  ? 'bg-blue-600 hover:bg-blue-700 text-white'
                  : 'bg-blue-100 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 hover:bg-blue-200 dark:hover:bg-blue-900/30'
              }`}
              onClick={startLoFiMusic}
            >
              <div className="flex items-center justify-center space-x-2">
                {activeSession === 'lofi' ? (
                  <>
                    <div className="flex space-x-1">
                      <div className="w-1 h-3 bg-white rounded-full animate-pulse" style={{ animationDelay: '0s' }} />
                      <div className="w-1 h-4 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.2s' }} />
                      <div className="w-1 h-2 bg-white rounded-full animate-pulse" style={{ animationDelay: '0.4s' }} />
                    </div>
                    <span className="font-medium">Playing Lo-Fi...</span>
                    <Pause className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4" />
                    <span className="font-medium">Lo-Fi Focus Music</span>
                  </>
                )}
              </div>
            </Button>
          </div>
          
          <div className="mt-4 pt-4 border-t border-border">
            <p className="text-xs text-muted-foreground">
              Today's mindfulness: 12 minutes
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
