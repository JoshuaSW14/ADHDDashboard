/**
 * Application Constants
 * Centralized configuration and constant values
 */

// API Endpoints
export const API_ENDPOINTS = {
  VOICE_MEMOS: '/api/voice-memos',
  TASKS: '/api/tasks',
  JOURNAL_ENTRIES: '/api/journal-entries',
  JOURNAL_PROMPT: '/api/journal-prompt',
  AI_INSIGHTS: '/api/ai-insights',
  ANALYTICS_WEEKLY: '/api/analytics/weekly',
  POMODORO_SESSIONS: '/api/pomodoro-sessions',
  MEDITATION_SESSIONS: '/api/meditation-sessions',
  PROJECTS: '/api/projects',
  PROJECT_TASKS: '/api/project-tasks',
  CALENDAR_EVENTS: '/api/calendar-events',
  SETTINGS: '/api/settings',
} as const;

// Query Keys for React Query
export const QUERY_KEYS = {
  VOICE_MEMOS: 'voice-memos',
  TASKS: 'tasks',
  JOURNAL_ENTRIES: 'journal-entries',
  JOURNAL_PROMPT: 'journal-prompt',
  AI_INSIGHTS: 'ai-insights',
  ANALYTICS: 'analytics',
  POMODORO_SESSIONS: 'pomodoro-sessions',
  MEDITATION_SESSIONS: 'meditation-sessions',
  PROJECTS: 'projects',
  PROJECT_TASKS: 'project-tasks',
  CALENDAR_EVENTS: 'calendar-events',
  SETTINGS: 'settings',
} as const;

// Task Categories
export const TASK_CATEGORIES = {
  WORK: 'work',
  PERSONAL: 'personal',
  SCHOOL: 'school',
  HEALTH: 'health',
} as const;

// Task Priorities
export const TASK_PRIORITIES = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  URGENT: 'urgent',
} as const;

// Voice Memo Categories
export const VOICE_MEMO_CATEGORIES = {
  TASK: 'task',
  IDEA: 'idea',
  UPDATE: 'update',
  THOUGHT: 'thought',
  GENERAL: 'general',
} as const;

// Mood Options for Journal
export const MOOD_OPTIONS = [
  { value: 'excited', label: '😄 Excited', color: 'text-yellow-500' },
  { value: 'happy', label: '😊 Happy', color: 'text-green-500' },
  { value: 'calm', label: '😌 Calm', color: 'text-blue-500' },
  { value: 'neutral', label: '😐 Neutral', color: 'text-gray-500' },
  { value: 'tired', label: '😴 Tired', color: 'text-purple-500' },
  { value: 'stressed', label: '😰 Stressed', color: 'text-orange-500' },
  { value: 'sad', label: '😢 Sad', color: 'text-red-500' },
] as const;

// Pomodoro Timer Presets
export const POMODORO_PRESETS = [
  { name: 'Classic', work: 25, break: 5, label: '25/5 min' },
  { name: 'Short', work: 15, break: 3, label: '15/3 min' },
  { name: 'Long', work: 50, break: 10, label: '50/10 min' },
] as const;

// Color Schemes for Categories
export const CATEGORY_COLORS = {
  work: 'bg-blue-500/10 text-blue-700 border-blue-200',
  personal: 'bg-green-500/10 text-green-700 border-green-200',
  school: 'bg-purple-500/10 text-purple-700 border-purple-200',
  health: 'bg-red-500/10 text-red-700 border-red-200',
  idea: 'bg-yellow-500/10 text-yellow-700 border-yellow-200',
  task: 'bg-orange-500/10 text-orange-700 border-orange-200',
  update: 'bg-teal-500/10 text-teal-700 border-teal-200',
  thought: 'bg-pink-500/10 text-pink-700 border-pink-200',
  general: 'bg-gray-500/10 text-gray-700 border-gray-200',
} as const;

// Priority Colors
export const PRIORITY_COLORS = {
  low: 'text-gray-500',
  medium: 'text-yellow-500',
  high: 'text-orange-500',
  urgent: 'text-red-500',
} as const;

// Date Formats
export const DATE_FORMATS = {
  SHORT_DATE: 'MMM d',
  LONG_DATE: 'MMMM d, yyyy',
  DATE_TIME: 'MMM d, yyyy h:mm a',
  TIME_ONLY: 'h:mm a',
  ISO_DATE: 'yyyy-MM-dd',
} as const;

// Local Storage Keys
export const STORAGE_KEYS = {
  THEME: 'focusnest-theme',
  USER_PREFERENCES: 'focusnest-preferences',
  DRAFT_JOURNAL: 'focusnest-draft-journal',
  LAST_POMODORO_PRESET: 'focusnest-pomodoro-preset',
} as const;

// Audio Recording Configuration
export const AUDIO_CONFIG = {
  MAX_DURATION: 10 * 60 * 1000, // 10 minutes in milliseconds
  SAMPLE_RATE: 44100,
  MIME_TYPES: [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/wav',
  ],
} as const;

// Validation Limits
export const VALIDATION_LIMITS = {
  TASK_TITLE_MAX: 200,
  TASK_DESCRIPTION_MAX: 1000,
  JOURNAL_CONTENT_MAX: 5000,
  PROJECT_TITLE_MAX: 100,
  PROJECT_DESCRIPTION_MAX: 500,
  VOICE_MEMO_MAX_SIZE: 10 * 1024 * 1024, // 10MB
} as const;

// Animation Durations (for Framer Motion)
export const ANIMATION_DURATIONS = {
  FAST: 0.2,
  NORMAL: 0.3,
  SLOW: 0.5,
} as const;

// Jarvis/Iron Man Theme Colors
export const JARVIS_COLORS = {
  PRIMARY_BLUE: '#00d4ff',
  SECONDARY_BLUE: '#0099cc',
  ACCENT_CYAN: '#00ffff',
  GLOW_BLUE: 'rgba(0, 212, 255, 0.3)',
  HOLOGRAM_BLUE: 'rgba(0, 212, 255, 0.1)',
  TEXT_BRIGHT: '#e0f7ff',
  TEXT_DIM: '#b3e5fc',
} as const;