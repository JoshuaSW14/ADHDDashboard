/**
 * Main Routes Index
 * Consolidates all route modules and provides a single entry point
 */

import type { Express } from "express";
import { createServer, type Server } from "http";
import voiceMemoRoutes from "./voiceMemoRoutes";
import taskRoutes from "./taskRoutes";
import journalRoutes from "./journalRoutes";
import { storage } from "../models/storage";
import { generateInsights } from "../services/openai";
import {
  insertPomodoroSessionSchema,
  insertMeditationSessionSchema,
  insertAiInsightSchema,
  insertSettingSchema,
  insertProjectSchema,
  insertProjectTaskSchema,
  insertCalendarEventSchema,
} from "@shared/schema";

/**
 * Register all application routes
 * Organizes routes by feature domain for better maintainability
 */
export async function registerRoutes(app: Express): Promise<Server> {
  
  // Register feature-specific route modules
  app.use("/api/voice-memos", voiceMemoRoutes);
  app.use("/api/tasks", taskRoutes);
  app.use("/api/journal-entries", journalRoutes);
  
  // Journal Prompt endpoint (separate from CRUD operations)
  app.get("/api/journal-prompt", async (req, res) => {
    try {
      const { getDailyPrompt } = await import("../controllers/journalController");
      await getDailyPrompt(req, res);
    } catch (error) {
      console.error("Error getting journal prompt:", error);
      res.status(500).json({ error: "Failed to get journal prompt" });
    }
  });

  // Pomodoro Sessions
  app.post("/api/pomodoro-sessions", async (req, res) => {
    try {
      const validatedData = insertPomodoroSessionSchema.parse(req.body);
      const session = await storage.createPomodoroSession({
        ...validatedData,
        createdAt: new Date(),
      });
      res.json(session);
    } catch (error) {
      console.error("Error creating pomodoro session:", error);
      res.status(500).json({ error: "Failed to create pomodoro session" });
    }
  });

  app.get("/api/pomodoro-sessions", async (req, res) => {
    try {
      const sessions = await storage.getPomodoroSessions();
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching pomodoro sessions:", error);
      res.status(500).json({ error: "Failed to fetch pomodoro sessions" });
    }
  });

  app.patch("/api/pomodoro-sessions/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertPomodoroSessionSchema.partial().parse(req.body);
      const session = await storage.updatePomodoroSession(id, validatedData);
      res.json(session);
    } catch (error) {
      console.error("Error updating pomodoro session:", error);
      res.status(500).json({ error: "Failed to update pomodoro session" });
    }
  });

  // Meditation Sessions
  app.post("/api/meditation-sessions", async (req, res) => {
    try {
      const validatedData = insertMeditationSessionSchema.parse(req.body);
      const session = await storage.createMeditationSession({
        ...validatedData,
        createdAt: new Date(),
      });
      res.json(session);
    } catch (error) {
      console.error("Error creating meditation session:", error);
      res.status(500).json({ error: "Failed to create meditation session" });
    }
  });

  app.get("/api/meditation-sessions", async (req, res) => {
    try {
      const sessions = await storage.getMeditationSessions();
      res.json(sessions);
    } catch (error) {
      console.error("Error fetching meditation sessions:", error);
      res.status(500).json({ error: "Failed to fetch meditation sessions" });
    }
  });

  // AI Insights
  app.post("/api/ai-insights", async (req, res) => {
    try {
      const validatedData = insertAiInsightSchema.parse(req.body);
      const insight = await storage.createAiInsight({
        ...validatedData,
        createdAt: new Date(),
      });
      res.json(insight);
    } catch (error) {
      console.error("Error creating AI insight:", error);
      res.status(500).json({ error: "Failed to create AI insight" });
    }
  });

  app.get("/api/ai-insights", async (req, res) => {
    try {
      const insights = await storage.getAiInsights();
      res.json(insights);
    } catch (error) {
      console.error("Error fetching AI insights:", error);
      res.status(500).json({ error: "Failed to fetch AI insights" });
    }
  });

  app.patch("/api/ai-insights/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertAiInsightSchema.partial().parse(req.body);
      const insight = await storage.updateAiInsight(id, validatedData);
      res.json(insight);
    } catch (error) {
      console.error("Error updating AI insight:", error);
      res.status(500).json({ error: "Failed to update AI insight" });
    }
  });

  app.delete("/api/ai-insights/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteAiInsight(id);
      res.json({ message: "AI insight deleted successfully" });
    } catch (error) {
      console.error("Error deleting AI insight:", error);
      res.status(500).json({ error: "Failed to delete AI insight" });
    }
  });

  app.post("/api/ai-insights/generate", async (req, res) => {
    try {
      const insights = await generateInsights();
      res.json({ insights });
    } catch (error) {
      console.error("Error generating insights:", error);
      res.status(500).json({ error: "Failed to generate insights" });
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
      const validatedData = insertSettingSchema.parse(req.body);
      const setting = await storage.setSetting(validatedData);
      res.json(setting);
    } catch (error) {
      console.error("Error setting value:", error);
      res.status(500).json({ error: "Failed to set setting" });
    }
  });

  // Projects
  app.post("/api/projects", async (req, res) => {
    try {
      const validatedData = insertProjectSchema.parse(req.body);
      const project = await storage.createProject({
        ...validatedData,
        createdAt: new Date(),
      });
      res.json(project);
    } catch (error) {
      console.error("Error creating project:", error);
      res.status(500).json({ error: "Failed to create project" });
    }
  });

  app.get("/api/projects", async (req, res) => {
    try {
      const projects = await storage.getProjects();
      res.json(projects);
    } catch (error) {
      console.error("Error fetching projects:", error);
      res.status(500).json({ error: "Failed to fetch projects" });
    }
  });

  app.get("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const project = await storage.getProject(id);
      if (!project) {
        return res.status(404).json({ error: "Project not found" });
      }
      res.json(project);
    } catch (error) {
      console.error("Error fetching project:", error);
      res.status(500).json({ error: "Failed to fetch project" });
    }
  });

  app.patch("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertProjectSchema.partial().parse(req.body);
      const project = await storage.updateProject(id, validatedData);
      res.json(project);
    } catch (error) {
      console.error("Error updating project:", error);
      res.status(500).json({ error: "Failed to update project" });
    }
  });

  app.delete("/api/projects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProject(id);
      res.json({ message: "Project deleted successfully" });
    } catch (error) {
      console.error("Error deleting project:", error);
      res.status(500).json({ error: "Failed to delete project" });
    }
  });

  // Project Tasks
  app.post("/api/project-tasks", async (req, res) => {
    try {
      const validatedData = insertProjectTaskSchema.parse(req.body);
      const task = await storage.createProjectTask({
        ...validatedData,
        createdAt: new Date(),
      });
      res.json(task);
    } catch (error) {
      console.error("Error creating project task:", error);
      res.status(500).json({ error: "Failed to create project task" });
    }
  });

  app.get("/api/project-tasks", async (req, res) => {
    try {
      const { projectId } = req.query;
      const tasks = await storage.getProjectTasks(
        projectId ? parseInt(projectId as string) : undefined
      );
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching project tasks:", error);
      res.status(500).json({ error: "Failed to fetch project tasks" });
    }
  });

  app.patch("/api/project-tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertProjectTaskSchema.partial().parse(req.body);
      const task = await storage.updateProjectTask(id, validatedData);
      res.json(task);
    } catch (error) {
      console.error("Error updating project task:", error);
      res.status(500).json({ error: "Failed to update project task" });
    }
  });

  app.delete("/api/project-tasks/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteProjectTask(id);
      res.json({ message: "Project task deleted successfully" });
    } catch (error) {
      console.error("Error deleting project task:", error);
      res.status(500).json({ error: "Failed to delete project task" });
    }
  });

  // Calendar Events
  app.post("/api/calendar-events", async (req, res) => {
    try {
      const validatedData = insertCalendarEventSchema.parse(req.body);
      const event = await storage.createCalendarEvent(validatedData);
      res.json(event);
    } catch (error) {
      console.error("Error creating calendar event:", error);
      res.status(500).json({ error: "Failed to create calendar event" });
    }
  });

  app.get("/api/calendar-events", async (req, res) => {
    try {
      const events = await storage.getCalendarEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching calendar events:", error);
      res.status(500).json({ error: "Failed to fetch calendar events" });
    }
  });

  app.get("/api/calendar-events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const event = await storage.getCalendarEvent(id);
      if (!event) {
        return res.status(404).json({ error: "Calendar event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching calendar event:", error);
      res.status(500).json({ error: "Failed to fetch calendar event" });
    }
  });

  app.patch("/api/calendar-events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const validatedData = insertCalendarEventSchema.partial().parse(req.body);
      const event = await storage.updateCalendarEvent(id, validatedData);
      res.json(event);
    } catch (error) {
      console.error("Error updating calendar event:", error);
      res.status(500).json({ error: "Failed to update calendar event" });
    }
  });

  app.delete("/api/calendar-events/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storage.deleteCalendarEvent(id);
      res.json({ message: "Calendar event deleted successfully" });
    } catch (error) {
      console.error("Error deleting calendar event:", error);
      res.status(500).json({ error: "Failed to delete calendar event" });
    }
  });

  // Analytics endpoint
  app.get("/api/analytics/weekly", async (req, res) => {
    try {
      const now = new Date();
      const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      
      const [tasksCompleted, focusHours, meditationMinutes] = await Promise.all([
        storage.getCompletedTasksCount(weekStart, now),
        storage.getWeeklyFocusTime(weekStart, now),
        storage.getTotalMeditationTime(weekStart, now)
      ]);

      const journalEntries = await storage.getJournalEntriesByDateRange(weekStart, now);

      res.json({
        tasksCompleted,
        focusHours: Math.round(focusHours / 60), // Convert minutes to hours
        journalEntries: journalEntries.length,
        meditationMinutes: Math.round(meditationMinutes / 60), // Convert seconds to minutes
      });
    } catch (error) {
      console.error("Error fetching analytics:", error);
      res.status(500).json({ error: "Failed to fetch analytics" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}