import type { AppData, Settings } from '../types';

export const DEFAULT_SETTINGS: Settings = {
  accent: 'en-US',
  rate: 1,
  showChinese: true,
  highlightWords: true,
  autoSpeakWord: true,
};

export const EMPTY_DATA: AppData = {
  version: 1,
  words: {},
  userSentences: [],
  userScenes: [],
  edits: {},
  favoriteSentences: [],
  expressions: [],
  sentenceStates: {},
  reviewLog: [],
  history: [],
  settings: { ...DEFAULT_SETTINGS },
};

export const SETTINGS_KEY = 'mes.settings.v1';

export function loadSettings(): Settings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* 隐私模式下 localStorage 可能不可用，忽略即可，数据仍在内存里 */
  }
}
