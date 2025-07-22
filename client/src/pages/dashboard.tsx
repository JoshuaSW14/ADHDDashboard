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
    <main className="min-h-screen w-full">
      <div className="max-w-7xl mx-auto container-responsive py-4 sm:py-6 lg:py-8">
        {/* Welcome Section */}
        <div className="relative rounded-2xl bg-gradient-to-br from-primary/10 to-primary/5 dark:from-primary/20 dark:to-primary/10 p-4 sm:p-6 lg:p-8 mb-6 lg:mb-8 overflow-hidden">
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
        
        <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-bold text-foreground mb-1 sm:mb-2 text-wrap">
              Good afternoon, Josh! 👋
            </h2>
            <p className="text-sm sm:text-base lg:text-lg text-muted-foreground text-wrap">
              You've completed 5 tasks today. Keep up the momentum!
            </p>
          </div>
          <div className="hidden sm:block lg:block flex-shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 bg-primary/20 dark:bg-primary/30 rounded-full flex items-center justify-center">
              <svg className="w-8 h-8 sm:w-12 sm:h-12 lg:w-16 lg:h-16 text-primary" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
            </div>
          </div>
        </div>
      </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
          {/* Left Column - Voice Memo & Quick Actions */}
          <div className="mobile-friendly-spacing">
            <VoiceMemoWidget />
            <JournalWidget />
          </div>

          {/* Center Column - Pomodoro Timer & Tasks */}
          <div className="mobile-friendly-spacing">
            <PomodoroTimer />
            <TaskWidget />
          </div>

          {/* Right Column - Meditation & Insights */}
          <div className="md:col-span-2 xl:col-span-1 mobile-friendly-spacing">
            <MeditationWidget />
            <AiInsights />
            <WeeklyReflection />
          </div>
        </div>

        {/* Quick Actions */}
        <Card className="mt-6 lg:mt-8">
          <CardContent className="p-4 sm:p-6">
            <h3 className="heading-responsive font-semibold mb-3 sm:mb-4">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-1 sm:space-y-2 p-2 sm:p-4 h-auto bg-primary/5 hover:bg-primary/10 border-primary/20 min-h-[80px] sm:min-h-[100px]"
              data-shortcut="add-task"
            >
              <Plus className="w-4 h-4 sm:w-6 sm:h-6 text-primary flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-primary text-center leading-tight">Add Task</span>
              <kbd className="text-xs text-muted-foreground bg-muted px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Ctrl+T
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-1 sm:space-y-2 p-2 sm:p-4 h-auto bg-emerald-50 dark:bg-emerald-900/20 hover:bg-emerald-100 dark:hover:bg-emerald-900/30 border-emerald-200 dark:border-emerald-700 min-h-[80px] sm:min-h-[100px]"
              data-shortcut="start-timer"
            >
              <Timer className="w-4 h-4 sm:w-6 sm:h-6 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-emerald-700 dark:text-emerald-300 text-center leading-tight">
                Quick Timer
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Ctrl+P
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-1 sm:space-y-2 p-2 sm:p-4 h-auto bg-amber-50 dark:bg-amber-900/20 hover:bg-amber-100 dark:hover:bg-amber-900/30 border-amber-200 dark:border-amber-700 min-h-[80px] sm:min-h-[100px]"
            >
              <Edit3 className="w-4 h-4 sm:w-6 sm:h-6 text-amber-600 dark:text-amber-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-amber-700 dark:text-amber-300 text-center leading-tight">
                Journal
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Ctrl+J
              </kbd>
            </Button>
            
            <Button
              variant="outline"
              className="flex flex-col items-center space-y-1 sm:space-y-2 p-2 sm:p-4 h-auto bg-purple-50 dark:bg-purple-900/20 hover:bg-purple-100 dark:hover:bg-purple-900/30 border-purple-200 dark:border-purple-700 min-h-[80px] sm:min-h-[100px]"
            >
              <Download className="w-4 h-4 sm:w-6 sm:h-6 text-purple-600 dark:text-purple-400 flex-shrink-0" />
              <span className="text-xs sm:text-sm font-medium text-purple-700 dark:text-purple-300 text-center leading-tight">
                Export Data
              </span>
              <kbd className="text-xs text-muted-foreground bg-muted px-1.5 sm:px-2 py-0.5 sm:py-1 rounded">
                Ctrl+E
              </kbd>
            </Button>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <footer className="mt-8 sm:mt-12 text-center text-sm text-muted-foreground">
          <p>FocusNest - ADHD-Friendly Productivity Dashboard</p>
          <p className="mt-1">Built with React, Express.js, and ❤️ for neurodivergent minds</p>
        </footer>
      </div>
    </main>
  );
}
