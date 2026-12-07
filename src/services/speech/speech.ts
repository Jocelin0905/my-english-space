/**
 * 语音朗读服务。
 *
 * V1 用浏览器内置的 Web Speech API（SpeechSynthesis），零成本、无需后端。
 * 这个模块被刻意设计成「可替换接口」——上层只调用 speakSentence / speakWord，
 * 将来换成付费高质量 TTS 时，只需要替换本文件的实现，页面无需改动。
 *
 * 已知的浏览器坑（都已处理）：
 * - Chrome 的 getVoices() 首次返回空数组，要等 voiceschanged 事件；
 * - 连续点击会排队播放，导致「点了三下听到三遍」，所以播放前先 cancel；
 * - 部分设备没有英语语音包，必须给出明确提示而不是静默失败。
 */
export type SpeechStatus = 'unsupported' | 'no-voice' | 'ready';

export interface SpeakOptions {
  lang: 'en-US' | 'en-GB';
  rate: number;
}

let voicesCache: SpeechSynthesisVoice[] = [];
let voicesReady = false;

function synth(): SpeechSynthesis | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  return window.speechSynthesis;
}

function refreshVoices(): SpeechSynthesisVoice[] {
  const s = synth();
  if (!s) return [];
  const list = s.getVoices();
  if (list.length) {
    voicesCache = list;
    voicesReady = true;
  }
  return voicesCache;
}

if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  refreshVoices();
  window.speechSynthesis.onvoiceschanged = () => {
    refreshVoices();
    listeners.forEach((l) => l(currentKey));
  };
}

/** 当前正在朗读的对象 key（句子 id 或 word:<lemma>），用于驱动 UI 状态 */
let currentKey: string | null = null;
const listeners = new Set<(key: string | null) => void>();

function emit(key: string | null): void {
  currentKey = key;
  listeners.forEach((l) => l(key));
}

export function subscribeSpeech(cb: (key: string | null) => void): () => void {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function getSpeakingKey(): string | null {
  return currentKey;
}

export function getStatus(): SpeechStatus {
  if (!synth()) return 'unsupported';
  const voices = refreshVoices();
  if (!voicesReady) return 'ready'; // 还在加载，先允许尝试
  const en = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  return en.length ? 'ready' : 'no-voice';
}

export function hasVoiceFor(lang: 'en-US' | 'en-GB'): boolean {
  const voices = refreshVoices();
  if (!voices.length) return true;
  const target = lang.toLowerCase();
  return voices.some((v) => v.lang?.toLowerCase().startsWith(target)) ||
    voices.some((v) => v.lang?.toLowerCase().startsWith('en'));
}

function pickVoice(lang: 'en-US' | 'en-GB'): SpeechSynthesisVoice | null {
  const voices = refreshVoices();
  if (!voices.length) return null;
  const target = lang.toLowerCase();
  const exact = voices.filter((v) => v.lang?.toLowerCase().replace('_', '-') === target);
  const family = voices.filter((v) => v.lang?.toLowerCase().startsWith(target));
  const anyEnglish = voices.filter((v) => v.lang?.toLowerCase().startsWith('en'));
  const pool = exact.length ? exact : family.length ? family : anyEnglish;
  if (!pool.length) return null;
  // 优先本地语音，延迟更低、离线可用
  return pool.find((v) => v.localService) ?? pool[0];
}

let utterance: SpeechSynthesisUtterance | null = null;

export interface SpeakResult {
  ok: boolean;
  reason?: 'unsupported' | 'no-voice';
}

/**
 * 朗读一段文本。
 * @param key 用于 UI 高亮播放状态，例如 sentence id / word:<lemma>
 */
export function speak(text: string, key: string, options: SpeakOptions): SpeakResult {
  const s = synth();
  if (!s) return { ok: false, reason: 'unsupported' };

  const trimmed = text.trim();
  if (!trimmed) return { ok: false };

  // 关键：先取消上一次，避免连点造成排队播放
  s.cancel();

  const voice = pickVoice(options.lang);
  if (!voice && getStatus() === 'no-voice') return { ok: false, reason: 'no-voice' };

  utterance = new SpeechSynthesisUtterance(trimmed);
  utterance.lang = options.lang;
  utterance.rate = Math.min(1.4, Math.max(0.5, options.rate));
  utterance.pitch = 1;
  if (voice) utterance.voice = voice;

  utterance.onstart = () => emit(key);
  utterance.onend = () => {
    if (currentKey === key) emit(null);
  };
  utterance.onerror = () => {
    if (currentKey === key) emit(null);
  };

  try {
    s.speak(utterance);
    emit(key); // 某些浏览器不触发 onstart，这里先给反馈
    return { ok: true };
  } catch {
    return { ok: false, reason: 'unsupported' };
  }
}

export function stopSpeaking(): void {
  const s = synth();
  if (!s) return;
  s.cancel();
  emit(null);
}

export const speechUnavailableMessage =
  '当前设备或浏览器没有可用的英语语音包，暂时无法朗读。建议使用最新版 Chrome / Edge / Safari，或在系统设置中安装英语语音后重试。';
