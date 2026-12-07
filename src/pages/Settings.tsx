import { useRef, useState } from 'react';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { useToast } from '../components/ui/Toast';
import { useConfirm } from '../hooks/useConfirm';
import { useSpeak } from '../hooks/useSpeak';
import { downloadExport, ImportError, parseImport } from '../services/storage/backup';
import { getStatus, speechUnavailableMessage } from '../services/speech/speech';
import { Sheet } from '../components/ui/Sheet';
import type { AppData } from '../types';

export default function SettingsPage() {
  const { data, words, sentences, actions } = useApp();
  const { toast } = useToast();
  const { confirm, confirmElement } = useConfirm();
  const { playSentence, speakingKey } = useSpeak();
  const fileRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<AppData | null>(null);

  const settings = data.settings;
  const speechStatus = getStatus();
  const isSpeaking = speakingKey === 'sentence:preview';

  const handleFile = async (file?: File) => {
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = parseImport(text);
      setPending(parsed);
    } catch (err) {
      toast(err instanceof ImportError ? err.message : '读取文件失败，请确认文件格式');
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Settings"
        title="设置"
        subtitle="这里只影响你自己的使用体验。所有偏好都保存在本机。"
      />

      <section className="section">
        <div className="section__head">
          <h2>语音</h2>
        </div>

        <div className="setting-row">
          <div>
            <strong>口音</strong>
            <p>部分设备只装了其中一种语音，切换后可以点「试听」确认。</p>
          </div>
          <div className="segmented">
            <button
              type="button"
              className={settings.accent === 'en-US' ? 'is-active' : ''}
              onClick={() => actions.updateSettings({ accent: 'en-US' })}
            >
              美式
            </button>
            <button
              type="button"
              className={settings.accent === 'en-GB' ? 'is-active' : ''}
              onClick={() => actions.updateSettings({ accent: 'en-GB' })}
            >
              英式
            </button>
          </div>
        </div>

        <div className="setting-row">
          <div>
            <strong>语速</strong>
            <p>当前 {settings.rate.toFixed(2)}×，听不清时调慢一点。</p>
          </div>
          <input
            type="range"
            min={0.6}
            max={1.3}
            step={0.05}
            value={settings.rate}
            onChange={(e) => actions.updateSettings({ rate: Number(e.target.value) })}
            aria-label="语速"
          />
        </div>

        <div className="setting-row">
          <div>
            <strong>试听</strong>
            <p>
              语音引擎状态：{speechStatus === 'ready' ? '可用' : speechStatus === 'no-voice' ? '没有英语语音包' : '浏览器不支持'}
            </p>
          </div>
          <button
            type="button"
            className={`btn btn--soft ${isSpeaking ? 'is-speaking' : ''}`}
            onClick={() => {
              if (speechStatus !== 'ready') {
                toast(speechUnavailableMessage);
                return;
              }
              playSentence(
                'Hi, this is how I will sound in your lessons.',
                'preview',
              );
            }}
          >
            ▶ 试听
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>阅读</h2>
        </div>

        <label className="setting-row setting-row--switch">
          <div>
            <strong>默认显示中文翻译</strong>
            <p>关掉之后，句子卡片会先只显示英文，点一下才显示译文。</p>
          </div>
          <input
            type="checkbox"
            checked={settings.showChinese}
            onChange={(e) => actions.updateSettings({ showChinese: e.target.checked })}
          />
        </label>

        <label className="setting-row setting-row--switch">
          <div>
            <strong>单词高亮</strong>
            <p>已标记（绿）/ 待复习（橙）/ 已掌握（蓝）。</p>
          </div>
          <input
            type="checkbox"
            checked={settings.highlightWords}
            onChange={(e) => actions.updateSettings({ highlightWords: e.target.checked })}
          />
        </label>

        <label className="setting-row setting-row--switch">
          <div>
            <strong>标记单词后自动发音</strong>
            <p>方便听完立刻跟读。</p>
          </div>
          <input
            type="checkbox"
            checked={settings.autoSpeakWord}
            onChange={(e) => actions.updateSettings({ autoSpeakWord: e.target.checked })}
          />
        </label>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>数据</h2>
          <span className="section__sub">
            {Object.keys(data.words).length} 单词 · {data.userSentences.length} 我的句子 ·{' '}
            {data.favoriteSentences.length} 收藏
          </span>
        </div>

        <div className="setting-row">
          <div>
            <strong>导出备份</strong>
            <p>下载一个 JSON 文件，换设备或清空浏览器前先存一份。</p>
          </div>
          <button
            type="button"
            className="btn btn--soft"
            onClick={() => {
              const name = downloadExport(data);
              toast(`已导出 ${name}`);
            }}
          >
            导出 JSON
          </button>
        </div>

        <div className="setting-row">
          <div>
            <strong>导入备份</strong>
            <p>导入时会先校验文件结构，再让你选择合并还是覆盖。</p>
          </div>
          <>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => void handleFile(e.target.files?.[0])}
            />
            <button type="button" className="btn btn--soft" onClick={() => fileRef.current?.click()}>
              选择文件
            </button>
          </>
        </div>

        <div className="setting-row">
          <div>
            <strong>清空学习数据</strong>
            <p>会删除所有标记、句子、收藏和记录，且不可恢复。建议先导出。</p>
          </div>
          <button
            type="button"
            className="btn btn--danger-text btn--soft"
            onClick={() =>
              confirm(
                {
                  title: '确定清空所有学习数据？',
                  description: `将删除 ${words.length} 个单词、${data.userSentences.length} 条自制句子、${data.favoriteSentences.length} 条收藏和全部学习记录。此操作不可撤销。`,
                  danger: true,
                  confirmText: '我确定，清空',
                },
                () => {
                  void actions.clearAll().then(() => toast('学习数据已清空'));
                },
              )
            }
          >
            清空数据
          </button>
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>关于</h2>
        </div>
        <div className="about-box">
          <p>
            <strong>My English Space v1.0</strong> · 纯前端应用，数据保存在浏览器 IndexedDB 中，
            不上传任何服务器，也不需要登录。
          </p>
          <p>
            当前句子库：{sentences.length} 条（内置 + 你添加的）。
            语音由浏览器 Web Speech API 提供，不同设备音质会有差异。
          </p>
        </div>
      </section>

      <Sheet
        open={!!pending}
        onClose={() => setPending(null)}
        title="要如何导入这份备份？"
        subtitle={
          pending
            ? `文件里有 ${Object.keys(pending.words).length} 个单词、${pending.userSentences.length} 条自制句子。`
            : ''
        }
      >
        <div className="stack">
          <button
            type="button"
            className="import-option"
            onClick={() => {
              if (pending) actions.importData(pending, 'merge');
              setPending(null);
              toast('已合并导入，保留原有数据');
            }}
          >
            <strong>合并导入（推荐）</strong>
            <span>保留现有数据，把备份里多出来的内容加进来，同名单词以较新的为准。</span>
          </button>
          <button
            type="button"
            className="import-option import-option--danger"
            onClick={() =>
              confirm(
                {
                  title: '覆盖现有数据？',
                  description: '当前所有学习数据会被备份文件替换。',
                  danger: true,
                  confirmText: '覆盖导入',
                },
                () => {
                  if (pending) actions.importData(pending, 'replace');
                  setPending(null);
                  toast('已用备份覆盖当前数据');
                },
              )
            }
          >
            <strong>覆盖导入</strong>
            <span>用备份文件替换当前全部数据，适合换设备后恢复。</span>
          </button>
        </div>
      </Sheet>

      {confirmElement}
    </div>
  );
}
