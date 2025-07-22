import { pgTable, text, serial, integer, boolean, timestamp, json, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { relations } from "drizzle-orm";
import { z } from "zod";

// Voice Memos
export const voiceMemos = pgTable("voice_memos", {
  id: serial("id").primaryKey(),
  audioPath: text("audio_path"), // nullable for live transcriptions
  transcription: text("transcription"),
  category: text("category"), // "task", "idea", "update", "thought"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  processed: boolean("processed").default(false).notNull(),
  duration: real("duration"), // in seconds
});

export const insertVoiceMemoSchema = createInsertSchema(voiceMemos).omit({
  id: true,
  createdAt: true,
});

// Tasks
export const tasks = pgTable("tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  completed: boolean("completed").default(false).notNull(),
  category: text("category"), // "work", "personal", "school"
  priority: text("priority").default("medium"), // "low", "medium", "high"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
  subtasks: json("subtasks").$type<Array<{ id: string; title: string; completed: boolean }>>(),
  streakCount: integer("streak_count").default(0).notNull(),
});

export const insertTaskSchema = createInsertSchema(tasks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Journal Entries
export const journalEntries = pgTable("journal_entries", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  mood: text("mood"), // emoji representation
  prompt: text("prompt"),
  isVoiceEntry: boolean("is_voice_entry").default(false).notNull(),
  voiceMemoId: integer("voice_memo_id"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  tags: json("tags").$type<string[]>(),
});

export const insertJournalEntrySchema = createInsertSchema(journalEntries).omit({
  id: true,
  createdAt: true,
});

// Pomodoro Sessions
export const pomodoroSessions = pgTable("pomodoro_sessions", {
  id: serial("id").primaryKey(),
  duration: integer("duration").notNull(), // in minutes
  completed: boolean("completed").default(false).notNull(),
  focusRating: integer("focus_rating"), // 1-5
  reflection: text("reflection"),
  sessionType: text("session_type").default("work"), // "work", "break"
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const insertPomodoroSessionSchema = createInsertSchema(pomodoroSessions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Meditation Sessions
export const meditationSessions = pgTable("meditation_sessions", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "breathing", "lofi", "guided"
  duration: integer("duration").notNull(), // in minutes
  completed: boolean("completed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertMeditationSessionSchema = createInsertSchema(meditationSessions).omit({
  id: true,
  createdAt: true,
});

// AI Insights
export const aiInsights = pgTable("ai_insights", {
  id: serial("id").primaryKey(),
  type: text("type").notNull(), // "pattern", "suggestion", "alert"
  title: text("title").notNull(),
  description: text("description").notNull(),
  priority: text("priority").default("medium"), // "low", "medium", "high"
  actionType: text("action_type"), // "create_task", "reschedule", "archive"
  relatedData: json("related_data").$type<Record<string, any>>(),
  dismissed: boolean("dismissed").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertAiInsightSchema = createInsertSchema(aiInsights).omit({
  id: true,
  createdAt: true,
});

// Settings
export const settings = pgTable("settings", {
  id: serial("id").primaryKey(),
  key: text("key").notNull().unique(),
  value: text("value").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertSettingSchema = createInsertSchema(settings).omit({
  id: true,
  updatedAt: true,
});

// Type exports
export type VoiceMemo = typeof voiceMemos.$inferSelect;
export type InsertVoiceMemo = z.infer<typeof insertVoiceMemoSchema>;

export type Task = typeof tasks.$inferSelect;
export type InsertTask = z.infer<typeof insertTaskSchema>;

export type JournalEntry = typeof journalEntries.$inferSelect;
export type InsertJournalEntry = z.infer<typeof insertJournalEntrySchema>;

export type PomodoroSession = typeof pomodoroSessions.$inferSelect;
export type InsertPomodoroSession = z.infer<typeof insertPomodoroSessionSchema>;

export type MeditationSession = typeof meditationSessions.$inferSelect;
export type InsertMeditationSession = z.infer<typeof insertMeditationSessionSchema>;

export type AiInsight = typeof aiInsights.$inferSelect;
export type InsertAiInsight = z.infer<typeof insertAiInsightSchema>;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = z.infer<typeof insertSettingSchema>;

// Projects Table
export const projects = pgTable("projects", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  status: text("status").notNull().default('planning'), // 'planning', 'active', 'completed', 'on-hold'
  priority: text("priority").notNull().default('medium'), // 'low', 'medium', 'high'
  category: text("category"),
  progress: integer("progress").default(0),
  dueDate: timestamp("due_date"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertProjectSchema = createInsertSchema(projects).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type Project = typeof projects.$inferSelect;
export type InsertProject = z.infer<typeof insertProjectSchema>;

// Project Tasks Table (separate from main tasks for better organization)
export const projectTasks = pgTable("project_tasks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  completed: boolean("completed").default(false),
  projectId: integer("project_id").references(() => projects.id, { onDelete: 'cascade' }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  completedAt: timestamp("completed_at"),
});

export const insertProjectTaskSchema = createInsertSchema(projectTasks).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

export type ProjectTask = typeof projectTasks.$inferSelect;
export type InsertProjectTask = z.infer<typeof insertProjectTaskSchema>;

// Calendar Events Table
export const calendarEvents = pgTable("calendar_events", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  description: text("description"),
  date: text("date").notNull(), // Store as ISO date string (start date)
  endDate: text("end_date"), // Optional end date for multi-day events
  time: text("time"), // Store as time string (HH:MM)
  endTime: text("end_time"), // Optional end time
  allDay: boolean("all_day").default(false), // All day event flag
  type: text("type").notNull().default('task'), // 'task', 'appointment', 'reminder', 'meeting', 'personal'
  priority: text("priority").notNull().default('medium'), // 'low', 'medium', 'high'
  completed: boolean("completed").default(false),
  location: text("location"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertCalendarEventSchema = createInsertSchema(calendarEvents).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type CalendarEvent = typeof calendarEvents.$inferSelect;
export type InsertCalendarEvent = z.infer<typeof insertCalendarEventSchema>;

// Define relations between tables
export const voiceMemoRelations = relations(voiceMemos, ({ many }) => ({
  journalEntries: many(journalEntries),
}));

export const taskRelations = relations(tasks, ({ many }) => ({
  pomodoroSessions: many(pomodoroSessions),
}));

export const journalEntryRelations = relations(journalEntries, ({ one }) => ({
  voiceMemo: one(voiceMemos, {
    fields: [journalEntries.id],
    references: [voiceMemos.id],
  }),
}));

export const pomodoroSessionRelations = relations(pomodoroSessions, ({ one }) => ({
  task: one(tasks, {
    fields: [pomodoroSessions.id],
    references: [tasks.id],
  }),
}));

export const projectRelations = relations(projects, ({ many }) => ({
  tasks: many(projectTasks),
}));

export const projectTaskRelations = relations(projectTasks, ({ one }) => ({
  project: one(projects, {
    fields: [projectTasks.projectId],
    references: [projects.id],
  }),
}));
