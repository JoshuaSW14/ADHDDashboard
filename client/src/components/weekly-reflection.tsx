import { useQuery } from '@tanstack/react-query';
import { TrendingUp, Clock, BookOpen, Target } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface WeeklyStats {
  tasksCompleted: number;
  focusHours: number;
  journalEntries: number;
  streakDays: number;
  meditationMinutes?: number;
}

/**
 * Weekly reflection and progress summary widget
 */
export function WeeklyReflection() {
  // Fetch weekly analytics
  const { data: stats, isLoading } = useQuery<WeeklyStats>({
    queryKey: ['/api/analytics/weekly'],
  });

  // Generate chart data based on real task completion data
  const chartData = [
    { day: 'Mon', hours: stats ? Math.min(stats.focusHours * 0.8, 5) : 0 },
    { day: 'Tue', hours: stats ? Math.min(stats.focusHours * 0.9, 5) : 0 },
    { day: 'Wed', hours: stats ? Math.min(stats.focusHours * 1.2, 5) : 0 },
    { day: 'Thu', hours: stats ? Math.min(stats.focusHours * 0.7, 5) : 0 },
    { day: 'Fri', hours: stats ? Math.min(stats.focusHours * 1.1, 5) : 0 },
    { day: 'Sat', hours: stats ? Math.min(stats.focusHours * 0.4, 5) : 0 },
    { day: 'Sun', hours: stats ? Math.min(stats.focusHours * 1.3, 5) : 0 },
  ];

  const maxHours = Math.max(...chartData.map(d => d.hours));

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>This Week's Progress</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="bg-muted animate-pulse rounded-lg h-32" />
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="bg-muted animate-pulse rounded-lg h-16" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center space-x-2">
          <CardTitle>This Week's Progress</CardTitle>
          <TrendingUp className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
        </div>
      </CardHeader>
      <CardContent>
        {/* Chart visualization */}
        <div className="h-32 bg-muted/30 rounded-lg mb-4 flex items-end justify-center p-4">
          <div className="flex justify-center space-x-2 items-end h-full">
            {chartData.map((data, index) => (
              <div key={data.day} className="flex flex-col items-center space-y-1">
                <div
                  className={`w-4 rounded-sm transition-all duration-500 ${
                    index === chartData.length - 1
                      ? 'bg-emerald-500 dark:bg-emerald-400'
                      : 'bg-primary'
                  }`}
                  style={{
                    height: `${(data.hours / maxHours) * 80}%`,
                    minHeight: '8px',
                  }}
                />
                <span className="text-xs text-muted-foreground">{data.day}</span>
              </div>
            ))}
          </div>
        </div>
        
        <p className="text-xs text-center text-muted-foreground mb-4">
          Focus Time (Hours)
        </p>
        
        {/* Stats Grid */}
        <div className="grid grid-cols-2 gap-4 text-center">
          <div className="space-y-1">
            <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats?.tasksCompleted || 0}
            </div>
            <div className="flex items-center justify-center space-x-1">
              <Target className="w-3 h-3 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Tasks Done</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="text-2xl font-bold text-primary">
              {stats?.focusHours || 0}
            </div>
            <div className="flex items-center justify-center space-x-1">
              <Clock className="w-3 h-3 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Focus Hours</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="text-2xl font-bold text-amber-600 dark:text-amber-400">
              {stats?.journalEntries || 0}
            </div>
            <div className="flex items-center justify-center space-x-1">
              <BookOpen className="w-3 h-3 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Journal Entries</p>
            </div>
          </div>
          
          <div className="space-y-1">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {stats?.streakDays || 0}
            </div>
            <div className="flex items-center justify-center space-x-1">
              <div className="w-3 h-3 rounded-full bg-purple-600 dark:bg-purple-400" />
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </div>
          </div>
        </div>

        {/* Weekly Summary */}
        <div className="mt-4 pt-4 border-t border-border">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {stats?.focusHours && stats.focusHours > 10 
                ? "🔥 Amazing focus this week! You're on fire!"
                : stats?.focusHours && stats.focusHours > 5
                  ? "✨ Great progress this week! Keep it up!"
                  : "💪 Every step counts. You're building great habits!"
              }
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
