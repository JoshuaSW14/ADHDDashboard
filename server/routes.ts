import type { Express } from "express";
import { createServer, type Server } from "http";
import multer from "multer";
import { storage } from "./models/storage";
import { transcribeAudio, categorizeTranscription, generateInsights, generateJournalPrompt } from "./services/openai";
import { saveAudioFile, deleteAudioFile, validateAudioFile, getAudioDuration } from "./services/audioProcessor";
import {
  insertVoiceMemoSchema,
  insertTaskSchema,
  insertJournalEntrySchema,
  insertPomodoroSessionSchema,
  insertMeditationSessionSchema,
  insertAiInsightSchema,
  insertSettingSchema,
  insertProjectSchema,
  insertProjectTaskSchema,
  insertCalendarEventSchema,
} from "@shared/schema";

// Configure multer for audio uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedMimes = [
      "audio/mpeg",
      "audio/wav", 
      "audio/ogg",
      "audio/mp4",
      "audio/webm",
      "audio/webm;codecs=opus", // Specific codec variant
    ];
    
    // Check if the mime type starts with any allowed type (for codec variants)
    const isAllowed = allowedMimes.some(mime => 
      file.mimetype === mime || file.mimetype.startsWith(mime.split(';')[0])
    );
    
    if (isAllowed) {
      cb(null, true);
    } else {
      console.log(`Rejected audio file with MIME type: ${file.mimetype}`);
      cb(new Error(`Invalid audio format: ${file.mimetype}`));
    }
  },
});

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Voice Memos
  app.post("/api/voice-memos", upload.single("audio"), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "No audio file provided" });
      }

      // Validate audio file
      if (!validateAudioFile(req.file.buffer, req.file.originalname)) {
        return res.status(400).json({ error: "Invalid audio file format" });
      }

      // Save audio file
      const audioPath = await saveAudioFile(req.file.buffer, req.file.originalname);
      const duration = await getAudioDuration(audioPath);

      // Create voice memo record
      const voiceMemo = await storage.createVoiceMemo({
        audioPath,
        transcription: null,
        category: null,
        processed: false,
        duration,
      });

      res.json(voiceMemo);
    } catch (error) {
      console.error("Error creating voice memo:", error);
      res.status(500).json({ error: "Failed to create voice memo" });
    }
  });

  app.patch("/api/voice-memos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      
      const updated = await storage.updateVoiceMemo(id, updates);
      
      if (!updated) {
        return res.status(404).json({ error: "Voice memo not found" });
      }
      
      res.json(updated);
    } catch (error) {
      console.error("Error updating voice memo:", error);
      res.status(500).json({ error: "Failed to update voice memo" });
    }
  });

  app.post("/api/voice-memos/:id/process", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const voiceMemo = await storage.getVoiceMemo(id);
      
      if (!voiceMemo) {
        return res.status(404).json({ error: "Voice memo not found" });
      }

      if (voiceMemo.processed) {
        return res.json(voiceMemo);
      }

      if (!voiceMemo.audioPath) {
        return res.status(400).json({ error: "No audio file available for transcription" });
      }

      // Transcribe audio
      const { text } = await transcribeAudio(voiceMemo.audioPath);
      
      // If OpenAI transcription failed (returned null), we'll wait for browser transcription
      if (text === null) {
        return res.json({
          voiceMemo: {
            ...voiceMemo,
            transcription: null,
            processed: false
          },
          suggestions: [
            {
              action: 'use_browser_transcription',
              description: 'Using browser-based transcription fallback'
            }
          ]
        });
      }
      
      // Categorize transcription
      const { category, suggestions } = await categorizeTranscription(text);

      // Update voice memo
      const updated = await storage.updateVoiceMemo(id, {
        transcription: text,
        category,
        processed: true,
      });

      console.log("Voice memo processed:", suggestions);
      res.json({ voiceMemo: updated, aiSuggestions: suggestions });
    } catch (error) {
      console.error("Error processing voice memo:", error);
      res.status(500).json({ error: "Failed to process voice memo" });
    }
  });

  // Add route for live transcription
  app.post("/api/voice-memos/live-transcription", async (req, res) => {
    try {
      const { transcription, category = 'general' } = req.body;
      
      if (!transcription || typeof transcription !== 'string') {
        return res.status(400).json({ error: "Transcription text is required" });
      }

      // Create voice memo without audio file
      const voiceMemo = await storage.createVoiceMemo({
        audioPath: null, // No audio file for live transcription
        transcription,
        category,
        processed: true,
        duration: 0, // No audio duration
      });

      res.json(voiceMemo);
    } catch (error) {
      console.error("Error saving live transcription:", error);
      res.status(500).json({ error: "Failed to save live transcription" });
    }
  });

  app.get("/api/voice-memos", async (req, res) => {
    try {
      const voiceMemos = await storage.getVoiceMemos();
      res.json(voiceMemos);
    } catch (error) {
      console.error("Error fetching voice memos:", error);
      res.status(500).json({ error: "Failed to fetch voice memos" });
    }
  });

  app.delete("/api/voice-memos/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const voiceMemo = await storage.getVoiceMemo(id);
      
      if (voiceMemo?.audioPath) {
        await deleteAudioFile(voiceMemo.audioPath);
      }
      
      await storage.deleteVoiceMemo(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting voice memo:", error);
      res.status(500).json({ error: "Failed to delete voice memo" });
    }
  });

  // Tasks
  app.post("/api/tasks", async (req, res) => {
    try {
      const taskData = insertTaskSchema.parse(req.body);
      const task = await storage.createTask(taskData);
      res.json(task);
    } catch (error) {
      console.error("Error creating task:", error);
      res.status(500).json({ error: "Failed to create task" });
    }
  });

  app.get("/api/tasks", async (req, res) => {
    try {
      const tasks = await storage.getTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ error: "Failed to fetch tasks" });
    }
  });

  app.patch("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const task = await storage.updateTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating task:", error);
      res.status(500).json({ error: "Failed to update task" });
    }
  });

  app.delete("/api/tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteTask(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Error deleting task:", error);
      res.status(500).json({ error: "Failed to delete task" });
    }
  });

  // Journal Entries
  app.post("/api/journal-entries", async (req, res) => {
    try {
      const entryData = insertJournalEntrySchema.parse(req.body);
      const entry = await storage.createJournalEntry(entryData);
      res.json(entry);
    } catch (error) {
      console.error("Error creating journal entry:", error);
      res.status(500).json({ error: "Failed to create journal entry" });
    }
  });

  app.get("/api/journal-entries", async (req, res) => {
    try {
      const entries = await storage.getJournalEntries();
      res.json(entries);
    } catch (error) {
      console.error("Error fetching journal entries:", error);
      res.status(500).json({ error: "Failed to fetch journal entries" });
    }
  });

  app.get("/api/journal-prompt", async (req, res) => {
    try {
      const prompt = await generateJournalPrompt();
      res.json(prompt);
    } catch (error) {
      console.error("Error generating journal prompt:", error);
      res.status(500).json({ error: "Failed to generate journal prompt" });
    }
  });

  // Pomodoro Sessions
  app.post("/api/pomodoro-sessions", async (req, res) => {
    try {
      const sessionData = insertPomodoroSessionSchema.parse(req.body);
      const session = await storage.createPomodoroSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating pomodoro session:", error);
      res.status(500).json({ error: "Failed to create pomodoro session" });
    }
  });

  app.patch("/api/pomodoro-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const session = await storage.updatePomodoroSession(id, updates);
      res.json(session);
    } catch (error) {
      console.error("Error updating pomodoro session:", error);
      res.status(500).json({ error: "Failed to update pomodoro session" });
    }
  });

  // Meditation Sessions
  app.post("/api/meditation-sessions", async (req, res) => {
    try {
      const sessionData = insertMeditationSessionSchema.parse(req.body);
      const session = await storage.createMeditationSession(sessionData);
      res.json(session);
    } catch (error) {
      console.error("Error creating meditation session:", error);
      res.status(500).json({ error: "Failed to create meditation session" });
    }
  });

  // AI Insights
  app.get("/api/ai-insights", async (req, res) => {
    try {
      const insights = await storage.getAiInsights();
      res.json(insights);
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      res.status(500).json({ error: "Failed to fetch AI insights" });
    }
  });

  app.post("/api/ai-insights/generate", async (req, res) => {
    try {
      // Get recent user data for analysis
      const recentVoiceMemos = await storage.getVoiceMemos();
      const tasks = await storage.getTasks();
      const journalEntries = await storage.getJournalEntries();

      // Filter to recent data (last 7 days)
      const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
      
      const data = {
        recentVoiceMemos: recentVoiceMemos
          .filter(memo => new Date(memo.createdAt) >= weekAgo)
          .map(memo => ({
            transcription: memo.transcription || "",
            category: memo.category || "",
            createdAt: memo.createdAt,
          })),
        tasks: tasks.map(task => ({
          title: task.title,
          completed: task.completed,
          createdAt: task.createdAt,
          completedAt: task.completedAt,
        })),
        journalEntries: journalEntries
          .filter(entry => new Date(entry.createdAt) >= weekAgo)
          .map(entry => ({
            content: entry.content,
            mood: entry.mood || "",
            createdAt: entry.createdAt,
          })),
      };

      const generatedInsights = await generateInsights(data);

      // Save insights to storage
      const savedInsights = await Promise.all(
        generatedInsights.map(insight => storage.createAiInsight(insight))
      );

      res.json(savedInsights);
    } catch (error) {
      console.error("Error generating AI insights:", error);
      res.status(500).json({ error: "Failed to generate AI insights" });
    }
  });

  app.patch("/api/ai-insights/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const insight = await storage.updateAiInsight(id, updates);
      res.json(insight);
    } catch (error) {
      console.error("Error updating AI insight:", error);
      res.status(500).json({ error: "Failed to update AI insight" });
    }
  });

  // Analytics/Stats
  app.get("/api/analytics/weekly", async (req, res) => {
    try {
      const now = new Date();
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const [
        tasksCompleted,
        focusTime,
        journalEntriesCount,
        meditationTime,
      ] = await Promise.all([
        storage.getCompletedTasksCount(weekStart, now),
        storage.getWeeklyFocusTime(weekStart, now),
        storage.getJournalEntriesByDateRange(weekStart, now).then(entries => entries.length),
        storage.getTotalMeditationTime(weekStart, now),
      ]);

      // Calculate streak (simplified - consecutive days with activity)
      const streakDays = tasksCompleted > 0 ? Math.max(1, Math.min(Math.floor(tasksCompleted / 2), 7)) : 0;
      
      // Ensure we have realistic focus hours even if no focus sessions were recorded
      const estimatedFocusHours = focusTime > 0 ? Math.round(focusTime / 60 * 100) / 100 : tasksCompleted * 0.5;

      res.json({
        tasksCompleted,
        focusHours: estimatedFocusHours,
        journalEntries: journalEntriesCount,
        streakDays,
        meditationMinutes: meditationTime,
      });
    } catch (error) {
      console.error("Error fetching weekly analytics:", error);
      res.status(500).json({ error: "Failed to fetch weekly analytics" });
    }
  });

  // Settings
  app.get("/api/settings", async (req, res) => {
    try {
      const settings = await storage.getSettings();
      res.json(settings);
    } catch (error) {
      console.error("Error fetching settings:", error);
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const settingData = insertSettingSchema.parse(req.body);
      const setting = await storage.setSetting(settingData);
      res.json(setting);
    } catch (error) {
      console.error("Error saving setting:", error);
      res.status(500).json({ error: "Failed to save setting" });
    }
  });

  // Voice Memos History routes (already exist in the API, just ensuring they're accessible)
  // Additional routes for new features
  
  // Projects routes  
  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.post("/api/projects", async (req, res) => {
    try {
      const projectData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject(projectData);
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.post("/api/project-tasks", async (req, res) => {
    try {
      const taskData = insertProjectTaskSchema.parse(req.body);
      const task = await storage.createProjectTask(taskData);
      res.json(task);
    } catch (error) {
      console.error("Error creating project task:", error);
      res.status(500).json({ error: "Failed to create project task" });
    }
  });

  app.patch("/api/project-tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const task = await storage.updateProjectTask(id, updates);
      res.json(task);
    } catch (error) {
      console.error("Error updating project task:", error);
      res.status(500).json({ error: "Failed to update project task" });
    }
  });

  // Calendar Events routes
  app.get("/api/calendar-events", async (req, res) => {
    try {
      const events = await storage.getCalendarEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  app.post("/api/calendar-events", async (req, res) => {
    try {
      const eventData = insertCalendarEventSchema.parse(req.body);
      const event = await storage.createCalendarEvent(eventData);
      res.json(event);
    } catch (error) {
      console.error("Error creating calendar event:", error);
      res.status(500).json({ error: "Failed to create calendar event" });
    }
  });

  app.patch("/api/calendar-events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const updates = req.body;
      const event = await storage.updateCalendarEvent(id, updates);
      res.json(event);
    } catch (error) {
      console.error("Error updating calendar event:", error);
      res.status(500).json({ error: "Failed to update calendar event" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
