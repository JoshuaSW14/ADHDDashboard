import { VoiceMemoWidget } from "@/components/voice-memo-widget";
import { JournalWidget } from "@/components/journal-widget";
import { PomodoroTimer } from "@/components/pomodoro-timer";
import { TaskWidget } from "@/components/task-widget";
import { MeditationWidget } from "@/components/meditation-widget";
import { AiInsights } from "@/components/ai-insights";
import { WeeklyReflection } from "@/components/weekly-reflection";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Timer, Edit3, Download } from "lucide-react";

/**
 * Main dashboard page with all productivity widgets
 */
export default function Dashboard() {
  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Welcome Section */}
      <div className="relative rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-8 mb-8 overflow-hidden">
        {/* Hero pattern background */}
        <div className="absolute inset-0 opacity-20">
          <div 
            className="w-full h-full"
            style={{
              backgroundImage: 'radial-gradient(circle at 1px 1px, hsl(var(--primary)) 1px, transparent 0)',
              backgroundSize: '20px 20px'
            }}
          />
        </div>
        
        <div className="relative flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold text-foreground mb-2">
              Good afternoon, Josh! 👋
            </h2>
            <p className="text-lg text-muted-foreground">
              You've completed 5 tasks today. Keep up the momentum!
            </p>
          </div>
          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-primary/20 dark:bg-primary/30 rounded-full flex items-center justify-center">
              <svg className="w-16 h-16 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Column - Voice Memo & Quick Actions */}
        <div className="space-y-6">
          <VoiceMemoWidget />
          <JournalWidget />
        </div>

        {/* Center Column - Pomodoro Timer & Tasks */}
        <div className="space-y-6">
          <PomodoroTimer />
          <TaskWidget />
        </div>

        {/* Right Column - Meditation & Insights */}
        <div className="space-y-6">
          <MeditationWidget />
          <AiInsights />
          <WeeklyReflection />
        </div>
      </div>

      {/* Quick Actions */}
      <Card className="mt-8">
        <CardContent className="p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-2 p-4 h-auto bg-primary/5 hover:bg-primary/10 border-primary/20"
              data-shortcut="add-task"
            >
              <Plus className="w-6 h-6 text-primary" />
              <span className="text-sm font-medium text-primary">Add Task</span>
              <kbd className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                Ctrl+T
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-2 p-4 h-auto bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700"
              data-shortcut="start-timer"
            >
              <Timer className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              <span className="text-sm font-medium text-emerald-700 dark:text-emerald-300">
                Quick Timer
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                Ctrl+P
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-2 p-4 h-auto bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-200 dark:border-amber-700"
            >
              <Edit3 className="w-6 h-6 text-amber-600 dark:text-amber-400" />
              <span className="text-sm font-medium text-amber-700 dark:text-amber-300">
                Journal
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                Ctrl+J
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-2 p-4 h-auto bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 border-purple-200 dark:border-purple-700"
            >
              <Download className="w-6 h-6 text-purple-600 dark:text-purple-400" />
              <span className="text-sm font-medium text-purple-700 dark:text-purple-300">
                Export Data
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-2 py-1 rounded">
                Ctrl+E
              </kbd>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Footer */}
      <footer className="mt-12 text-center text-sm text-muted-foreground">
        <p>FocusNest - ADHD-Friendly Productivity Dashboard</p>
        <p className="mt-1">Built with React, Express.js, and ❤️ for neurodivergent minds</p>
      </footer>
    </main>
  );
}
