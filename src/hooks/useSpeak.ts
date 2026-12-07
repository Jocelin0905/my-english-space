import { useCallback, useEffect, useState } from 'react';
import { useApp } from '../store/AppStore';
import { useToast } from '../components/ui/Toast';
import {
  getSpeakingKey,
  hasVoiceFor,
  speak,
  speechUnavailableMessage,
  stopSpeaking,
  subscribeSpeech,
} from '../services/speech/speech';

/**
 * 语音相关 hook：把「读句子 / 读单词 / 停止」与用户设置、提示信息打包在一起，
 * 页面里只需要 `const speak = useSpeak()`，不用关心浏览器差异。
 */
export function useSpeak() {
  const { data } = useApp();
  const { toast } = useToast();
  const settings = data.settings;
  const [speakingKey, setSpeakingKey] = useState<string | null>(getSpeakingKey());

  useEffect(() => subscribeSpeech(setSpeakingKey), []);

  const play = useCallback(
    (text: string, key: string) => {
      if (!hasVoiceFor(settings.accent)) {
        toast(speechUnavailableMessage);
        return;
      }
      const result = speak(text, key, { lang: settings.accent, rate: settings.rate });
      if (!result.ok) {
        toast(speechUnavailableMessage);
      }
    },
    [settings.accent, settings.rate, toast],
  );

  const playSentence = useCallback((text: string, id: string) => play(text, `sentence:${id}`), [play]);

  const playWord = useCallback(
    (text: string, lemma: string) => play(text, `word:${lemma}`),
    [play],
  );

  return { playSentence, playWord, stop: stopSpeaking, speakingKey };
}
