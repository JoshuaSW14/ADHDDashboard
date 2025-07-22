import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "next-themes";
import { NavigationHeader } from "@/components/navigation-header";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import Dashboard from "@/pages/dashboard";
import TasksPage from "@/pages/tasks";
import JournalPage from "@/pages/journal";
import InsightsPage from "@/pages/insights";
import VoiceMemosPage from "@/pages/voice-memos";
import ProjectsPage from "@/pages/projects";
import CalendarPage from "@/pages/calendar";
import NotFound from "@/pages/not-found";

/**
 * Keyboard shortcuts handler for the entire application
 */
function KeyboardShortcutsProvider() {
  useKeyboardShortcuts([
    {
      key: 't',
      ctrlKey: true,
      action: () => {
        // Focus on add task - this would typically trigger a task creation modal
        const addTaskButton = document.querySelector('[data-shortcut="add-task"]') as HTMLButtonElement;
        addTaskButton?.click();
      },
      description: 'Quick add task'
    },
    {
      key: 'p',
      ctrlKey: true,
      action: () => {
        // Start Pomodoro timer
        const timerButton = document.querySelector('[data-shortcut="start-timer"]') as HTMLButtonElement;
        timerButton?.click();
      },
      description: 'Quick start timer'
    },
    {
      key: 'j',
      ctrlKey: true,
      action: () => {
        // Focus journal input
        const journalTextarea = document.querySelector('[data-shortcut="journal"]') as HTMLTextAreaElement;
        journalTextarea?.focus();
      },
      description: 'Quick journal entry'
    },
    {
      key: 'e',
      ctrlKey: true,
      action: () => {
        // Export data - this would typically trigger a download
        console.log('Export data shortcut triggered');
        // TODO: Implement actual data export functionality
      },
      description: 'Export data'
    }
  ]);

  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/tasks" component={TasksPage} />
      <Route path="/journal" component={JournalPage} />
      <Route path="/insights" component={InsightsPage} />
      <Route path="/voice-memos" component={VoiceMemosPage} />
      <Route path="/projects" component={ProjectsPage} />
      <Route path="/calendar" component={CalendarPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
        enableSystem
        disableTransitionOnChange
      >
        <TooltipProvider>
          <div className="min-h-screen bg-background text-foreground">
            <NavigationHeader />
            <KeyboardShortcutsProvider />
            <Router />
          </div>
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
