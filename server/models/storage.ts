/**
 * Storage interface and implementation for FocusNest
 * Provides a clean abstraction layer over database operations
 */

import {
  VoiceMemo,
  InsertVoiceMemo,
  Task,
  InsertTask,
  JournalEntry,
  InsertJournalEntry,
  PomodoroSession,
  InsertPomodoroSession,
  MeditationSession,
  InsertMeditationSession,
  AiInsight,
  InsertAiInsight,
  Setting,
  InsertSetting,
  Project,
  InsertProject,
  ProjectTask,
  InsertProjectTask,
  CalendarEvent,
  InsertCalendarEvent,
  voiceMemos,
  tasks,
  journalEntries,
  pomodoroSessions,
  meditationSessions,
  aiInsights,
  settings,
  projects,
  projectTasks,
  calendarEvents,
} from "@shared/schema";
import { db } from "../db";
import { eq, gte, lte, and, desc } from "drizzle-orm";

/**
 * Storage interface defining all database operations
 * Provides type-safe CRUD operations for all entities
 */
export interface IStorage {
  // Voice Memos
  createVoiceMemo(voiceMemo: InsertVoiceMemo): Promise<VoiceMemo>;
  getVoiceMemos(): Promise<VoiceMemo[]>;
  getVoiceMemo(id: number): Promise<VoiceMemo | undefined>;
  updateVoiceMemo(id: number, updates: Partial<VoiceMemo>): Promise<VoiceMemo>;
  deleteVoiceMemo(id: number): Promise<void>;

  // Tasks
  createTask(task: InsertTask): Promise<Task>;
  getTasks(): Promise<Task[]>;
  getTask(id: number): Promise<Task | undefined>;
  updateTask(id: number, updates: Partial<Task>): Promise<Task>;
  deleteTask(id: number): Promise<void>;
  getTasksByCategory(category: string): Promise<Task[]>;
  getCompletedTasksCount(startDate: Date, endDate: Date): Promise<number>;

  // Journal Entries
  createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry>;
  getJournalEntries(): Promise<JournalEntry[]>;
  getJournalEntry(id: number): Promise<JournalEntry | undefined>;
  updateJournalEntry(id: number, updates: Partial<JournalEntry>): Promise<JournalEntry>;
  deleteJournalEntry(id: number): Promise<void>;
  getJournalEntriesByDateRange(startDate: Date, endDate: Date): Promise<JournalEntry[]>;

  // Pomodoro Sessions
  createPomodoroSession(session: InsertPomodoroSession): Promise<PomodoroSession>;
  getPomodoroSessions(): Promise<PomodoroSession[]>;
  updatePomodoroSession(id: number, updates: Partial<PomodoroSession>): Promise<PomodoroSession>;
  getWeeklyFocusTime(startDate: Date, endDate: Date): Promise<number>;

  // Meditation Sessions
  createMeditationSession(session: InsertMeditationSession): Promise<MeditationSession>;
  getMeditationSessions(): Promise<MeditationSession[]>;
  getTotalMeditationTime(startDate: Date, endDate: Date): Promise<number>;

  // AI Insights
  createAiInsight(insight: InsertAiInsight): Promise<AiInsight>;
  getAiInsights(): Promise<AiInsight[]>;
  updateAiInsight(id: number, updates: Partial<AiInsight>): Promise<AiInsight>;
  deleteAiInsight(id: number): Promise<void>;

  // Settings
  getSetting(key: string): Promise<Setting | undefined>;
  setSetting(setting: InsertSetting): Promise<Setting>;
  getSettings(): Promise<Setting[]>;

  // Projects
  createProject(project: InsertProject): Promise<Project>;
  getProjects(): Promise<Project[]>;
  getProject(id: number): Promise<Project | undefined>;
  updateProject(id: number, updates: Partial<Project>): Promise<Project>;
  deleteProject(id: number): Promise<void>;

  // Project Tasks
  createProjectTask(task: InsertProjectTask): Promise<ProjectTask>;
  getProjectTasks(projectId?: number): Promise<ProjectTask[]>;
  updateProjectTask(id: number, updates: Partial<ProjectTask>): Promise<ProjectTask>;
  deleteProjectTask(id: number): Promise<void>;

  // Calendar Events
  createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent>;
  getCalendarEvents(): Promise<CalendarEvent[]>;
  getCalendarEvent(id: number): Promise<CalendarEvent | undefined>;
  updateCalendarEvent(id: number, updates: Partial<CalendarEvent>): Promise<CalendarEvent>;
  deleteCalendarEvent(id: number): Promise<void>;
}

/**
 * PostgreSQL-based storage implementation using Drizzle ORM
 * Provides production-ready database operations with proper error handling
 */
export class DatabaseStorage implements IStorage {
  
  // Voice Memo Operations
  async createVoiceMemo(voiceMemo: InsertVoiceMemo): Promise<VoiceMemo> {
    const [created] = await db.insert(voiceMemos).values(voiceMemo).returning();
    return created;
  }

  async getVoiceMemos(): Promise<VoiceMemo[]> {
    return await db.select().from(voiceMemos).orderBy(desc(voiceMemos.createdAt));
  }

  async getVoiceMemo(id: number): Promise<VoiceMemo | undefined> {
    const [voiceMemo] = await db.select().from(voiceMemos).where(eq(voiceMemos.id, id));
    return voiceMemo;
  }

  async updateVoiceMemo(id: number, updates: Partial<VoiceMemo>): Promise<VoiceMemo> {
    const [updated] = await db
      .update(voiceMemos)
      .set(updates)
      .where(eq(voiceMemos.id, id))
      .returning();
    return updated;
  }

  async deleteVoiceMemo(id: number): Promise<void> {
    await db.delete(voiceMemos).where(eq(voiceMemos.id, id));
  }

  // Task Operations
  async createTask(task: InsertTask): Promise<Task> {
    const [created] = await db.insert(tasks).values(task as any).returning();
    return created;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async updateTask(id: number, updates: Partial<Task>): Promise<Task> {
    const [updated] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return updated;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getTasksByCategory(category: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.category, category));
  }

  async getCompletedTasksCount(startDate: Date, endDate: Date): Promise<number> {
    const completedTasks = await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.completed, true),
          gte(tasks.completedAt, startDate),
          lte(tasks.completedAt, endDate)
        )
      );
    return completedTasks.length;
  }

  // Journal Entry Operations
  async createJournalEntry(entry: InsertJournalEntry): Promise<JournalEntry> {
    const [created] = await db.insert(journalEntries).values(entry as any).returning();
    return created;
  }

  async getJournalEntries(): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries).orderBy(desc(journalEntries.createdAt));
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    const [entry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    return entry;
  }

  async updateJournalEntry(id: number, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const [updated] = await db
      .update(journalEntries)
      .set(updates)
      .where(eq(journalEntries.id, id))
      .returning();
    return updated;
  }

  async deleteJournalEntry(id: number): Promise<void> {
    await db.delete(journalEntries).where(eq(journalEntries.id, id));
  }

  async getJournalEntriesByDateRange(startDate: Date, endDate: Date): Promise<JournalEntry[]> {
    return await db
      .select()
      .from(journalEntries)
      .where(
        and(
          gte(journalEntries.createdAt, startDate),
          lte(journalEntries.createdAt, endDate)
        )
      )
      .orderBy(desc(journalEntries.createdAt));
  }

  // Pomodoro Session Operations
  async createPomodoroSession(session: InsertPomodoroSession): Promise<PomodoroSession> {
    const [created] = await db.insert(pomodoroSessions).values(session).returning();
    return created;
  }

  async getPomodoroSessions(): Promise<PomodoroSession[]> {
    return await db.select().from(pomodoroSessions).orderBy(desc(pomodoroSessions.createdAt));
  }

  async updatePomodoroSession(id: number, updates: Partial<PomodoroSession>): Promise<PomodoroSession> {
    const [updated] = await db
      .update(pomodoroSessions)
      .set(updates)
      .where(eq(pomodoroSessions.id, id))
      .returning();
    return updated;
  }

  async getWeeklyFocusTime(startDate: Date, endDate: Date): Promise<number> {
    const sessions = await db
      .select()
      .from(pomodoroSessions)
      .where(
        and(
          gte(pomodoroSessions.createdAt, startDate),
          lte(pomodoroSessions.createdAt, endDate)
        )
      );
    
    return sessions.reduce((total, session) => total + (session.duration || 0), 0);
  }

  // Meditation Session Operations
  async createMeditationSession(session: InsertMeditationSession): Promise<MeditationSession> {
    const [created] = await db.insert(meditationSessions).values(session).returning();
    return created;
  }

  async getMeditationSessions(): Promise<MeditationSession[]> {
    return await db.select().from(meditationSessions).orderBy(desc(meditationSessions.createdAt));
  }

  async getTotalMeditationTime(startDate: Date, endDate: Date): Promise<number> {
    const sessions = await db
      .select()
      .from(meditationSessions)
      .where(
        and(
          gte(meditationSessions.createdAt, startDate),
          lte(meditationSessions.createdAt, endDate)
        )
      );
    
    return sessions.reduce((total, session) => total + (session.duration || 0), 0);
  }

  // AI Insight Operations
  async createAiInsight(insight: InsertAiInsight): Promise<AiInsight> {
    const [created] = await db.insert(aiInsights).values(insight).returning();
    return created;
  }

  async getAiInsights(): Promise<AiInsight[]> {
    return await db.select().from(aiInsights).orderBy(desc(aiInsights.createdAt));
  }

  async updateAiInsight(id: number, updates: Partial<AiInsight>): Promise<AiInsight> {
    const [updated] = await db
      .update(aiInsights)
      .set(updates)
      .where(eq(aiInsights.id, id))
      .returning();
    return updated;
  }

  async deleteAiInsight(id: number): Promise<void> {
    await db.delete(aiInsights).where(eq(aiInsights.id, id));
  }

  // Settings Operations
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting;
  }

  async setSetting(setting: InsertSetting): Promise<Setting> {
    const existing = await this.getSetting(setting.key);
    
    if (existing) {
      const [updated] = await db
        .update(settings)
        .set({ value: setting.value })
        .where(eq(settings.key, setting.key))
        .returning();
      return updated;
    } else {
      const [created] = await db.insert(settings).values(setting).returning();
      return created;
    }
  }

  async getSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  // Project Operations
  async createProject(project: InsertProject): Promise<Project> {
    const [created] = await db.insert(projects).values(project).returning();
    return created;
  }

  async getProjects(): Promise<Project[]> {
    return await db.select().from(projects).orderBy(desc(projects.createdAt));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async updateProject(id: number, updates: Partial<Project>): Promise<Project> {
    const [updated] = await db
      .update(projects)
      .set(updates)
      .where(eq(projects.id, id))
      .returning();
    return updated;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Project Task Operations
  async createProjectTask(task: InsertProjectTask): Promise<ProjectTask> {
    const [created] = await db.insert(projectTasks).values(task).returning();
    return created;
  }

  async getProjectTasks(projectId?: number): Promise<ProjectTask[]> {
    if (projectId) {
      return await db.select().from(projectTasks).where(eq(projectTasks.projectId, projectId));
    }
    return await db.select().from(projectTasks).orderBy(desc(projectTasks.createdAt));
  }

  async updateProjectTask(id: number, updates: Partial<ProjectTask>): Promise<ProjectTask> {
    const [updated] = await db
      .update(projectTasks)
      .set(updates)
      .where(eq(projectTasks.id, id))
      .returning();
    return updated;
  }

  async deleteProjectTask(id: number): Promise<void> {
    await db.delete(projectTasks).where(eq(projectTasks.id, id));
  }

  // Calendar Event Operations
  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const [created] = await db.insert(calendarEvents).values(event).returning();
    return created;
  }

  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return await db.select().from(calendarEvents).orderBy(calendarEvents.date);
  }

  async getCalendarEvent(id: number): Promise<CalendarEvent | undefined> {
    const [event] = await db.select().from(calendarEvents).where(eq(calendarEvents.id, id));
    return event;
  }

  async updateCalendarEvent(id: number, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const [updated] = await db
      .update(calendarEvents)
      .set(updates)
      .where(eq(calendarEvents.id, id))
      .returning();
    return updated;
  }

  async deleteCalendarEvent(id: number): Promise<void> {
    await db.delete(calendarEvents).where(eq(calendarEvents.id, id));
  }
}

// Export singleton storage instance
export const storage = new DatabaseStorage();