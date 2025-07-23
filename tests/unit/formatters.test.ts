/**
 * Unit tests for formatting utilities
 */

import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatRelativeTime,
  formatDuration,
  formatFileSize,
  truncateText,
  capitalize,
  toTitleCase,
  formatCompletionPercentage,
  formatNumberWithSuffix,
  formatTimerDisplay,
  getInitials,
  formatStreak,
} from '../../client/src/utils/formatters';

describe('formatters', () => {
  describe('formatDuration', () => {
    it('should format seconds correctly', () => {
      expect(formatDuration(30)).toBe('30s');
      expect(formatDuration(0)).toBe('0s');
    });

    it('should format minutes correctly', () => {
      expect(formatDuration(60)).toBe('1m');
      expect(formatDuration(90)).toBe('1m 30s');
      expect(formatDuration(120)).toBe('2m');
    });

    it('should format hours correctly', () => {
      expect(formatDuration(3600)).toBe('1h');
      expect(formatDuration(3660)).toBe('1h 1m');
      expect(formatDuration(7200)).toBe('2h');
    });
  });

  describe('formatFileSize', () => {
    it('should format bytes correctly', () => {
      expect(formatFileSize(0)).toBe('0 B');
      expect(formatFileSize(500)).toBe('500 B');
    });

    it('should format kilobytes correctly', () => {
      expect(formatFileSize(1024)).toBe('1 KB');
      expect(formatFileSize(1536)).toBe('1.5 KB');
    });

    it('should format megabytes correctly', () => {
      expect(formatFileSize(1024 * 1024)).toBe('1 MB');
      expect(formatFileSize(1024 * 1024 * 2.5)).toBe('2.5 MB');
    });
  });

  describe('truncateText', () => {
    it('should not truncate short text', () => {
      expect(truncateText('Hello', 10)).toBe('Hello');
    });

    it('should truncate long text', () => {
      expect(truncateText('This is a very long text that should be truncated', 20))
        .toBe('This is a very long...');
    });

    it('should handle empty strings', () => {
      expect(truncateText('', 10)).toBe('');
    });
  });

  describe('capitalize', () => {
    it('should capitalize first letter', () => {
      expect(capitalize('hello')).toBe('Hello');
      expect(capitalize('HELLO')).toBe('Hello');
    });

    it('should handle empty strings', () => {
      expect(capitalize('')).toBe('');
    });
  });

  describe('toTitleCase', () => {
    it('should convert camelCase to Title Case', () => {
      expect(toTitleCase('helloWorld')).toBe('Hello World');
      expect(toTitleCase('getUserName')).toBe('Get User Name');
    });

    it('should convert snake_case to Title Case', () => {
      expect(toTitleCase('hello_world')).toBe('Hello World');
      expect(toTitleCase('get_user_name')).toBe('Get User Name');
    });

    it('should handle kebab-case', () => {
      expect(toTitleCase('hello-world')).toBe('Hello World');
    });
  });

  describe('formatCompletionPercentage', () => {
    it('should calculate percentage correctly', () => {
      expect(formatCompletionPercentage(5, 10)).toBe('50%');
      expect(formatCompletionPercentage(1, 3)).toBe('33%');
    });

    it('should handle zero total', () => {
      expect(formatCompletionPercentage(0, 0)).toBe('0%');
    });

    it('should handle complete tasks', () => {
      expect(formatCompletionPercentage(10, 10)).toBe('100%');
    });
  });

  describe('formatNumberWithSuffix', () => {
    it('should not add suffix for small numbers', () => {
      expect(formatNumberWithSuffix(999)).toBe('999');
    });

    it('should add K suffix for thousands', () => {
      expect(formatNumberWithSuffix(1000)).toBe('1.0K');
      expect(formatNumberWithSuffix(1500)).toBe('1.5K');
    });

    it('should add M suffix for millions', () => {
      expect(formatNumberWithSuffix(1000000)).toBe('1.0M');
      expect(formatNumberWithSuffix(2500000)).toBe('2.5M');
    });
  });

  describe('formatTimerDisplay', () => {
    it('should format timer display correctly', () => {
      expect(formatTimerDisplay(0)).toBe('00:00');
      expect(formatTimerDisplay(30)).toBe('00:30');
      expect(formatTimerDisplay(60)).toBe('01:00');
      expect(formatTimerDisplay(125)).toBe('02:05');
    });
  });

  describe('getInitials', () => {
    it('should get initials from name', () => {
      expect(getInitials('John Doe')).toBe('JD');
      expect(getInitials('Jane Smith Johnson')).toBe('JS');
    });

    it('should handle single name', () => {
      expect(getInitials('John')).toBe('J');
    });

    it('should handle empty string', () => {
      expect(getInitials('')).toBe('');
    });
  });

  describe('formatStreak', () => {
    it('should format streak count correctly', () => {
      expect(formatStreak(0)).toBe('No streak');
      expect(formatStreak(1)).toBe('1 day streak');
      expect(formatStreak(5)).toBe('5 day streak');
    });
  });
});