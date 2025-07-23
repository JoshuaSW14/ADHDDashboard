/**
 * Utility functions for formatting data and text
 * Provides consistent formatting across the application
 */

import { format, formatDistanceToNow, isToday, isYesterday, parseISO } from 'date-fns';
import { DATE_FORMATS } from './constants';

/**
 * Format a date into a human-readable string
 * Handles different date formats and relative dates
 */
export const formatDate = (date: Date | string, formatType: keyof typeof DATE_FORMATS = 'LONG_DATE'): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    
    if (isToday(dateObj)) {
      return 'Today';
    }
    
    if (isYesterday(dateObj)) {
      return 'Yesterday';
    }
    
    return format(dateObj, DATE_FORMATS[formatType]);
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
};

/**
 * Format a date as relative time (e.g., "2 hours ago")
 */
export const formatRelativeTime = (date: Date | string): string => {
  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return formatDistanceToNow(dateObj, { addSuffix: true });
  } catch (error) {
    console.error('Error formatting relative time:', error);
    return 'Unknown time';
  }
};

/**
 * Format duration in seconds to human-readable format
 */
export const formatDuration = (seconds: number): string => {
  if (seconds < 60) {
    return `${Math.floor(seconds)}s`;
  }
  
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  
  if (minutes < 60) {
    return remainingSeconds > 0 ? `${minutes}m ${remainingSeconds}s` : `${minutes}m`;
  }
  
  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  
  return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
};

/**
 * Format file size in bytes to human-readable format
 */
export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
};

/**
 * Truncate text to specified length with ellipsis
 */
export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + '...';
};

/**
 * Capitalize first letter of a string
 */
export const capitalize = (text: string): string => {
  if (!text) return '';
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
};

/**
 * Convert camelCase or snake_case to Title Case
 */
export const toTitleCase = (text: string): string => {
  return text
    .replace(/([A-Z])/g, ' $1') // Add space before capital letters
    .replace(/[_-]/g, ' ') // Replace underscores and hyphens with spaces
    .split(' ')
    .map(word => capitalize(word))
    .join(' ')
    .trim();
};

/**
 * Format task completion percentage
 */
export const formatCompletionPercentage = (completed: number, total: number): string => {
  if (total === 0) return '0%';
  const percentage = Math.round((completed / total) * 100);
  return `${percentage}%`;
};

/**
 * Format a number with appropriate suffix (K, M, etc.)
 */
export const formatNumberWithSuffix = (num: number): string => {
  if (num < 1000) return num.toString();
  if (num < 1000000) return `${(num / 1000).toFixed(1)}K`;
  if (num < 1000000000) return `${(num / 1000000).toFixed(1)}M`;
  return `${(num / 1000000000).toFixed(1)}B`;
};

/**
 * Format mood emoji and text
 */
export const formatMood = (mood: string): { emoji: string; label: string } => {
  const moodMap = {
    excited: { emoji: '😄', label: 'Excited' },
    happy: { emoji: '😊', label: 'Happy' },
    calm: { emoji: '😌', label: 'Calm' },
    neutral: { emoji: '😐', label: 'Neutral' },
    tired: { emoji: '😴', label: 'Tired' },
    stressed: { emoji: '😰', label: 'Stressed' },
    sad: { emoji: '😢', label: 'Sad' },
  };
  
  return moodMap[mood as keyof typeof moodMap] || { emoji: '😐', label: 'Neutral' };
};

/**
 * Format time in MM:SS format for timers
 */
export const formatTimerDisplay = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

/**
 * Format priority level with appropriate styling
 */
export const formatPriority = (priority: string): { label: string; colorClass: string } => {
  const priorityMap = {
    low: { label: 'Low', colorClass: 'text-gray-500' },
    medium: { label: 'Medium', colorClass: 'text-yellow-500' },
    high: { label: 'High', colorClass: 'text-orange-500' },
    urgent: { label: 'Urgent', colorClass: 'text-red-500' },
  };
  
  return priorityMap[priority as keyof typeof priorityMap] || { label: 'Medium', colorClass: 'text-yellow-500' };
};

/**
 * Generate initials from a name
 */
export const getInitials = (name: string): string => {
  return name
    .split(' ')
    .map(word => word.charAt(0))
    .join('')
    .toUpperCase()
    .slice(0, 2);
};

/**
 * Format streak count with appropriate styling
 */
export const formatStreak = (count: number): string => {
  if (count === 0) return 'No streak';
  if (count === 1) return '1 day streak';
  return `${count} day streak`;
};