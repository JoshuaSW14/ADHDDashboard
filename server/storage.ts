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
} from "@shared/schema";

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
}

export const storage = new MemStorage();
