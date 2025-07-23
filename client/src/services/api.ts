/**
 * API Service Layer
 * Centralized API communication functions with proper error handling
 */

import { queryClient } from "../lib/queryClient";

/**
 * Base API configuration
 */
const API_BASE_URL = import.meta.env.VITE_API_URL || "";

/**
 * Generic API request function with error handling
 * Provides consistent error handling and response parsing
 */
export const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const config: RequestInit = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  try {
    const response = await fetch(url, config);
    
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({
        error: `HTTP ${response.status}: ${response.statusText}`
      }));
      throw new Error(errorData.error || `Request failed with status ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error(`API request failed for ${endpoint}:`, error);
    throw error;
  }
};

/**
 * Voice Memo API Functions
 */
export const voiceMemoApi = {
  // Create voice memo with audio upload
  create: async (audioFile: File): Promise<any> => {
    const formData = new FormData();
    formData.append("audio", audioFile);

    return apiRequest("/api/voice-memos", {
      method: "POST",
      body: formData,
      headers: {}, // Remove Content-Type header to let browser set it for FormData
    });
  },

  // Process voice memo with AI
  process: async (id: number, browserTranscription?: string): Promise<any> => {
    return apiRequest(`/api/voice-memos/${id}/process`, {
      method: "POST",
      body: JSON.stringify({ browserTranscription }),
    });
  },

  // Get all voice memos
  getAll: async (): Promise<any[]> => {
    return apiRequest("/api/voice-memos");
  },

  // Get specific voice memo
  get: async (id: number): Promise<any> => {
    return apiRequest(`/api/voice-memos/${id}`);
  },

  // Update voice memo
  update: async (id: number, updates: any): Promise<any> => {
    return apiRequest(`/api/voice-memos/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },

  // Delete voice memo
  delete: async (id: number): Promise<void> => {
    return apiRequest(`/api/voice-memos/${id}`, {
      method: "DELETE",
    });
  },
};

/**
 * Task API Functions
 */
export const taskApi = {
  // Create new task
  create: async (task: any): Promise<any> => {
    return apiRequest("/api/tasks", {
      method: "POST",
      body: JSON.stringify(task),
    });
  },

  // Get all tasks
  getAll: async (category?: string): Promise<any[]> => {
    const url = category ? `/api/tasks?category=${encodeURIComponent(category)}` : "/api/tasks";
    return apiRequest(url);
  },

  // Get specific task
  get: async (id: number): Promise<any> => {
    return apiRequest(`/api/tasks/${id}`);
  },

  // Update task
  update: async (id: number, updates: any): Promise<any> => {
    return apiRequest(`/api/tasks/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },

  // Delete task
  delete: async (id: number): Promise<void> => {
    return apiRequest(`/api/tasks/${id}`, {
      method: "DELETE",
    });
  },

  // Get task statistics
  getStats: async (startDate: string, endDate: string): Promise<any> => {
    return apiRequest(`/api/tasks/stats?startDate=${startDate}&endDate=${endDate}`);
  },
};

/**
 * Journal API Functions
 */
export const journalApi = {
  // Create new journal entry
  create: async (entry: any): Promise<any> => {
    return apiRequest("/api/journal-entries", {
      method: "POST",
      body: JSON.stringify(entry),
    });
  },

  // Get all journal entries
  getAll: async (startDate?: string, endDate?: string): Promise<any[]> => {
    let url = "/api/journal-entries";
    if (startDate && endDate) {
      url += `?startDate=${startDate}&endDate=${endDate}`;
    }
    return apiRequest(url);
  },

  // Get specific journal entry
  get: async (id: number): Promise<any> => {
    return apiRequest(`/api/journal-entries/${id}`);
  },

  // Update journal entry
  update: async (id: number, updates: any): Promise<any> => {
    return apiRequest(`/api/journal-entries/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },

  // Delete journal entry
  delete: async (id: number): Promise<void> => {
    return apiRequest(`/api/journal-entries/${id}`, {
      method: "DELETE",
    });
  },

  // Get daily prompt
  getPrompt: async (): Promise<{ prompt: string }> => {
    return apiRequest("/api/journal-prompt");
  },
};

/**
 * Analytics API Functions
 */
export const analyticsApi = {
  // Get weekly analytics
  getWeekly: async (): Promise<any> => {
    return apiRequest("/api/analytics/weekly");
  },
};

/**
 * AI Insights API Functions
 */
export const aiInsightsApi = {
  // Get all insights
  getAll: async (): Promise<any[]> => {
    return apiRequest("/api/ai-insights");
  },

  // Generate new insights
  generate: async (): Promise<any> => {
    return apiRequest("/api/ai-insights/generate", {
      method: "POST",
    });
  },

  // Update insight (dismiss, etc.)
  update: async (id: number, updates: any): Promise<any> => {
    return apiRequest(`/api/ai-insights/${id}`, {
      method: "PATCH",
      body: JSON.stringify(updates),
    });
  },

  // Delete insight
  delete: async (id: number): Promise<void> => {
    return apiRequest(`/api/ai-insights/${id}`, {
      method: "DELETE",
    });
  },
};

/**
 * Utility function to invalidate queries after mutations
 * Helps keep the UI in sync with server state
 */
export const invalidateQueries = (queryKeys: string[]) => {
  queryKeys.forEach(key => {
    queryClient.invalidateQueries({ queryKey: [key] });
  });
};