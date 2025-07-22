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
import { db } from "./db";
import { eq, gte, lte, and, desc } from "drizzle-orm";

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

export class MemStorage implements IStorage {
  private voiceMemos: Map<number, VoiceMemo> = new Map();
  private tasks: Map<number, Task> = new Map();
  private journalEntries: Map<number, JournalEntry> = new Map();
  private pomodoroSessions: Map<number, PomodoroSession> = new Map();
  private meditationSessions: Map<number, MeditationSession> = new Map();
  private aiInsights: Map<number, AiInsight> = new Map();
  private settings: Map<string, Setting> = new Map();
  
  private currentVoiceMemoId = 1;
  private currentTaskId = 1;
  private currentJournalId = 1;
  private currentPomodoroId = 1;
  private currentMeditationId = 1;
  private currentInsightId = 1;
  private currentSettingId = 1;
  
  constructor() {
    this.initializeSampleData();
  }
  
  private initializeSampleData() {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const dayBeforeYesterday = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    
    // Add sample tasks
    const task1: Task = {
      id: this.currentTaskId++,
      title: "Review project documentation",
      description: "Go through all the technical specs and update notes",
      category: "work",
      priority: "high",
      completed: true,
      subtasks: ["Read main docs", "Update changelog"],
      streakCount: 1,
      createdAt: dayBeforeYesterday,
      completedAt: yesterday,
      dueDate: null
    };
    
    const task2: Task = {
      id: this.currentTaskId++,
      title: "Weekly grocery shopping",
      description: "Buy ingredients for healthy meals this week",
      category: "personal",
      priority: "medium",
      completed: false,
      subtasks: ["Make shopping list", "Check budget", "Visit store"],
      streakCount: 0,
      createdAt: yesterday,
      completedAt: null,
      dueDate: null
    };
    
    this.tasks.set(task1.id, task1);
    this.tasks.set(task2.id, task2);
    
    // Add sample journal entry
    const journal1: JournalEntry = {
      id: this.currentJournalId++,
      content: "Today was productive! Managed to complete several important tasks and felt focused throughout the day.",
      mood: "happy",
      tags: ["productive", "focused"],
      isVoiceEntry: false,
      createdAt: yesterday
    };
    
    this.journalEntries.set(journal1.id, journal1);
    
    // Add sample AI insight
    const insight1: AiInsight = {
      id: this.currentInsightId++,
      title: "Focus Pattern Detected",
      description: "You tend to be most productive in the morning hours. Consider scheduling important tasks before noon.",
      type: "pattern",
      priority: "medium",
      dismissed: false,
      actionable: true,
      createdAt: yesterday
    };
    
    this.aiInsights.set(insight1.id, insight1);
  }

  // Voice Memos
  async createVoiceMemo(insertVoiceMemo: InsertVoiceMemo): Promise<VoiceMemo> {
    const id = this.currentVoiceMemoId++;
    const voiceMemo: VoiceMemo = {
      id,
      audioPath: insertVoiceMemo.audioPath,
      transcription: insertVoiceMemo.transcription || null,
      category: insertVoiceMemo.category || null,
      processed: insertVoiceMemo.processed ?? false,
      duration: insertVoiceMemo.duration || null,
      createdAt: new Date(),
    };
    this.voiceMemos.set(id, voiceMemo);
    return voiceMemo;
  }

  async getVoiceMemos(): Promise<VoiceMemo[]> {
    return Array.from(this.voiceMemos.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getVoiceMemo(id: number): Promise<VoiceMemo | undefined> {
    return this.voiceMemos.get(id);
  }

  async updateVoiceMemo(id: number, updates: Partial<VoiceMemo>): Promise<VoiceMemo> {
    const existing = this.voiceMemos.get(id);
    if (!existing) throw new Error("Voice memo not found");
    
    const updated = { ...existing, ...updates };
    this.voiceMemos.set(id, updated);
    return updated;
  }

  async deleteVoiceMemo(id: number): Promise<void> {
    this.voiceMemos.delete(id);
  }

  // Tasks
  async createTask(insertTask: InsertTask): Promise<Task> {
    const id = this.currentTaskId++;
    const task: Task = {
      id,
      title: insertTask.title,
      description: insertTask.description || null,
      completed: insertTask.completed ?? false,
      category: insertTask.category || null,
      priority: insertTask.priority || null,
      subtasks: insertTask.subtasks || null,
      streakCount: insertTask.streakCount ?? 0,
      createdAt: new Date(),
      completedAt: null,
    };
    this.tasks.set(id, task);
    return task;
  }

  async getTasks(): Promise<Task[]> {
    return Array.from(this.tasks.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getTask(id: number): Promise<Task | undefined> {
    return this.tasks.get(id);
  }

  async updateTask(id: number, updates: Partial<Task>): Promise<Task> {
    const existing = this.tasks.get(id);
    if (!existing) throw new Error("Task not found");
    
    const updated = { 
      ...existing, 
      ...updates,
      completedAt: updates.completed && !existing.completed ? new Date() : existing.completedAt
    };
    this.tasks.set(id, updated);
    return updated;
  }

  async deleteTask(id: number): Promise<void> {
    this.tasks.delete(id);
  }

  async getTasksByCategory(category: string): Promise<Task[]> {
    return Array.from(this.tasks.values()).filter(task => task.category === category);
  }

  async getCompletedTasksCount(startDate: Date, endDate: Date): Promise<number> {
    return Array.from(this.tasks.values()).filter(task => 
      task.completed && 
      task.completedAt && 
      new Date(task.completedAt) >= startDate && 
      new Date(task.completedAt) <= endDate
    ).length;
  }

  // Journal Entries
  async createJournalEntry(insertEntry: InsertJournalEntry): Promise<JournalEntry> {
    const id = this.currentJournalId++;
    const entry: JournalEntry = {
      id,
      content: insertEntry.content,
      mood: insertEntry.mood || null,
      prompt: insertEntry.prompt || null,
      isVoiceEntry: insertEntry.isVoiceEntry ?? false,
      voiceMemoId: insertEntry.voiceMemoId || null,
      tags: insertEntry.tags || null,
      createdAt: new Date(),
    };
    this.journalEntries.set(id, entry);
    return entry;
  }

  async getJournalEntries(): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    return this.journalEntries.get(id);
  }

  async updateJournalEntry(id: number, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const existing = this.journalEntries.get(id);
    if (!existing) throw new Error("Journal entry not found");
    
    const updated = { ...existing, ...updates };
    this.journalEntries.set(id, updated);
    return updated;
  }

  async deleteJournalEntry(id: number): Promise<void> {
    this.journalEntries.delete(id);
  }

  async getJournalEntriesByDateRange(startDate: Date, endDate: Date): Promise<JournalEntry[]> {
    return Array.from(this.journalEntries.values()).filter(entry => 
      new Date(entry.createdAt) >= startDate && 
      new Date(entry.createdAt) <= endDate
    );
  }

  // Pomodoro Sessions
  async createPomodoroSession(insertSession: InsertPomodoroSession): Promise<PomodoroSession> {
    const id = this.currentPomodoroId++;
    const session: PomodoroSession = {
      id,
      duration: insertSession.duration,
      completed: insertSession.completed ?? false,
      focusRating: insertSession.focusRating || null,
      reflection: insertSession.reflection || null,
      sessionType: insertSession.sessionType || null,
      createdAt: new Date(),
      completedAt: null,
    };
    this.pomodoroSessions.set(id, session);
    return session;
  }

  async getPomodoroSessions(): Promise<PomodoroSession[]> {
    return Array.from(this.pomodoroSessions.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async updatePomodoroSession(id: number, updates: Partial<PomodoroSession>): Promise<PomodoroSession> {
    const existing = this.pomodoroSessions.get(id);
    if (!existing) throw new Error("Pomodoro session not found");
    
    const updated = { 
      ...existing, 
      ...updates,
      completedAt: updates.completed && !existing.completed ? new Date() : existing.completedAt
    };
    this.pomodoroSessions.set(id, updated);
    return updated;
  }

  async getWeeklyFocusTime(startDate: Date, endDate: Date): Promise<number> {
    const sessions = Array.from(this.pomodoroSessions.values()).filter(session => 
      session.completed &&
      session.completedAt &&
      new Date(session.completedAt) >= startDate && 
      new Date(session.completedAt) <= endDate
    );
    return sessions.reduce((total, session) => total + session.duration, 0);
  }

  // Meditation Sessions
  async createMeditationSession(insertSession: InsertMeditationSession): Promise<MeditationSession> {
    const id = this.currentMeditationId++;
    const session: MeditationSession = {
      id,
      type: insertSession.type,
      duration: insertSession.duration,
      completed: insertSession.completed ?? false,
      createdAt: new Date(),
    };
    this.meditationSessions.set(id, session);
    return session;
  }

  async getMeditationSessions(): Promise<MeditationSession[]> {
    return Array.from(this.meditationSessions.values()).sort((a, b) => 
      new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }

  async getTotalMeditationTime(startDate: Date, endDate: Date): Promise<number> {
    const sessions = Array.from(this.meditationSessions.values()).filter(session => 
      session.completed &&
      new Date(session.createdAt) >= startDate && 
      new Date(session.createdAt) <= endDate
    );
    return sessions.reduce((total, session) => total + session.duration, 0);
  }

  // AI Insights
  async createAiInsight(insertInsight: InsertAiInsight): Promise<AiInsight> {
    const id = this.currentInsightId++;
    const insight: AiInsight = {
      id,
      title: insertInsight.title,
      description: insertInsight.description,
      type: insertInsight.type,
      priority: insertInsight.priority || null,
      actionType: insertInsight.actionType || null,
      relatedData: insertInsight.relatedData || null,
      dismissed: insertInsight.dismissed ?? false,
      createdAt: new Date(),
    };
    this.aiInsights.set(id, insight);
    return insight;
  }

  async getAiInsights(): Promise<AiInsight[]> {
    return Array.from(this.aiInsights.values())
      .filter(insight => !insight.dismissed)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  async updateAiInsight(id: number, updates: Partial<AiInsight>): Promise<AiInsight> {
    const existing = this.aiInsights.get(id);
    if (!existing) throw new Error("AI insight not found");
    
    const updated = { ...existing, ...updates };
    this.aiInsights.set(id, updated);
    return updated;
  }

  async deleteAiInsight(id: number): Promise<void> {
    this.aiInsights.delete(id);
  }

  // Settings
  async getSetting(key: string): Promise<Setting | undefined> {
    return this.settings.get(key);
  }

  async setSetting(insertSetting: InsertSetting): Promise<Setting> {
    const existing = this.settings.get(insertSetting.key);
    if (existing) {
      const updated = { ...existing, ...insertSetting, updatedAt: new Date() };
      this.settings.set(insertSetting.key, updated);
      return updated;
    } else {
      const id = this.currentSettingId++;
      const setting: Setting = {
        ...insertSetting,
        id,
        updatedAt: new Date(),
      };
      this.settings.set(insertSetting.key, setting);
      return setting;
    }
  }

  async getSettings(): Promise<Setting[]> {
    return Array.from(this.settings.values());
  }

  // Projects - stub methods for interface compatibility
  async createProject(project: InsertProject): Promise<Project> {
    throw new Error("Projects not implemented in MemStorage");
  }

  async getProjects(): Promise<Project[]> {
    return [];
  }

  async getProject(id: number): Promise<Project | undefined> {
    return undefined;
  }

  async updateProject(id: number, updates: Partial<Project>): Promise<Project> {
    throw new Error("Projects not implemented in MemStorage");
  }

  async deleteProject(id: number): Promise<void> {
    // No-op
  }

  // Project Tasks - stub methods for interface compatibility
  async createProjectTask(task: InsertProjectTask): Promise<ProjectTask> {
    throw new Error("Project tasks not implemented in MemStorage");
  }

  async getProjectTasks(projectId?: number): Promise<ProjectTask[]> {
    return [];
  }

  async updateProjectTask(id: number, updates: Partial<ProjectTask>): Promise<ProjectTask> {
    throw new Error("Project tasks not implemented in MemStorage");
  }

  async deleteProjectTask(id: number): Promise<void> {
    // No-op
  }

  // Calendar Events - stub methods for interface compatibility
  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    throw new Error("Calendar events not implemented in MemStorage");
  }

  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return [];
  }

  async getCalendarEvent(id: number): Promise<CalendarEvent | undefined> {
    return undefined;
  }

  async updateCalendarEvent(id: number, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    throw new Error("Calendar events not implemented in MemStorage");
  }

  async deleteCalendarEvent(id: number): Promise<void> {
    // No-op
  }
}

export class DatabaseStorage implements IStorage {
  // Voice Memos
  async createVoiceMemo(insertVoiceMemo: InsertVoiceMemo): Promise<VoiceMemo> {
    const [voiceMemo] = await db
      .insert(voiceMemos)
      .values(insertVoiceMemo)
      .returning();
    return voiceMemo;
  }

  async getVoiceMemos(): Promise<VoiceMemo[]> {
    return await db.select().from(voiceMemos).orderBy(desc(voiceMemos.createdAt));
  }

  async getVoiceMemo(id: number): Promise<VoiceMemo | undefined> {
    const [voiceMemo] = await db.select().from(voiceMemos).where(eq(voiceMemos.id, id));
    return voiceMemo;
  }

  async updateVoiceMemo(id: number, updates: Partial<VoiceMemo>): Promise<VoiceMemo> {
    const [voiceMemo] = await db
      .update(voiceMemos)
      .set(updates)
      .where(eq(voiceMemos.id, id))
      .returning();
    return voiceMemo;
  }

  async deleteVoiceMemo(id: number): Promise<void> {
    await db.delete(voiceMemos).where(eq(voiceMemos.id, id));
  }

  // Tasks
  async createTask(insertTask: InsertTask): Promise<Task> {
    const [task] = await db
      .insert(tasks)
      .values(insertTask)
      .returning();
    return task;
  }

  async getTasks(): Promise<Task[]> {
    return await db.select().from(tasks).orderBy(desc(tasks.createdAt));
  }

  async getTask(id: number): Promise<Task | undefined> {
    const [task] = await db.select().from(tasks).where(eq(tasks.id, id));
    return task;
  }

  async updateTask(id: number, updates: Partial<Task>): Promise<Task> {
    const [task] = await db
      .update(tasks)
      .set(updates)
      .where(eq(tasks.id, id))
      .returning();
    return task;
  }

  async deleteTask(id: number): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  async getTasksByCategory(category: string): Promise<Task[]> {
    return await db.select().from(tasks).where(eq(tasks.category, category));
  }

  async getCompletedTasksCount(startDate: Date, endDate: Date): Promise<number> {
    const result = await db
      .select()
      .from(tasks)
      .where(
        and(
          eq(tasks.completed, true),
          gte(tasks.completedAt, startDate),
          lte(tasks.completedAt, endDate)
        )
      );
    return result.length;
  }

  // Journal Entries
  async createJournalEntry(insertJournalEntry: InsertJournalEntry): Promise<JournalEntry> {
    const [journalEntry] = await db
      .insert(journalEntries)
      .values(insertJournalEntry)
      .returning();
    return journalEntry;
  }

  async getJournalEntries(): Promise<JournalEntry[]> {
    return await db.select().from(journalEntries).orderBy(desc(journalEntries.createdAt));
  }

  async getJournalEntry(id: number): Promise<JournalEntry | undefined> {
    const [journalEntry] = await db.select().from(journalEntries).where(eq(journalEntries.id, id));
    return journalEntry;
  }

  async updateJournalEntry(id: number, updates: Partial<JournalEntry>): Promise<JournalEntry> {
    const [journalEntry] = await db
      .update(journalEntries)
      .set(updates)
      .where(eq(journalEntries.id, id))
      .returning();
    return journalEntry;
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

  // Pomodoro Sessions
  async createPomodoroSession(insertPomodoroSession: InsertPomodoroSession): Promise<PomodoroSession> {
    const [pomodoroSession] = await db
      .insert(pomodoroSessions)
      .values(insertPomodoroSession)
      .returning();
    return pomodoroSession;
  }

  async getPomodoroSessions(): Promise<PomodoroSession[]> {
    return await db.select().from(pomodoroSessions).orderBy(desc(pomodoroSessions.createdAt));
  }

  async updatePomodoroSession(id: number, updates: Partial<PomodoroSession>): Promise<PomodoroSession> {
    const [pomodoroSession] = await db
      .update(pomodoroSessions)
      .set(updates)
      .where(eq(pomodoroSessions.id, id))
      .returning();
    return pomodoroSession;
  }

  async getWeeklyFocusTime(startDate: Date, endDate: Date): Promise<number> {
    const result = await db
      .select()
      .from(pomodoroSessions)
      .where(
        and(
          eq(pomodoroSessions.completed, true),
          gte(pomodoroSessions.createdAt, startDate),
          lte(pomodoroSessions.createdAt, endDate)
        )
      );
    return result.reduce((total, session) => total + (session.duration || 0), 0);
  }

  // Meditation Sessions
  async createMeditationSession(insertMeditationSession: InsertMeditationSession): Promise<MeditationSession> {
    const [meditationSession] = await db
      .insert(meditationSessions)
      .values(insertMeditationSession)
      .returning();
    return meditationSession;
  }

  async getMeditationSessions(): Promise<MeditationSession[]> {
    return await db.select().from(meditationSessions).orderBy(desc(meditationSessions.createdAt));
  }

  async getTotalMeditationTime(startDate: Date, endDate: Date): Promise<number> {
    const result = await db
      .select()
      .from(meditationSessions)
      .where(
        and(
          eq(meditationSessions.completed, true),
          gte(meditationSessions.createdAt, startDate),
          lte(meditationSessions.createdAt, endDate)
        )
      );
    return result.reduce((total, session) => total + (session.duration || 0), 0);
  }

  // AI Insights
  async createAiInsight(insertAiInsight: InsertAiInsight): Promise<AiInsight> {
    const [aiInsight] = await db
      .insert(aiInsights)
      .values(insertAiInsight)
      .returning();
    return aiInsight;
  }

  async getAiInsights(): Promise<AiInsight[]> {
    return await db.select().from(aiInsights).orderBy(desc(aiInsights.createdAt));
  }

  async updateAiInsight(id: number, updates: Partial<AiInsight>): Promise<AiInsight> {
    const [aiInsight] = await db
      .update(aiInsights)
      .set(updates)
      .where(eq(aiInsights.id, id))
      .returning();
    return aiInsight;
  }

  async deleteAiInsight(id: number): Promise<void> {
    await db.delete(aiInsights).where(eq(aiInsights.id, id));
  }

  // Settings
  async getSetting(key: string): Promise<Setting | undefined> {
    const [setting] = await db.select().from(settings).where(eq(settings.key, key));
    return setting;
  }

  async setSetting(insertSetting: InsertSetting): Promise<Setting> {
    const [setting] = await db
      .insert(settings)
      .values(insertSetting)
      .onConflictDoUpdate({
        target: settings.key,
        set: { value: insertSetting.value, updatedAt: new Date() }
      })
      .returning();
    return setting;
  }

  async getSettings(): Promise<Setting[]> {
    return await db.select().from(settings);
  }

  // Projects
  async createProject(project: InsertProject): Promise<Project> {
    const [newProject] = await db.insert(projects).values(project).returning();
    return newProject;
  }

  async getProjects(): Promise<Project[]> {
    const projectsWithTasks = await db
      .select()
      .from(projects)
      .leftJoin(projectTasks, eq(projects.id, projectTasks.projectId))
      .orderBy(desc(projects.createdAt));

    // Group tasks by project
    const projectsMap = new Map();
    
    for (const row of projectsWithTasks) {
      const project = row.projects;
      const task = row.project_tasks;
      
      if (!projectsMap.has(project.id)) {
        projectsMap.set(project.id, {
          ...project,
          tasks: []
        });
      }
      
      if (task) {
        projectsMap.get(project.id).tasks.push(task);
      }
    }

    // Calculate progress for each project
    return Array.from(projectsMap.values()).map((project: any) => ({
      ...project,
      progress: project.tasks.length > 0 
        ? Math.round((project.tasks.filter((t: any) => t.completed).length / project.tasks.length) * 100)
        : 0
    }));
  }

  async getProject(id: number): Promise<Project | undefined> {
    const [project] = await db.select().from(projects).where(eq(projects.id, id));
    return project;
  }

  async updateProject(id: number, updates: Partial<Project>): Promise<Project> {
    const [updated] = await db.update(projects).set({ ...updates, updatedAt: new Date() }).where(eq(projects.id, id)).returning();
    return updated;
  }

  async deleteProject(id: number): Promise<void> {
    await db.delete(projects).where(eq(projects.id, id));
  }

  // Project Tasks
  async createProjectTask(task: InsertProjectTask): Promise<ProjectTask> {
    const [newTask] = await db.insert(projectTasks).values(task).returning();
    return newTask;
  }

  async getProjectTasks(projectId?: number): Promise<ProjectTask[]> {
    if (projectId) {
      return await db.select().from(projectTasks).where(eq(projectTasks.projectId, projectId));
    }
    return await db.select().from(projectTasks);
  }

  async updateProjectTask(id: number, updates: Partial<ProjectTask>): Promise<ProjectTask> {
    const updateData: any = { ...updates };
    if (updates.completed !== undefined) {
      updateData.completedAt = updates.completed ? new Date() : null;
    }
    const [updated] = await db.update(projectTasks).set(updateData).where(eq(projectTasks.id, id)).returning();
    return updated;
  }

  async deleteProjectTask(id: number): Promise<void> {
    await db.delete(projectTasks).where(eq(projectTasks.id, id));
  }

  // Calendar Events
  async createCalendarEvent(event: InsertCalendarEvent): Promise<CalendarEvent> {
    const [newEvent] = await db.insert(calendarEvents).values(event).returning();
    return newEvent;
  }

  async getCalendarEvents(): Promise<CalendarEvent[]> {
    return await db.select().from(calendarEvents).orderBy(calendarEvents.date);
  }

  async getCalendarEvent(id: number): Promise<CalendarEvent | undefined> {
    const [event] = await db.select().from(calendarEvents).where(eq(calendarEvents.id, id));
    return event;
  }

  async updateCalendarEvent(id: number, updates: Partial<CalendarEvent>): Promise<CalendarEvent> {
    const [updated] = await db.update(calendarEvents).set({ ...updates, updatedAt: new Date() }).where(eq(calendarEvents.id, id)).returning();
    return updated;
  }

  async deleteCalendarEvent(id: number): Promise<void> {
    await db.delete(calendarEvents).where(eq(calendarEvents.id, id));
  }
}

export const storage = new DatabaseStorage();
