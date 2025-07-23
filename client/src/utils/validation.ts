/**
 * Validation utilities and schemas
 * Provides client-side validation for forms and user input
 */

import { z } from 'zod';
import { VALIDATION_LIMITS, AUDIO_CONFIG } from './constants';

/**
 * Task validation schema
 */
export const taskValidationSchema = z.object({
  title: z
    .string()
    .min(1, 'Task title is required')
    .max(VALIDATION_LIMITS.TASK_TITLE_MAX, `Title must be less than ${VALIDATION_LIMITS.TASK_TITLE_MAX} characters`),
  description: z
    .string()
    .max(VALIDATION_LIMITS.TASK_DESCRIPTION_MAX, `Description must be less than ${VALIDATION_LIMITS.TASK_DESCRIPTION_MAX} characters`)
    .optional(),
  category: z
    .enum(['work', 'personal', 'school', 'health'])
    .optional(),
  priority: z
    .enum(['low', 'medium', 'high', 'urgent'])
    .optional(),
  dueDate: z
    .date()
    .optional(),
  subtasks: z
    .array(z.string())
    .optional(),
});

/**
 * Journal entry validation schema
 */
export const journalValidationSchema = z.object({
  content: z
    .string()
    .min(1, 'Journal content is required')
    .max(VALIDATION_LIMITS.JOURNAL_CONTENT_MAX, `Content must be less than ${VALIDATION_LIMITS.JOURNAL_CONTENT_MAX} characters`),
  mood: z
    .enum(['excited', 'happy', 'calm', 'neutral', 'tired', 'stressed', 'sad'])
    .optional(),
  tags: z
    .array(z.string())
    .optional(),
  isVoiceEntry: z
    .boolean()
    .optional(),
});

/**
 * Project validation schema
 */
export const projectValidationSchema = z.object({
  title: z
    .string()
    .min(1, 'Project title is required')
    .max(VALIDATION_LIMITS.PROJECT_TITLE_MAX, `Title must be less than ${VALIDATION_LIMITS.PROJECT_TITLE_MAX} characters`),
  description: z
    .string()
    .max(VALIDATION_LIMITS.PROJECT_DESCRIPTION_MAX, `Description must be less than ${VALIDATION_LIMITS.PROJECT_DESCRIPTION_MAX} characters`)
    .optional(),
  status: z
    .enum(['active', 'completed', 'paused', 'archived'])
    .optional(),
});

/**
 * Calendar event validation schema
 */
export const calendarEventValidationSchema = z.object({
  title: z
    .string()
    .min(1, 'Event title is required')
    .max(VALIDATION_LIMITS.PROJECT_TITLE_MAX, 'Title is too long'),
  description: z
    .string()
    .optional(),
  startTime: z
    .date(),
  endTime: z
    .date(),
  allDay: z
    .boolean()
    .optional(),
}).refine(data => data.startTime < data.endTime, {
  message: 'End time must be after start time',
  path: ['endTime'],
});

/**
 * Email validation
 */
export const validateEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Password strength validation
 */
export const validatePasswordStrength = (password: string): { 
  isValid: boolean; 
  score: number; 
  feedback: string[] 
} => {
  const feedback: string[] = [];
  let score = 0;

  if (password.length >= 8) {
    score += 1;
  } else {
    feedback.push('Password must be at least 8 characters long');
  }

  if (/[a-z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one lowercase letter');
  }

  if (/[A-Z]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one uppercase letter');
  }

  if (/\d/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one number');
  }

  if (/[^a-zA-Z0-9]/.test(password)) {
    score += 1;
  } else {
    feedback.push('Password must contain at least one special character');
  }

  return {
    isValid: score >= 4,
    score,
    feedback,
  };
};

/**
 * File validation for audio uploads
 */
export const validateAudioFile = (file: File): { 
  isValid: boolean; 
  error?: string 
} => {
  // Check file size
  if (file.size > VALIDATION_LIMITS.VOICE_MEMO_MAX_SIZE) {
    return {
      isValid: false,
      error: `File size must be less than ${Math.round(VALIDATION_LIMITS.VOICE_MEMO_MAX_SIZE / (1024 * 1024))}MB`,
    };
  }

  // Check MIME type
  const isValidMimeType = AUDIO_CONFIG.MIME_TYPES.some(mimeType => 
    file.type === mimeType || file.type.startsWith(mimeType.split(';')[0])
  );

  if (!isValidMimeType) {
    return {
      isValid: false,
      error: 'Invalid audio format. Please use WAV, MP3, or WebM files.',
    };
  }

  return { isValid: true };
};

/**
 * URL validation
 */
export const validateUrl = (url: string): boolean => {
  try {
    new URL(url);
    return true;
  } catch {
    return false;
  }
};

/**
 * Phone number validation (basic format check)
 */
export const validatePhoneNumber = (phone: string): boolean => {
  const phoneRegex = /^\+?[\d\s\-\(\)]+$/;
  return phoneRegex.test(phone) && phone.replace(/\D/g, '').length >= 10;
};

/**
 * Validate hex color code
 */
export const validateHexColor = (color: string): boolean => {
  const hexRegex = /^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/;
  return hexRegex.test(color);
};

/**
 * Text content validation (check for spam or inappropriate content)
 */
export const validateTextContent = (text: string): { 
  isValid: boolean; 
  warnings: string[] 
} => {
  const warnings: string[] = [];
  
  // Check for excessive uppercase
  const uppercaseRatio = (text.match(/[A-Z]/g) || []).length / text.length;
  if (uppercaseRatio > 0.5 && text.length > 10) {
    warnings.push('Text contains excessive uppercase letters');
  }
  
  // Check for excessive special characters
  const specialCharRatio = (text.match(/[^a-zA-Z0-9\s]/g) || []).length / text.length;
  if (specialCharRatio > 0.3) {
    warnings.push('Text contains excessive special characters');
  }
  
  // Check for repeated patterns
  if (/(.{3,})\1{3,}/.test(text)) {
    warnings.push('Text contains suspicious repeated patterns');
  }
  
  return {
    isValid: warnings.length === 0,
    warnings,
  };
};

/**
 * Date range validation
 */
export const validateDateRange = (startDate: Date, endDate: Date): { 
  isValid: boolean; 
  error?: string 
} => {
  if (startDate >= endDate) {
    return {
      isValid: false,
      error: 'End date must be after start date',
    };
  }
  
  const daysDifference = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24));
  if (daysDifference > 365) {
    return {
      isValid: false,
      error: 'Date range cannot exceed 365 days',
    };
  }
  
  return { isValid: true };
};

/**
 * Tags validation
 */
export const validateTags = (tags: string[]): { 
  isValid: boolean; 
  error?: string 
} => {
  if (tags.length > 10) {
    return {
      isValid: false,
      error: 'Maximum 10 tags allowed',
    };
  }
  
  const invalidTags = tags.filter(tag => 
    tag.length > 50 || 
    tag.length < 2 || 
    !/^[a-zA-Z0-9\s\-_]+$/.test(tag)
  );
  
  if (invalidTags.length > 0) {
    return {
      isValid: false,
      error: 'Tags must be 2-50 characters and contain only letters, numbers, spaces, hyphens, and underscores',
    };
  }
  
  return { isValid: true };
};