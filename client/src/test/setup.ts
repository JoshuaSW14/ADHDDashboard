import '@testing-library/jest-dom';
import { beforeAll, afterEach, afterAll } from 'vitest';
import { cleanup } from '@testing-library/react';

// Mock IntersectionObserver
global.IntersectionObserver = class IntersectionObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock ResizeObserver
global.ResizeObserver = class ResizeObserver {
  constructor() {}
  disconnect() {}
  observe() {}
  unobserve() {}
};

// Mock AudioContext for audio tests
global.AudioContext = class AudioContext {
  constructor() {}
  createOscillator() {
    return {
      type: 'sine',
      frequency: { setValueAtTime: () => {} },
      detune: { setValueAtTime: () => {} },
      connect: () => {},
      disconnect: () => {},
      start: () => {},
      stop: () => {},
    };
  }
  createGain() {
    return {
      gain: { 
        setValueAtTime: () => {},
        exponentialRampToValueAtTime: () => {} 
      },
      connect: () => {},
      disconnect: () => {},
    };
  }
  createBiquadFilter() {
    return {
      type: 'lowpass',
      frequency: { setValueAtTime: () => {} },
      Q: { setValueAtTime: () => {} },
      connect: () => {},
      disconnect: () => {},
    };
  }
  get currentTime() {
    return 0;
  }
  get destination() {
    return {};
  }
};

// Mock MediaRecorder for audio recording tests
global.MediaRecorder = class MediaRecorder {
  static isTypeSupported() {
    return true;
  }
  constructor() {}
  start() {}
  stop() {}
  ondataavailable = () => {};
  onstop = () => {};
  onerror = () => {};
} as any;

// Mock navigator.mediaDevices
Object.defineProperty(navigator, 'mediaDevices', {
  writable: true,
  value: {
    getUserMedia: () => Promise.resolve({
      getTracks: () => [],
      getVideoTracks: () => [],
      getAudioTracks: () => [],
    }),
  },
});

// Mock SpeechRecognition
(global as any).SpeechRecognition = class SpeechRecognition {
  constructor() {}
  start() {}
  stop() {}
  onresult = () => {};
  onerror = () => {};
  onend = () => {};
};

(global as any).webkitSpeechRecognition = (global as any).SpeechRecognition;

// runs a cleanup after each test case
afterEach(() => {
  cleanup();
});