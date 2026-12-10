import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { TokenText } from '../components/sentence/TokenText';
import { EmptyState } from '../components/ui/EmptyState';
import { useConfirm } from '../hooks/useConfirm';
import { useToast } from '../components/ui/Toast';
import { useWordSheet } from '../components/vocabulary/WordSheetProvider';
import { useSpeak } from '../hooks/useSpeak';
import { tokenize } from '../services/dictionary/tokenize';
import { KNOWN_LEMMAS, lookupDict } from '../services/dictionary/lookup';
import { SYSTEM_SENTENCE_MAP } from '../data/sentences';
import { CATEGORIES } from '../data/scenarios';
import type { SentenceState } from '../types';

const STATES: { key: SentenceState; label: string }[] = [
  { key: 'new', label: '未开始' },
  { key: 'learning', label: '学习中' },
  { key: 'review', label: '待复习' },
  { key: 'mastered', label: '已掌握' },
];

export default function SentenceDetailPage() {
  const { sentenceId = '' } = useParams();
  const navigate = useNavigate();
  const { sentenceById, sceneOf, scenesByCategory, customScenarios, data, actions, sceneName } = useApp();
  const { confirm, confirmElement } = useConfirm();
  const { toast } = useToast();
  const { openWord } = useWordSheet();
  const { playSentence, speakingKey } = useSpeak();
  const [moving, setMoving] = useState(false);

  const sentence = sentenceById.get(sentenceId);

  const words = useMemo(() => {
    if (!sentence) return [];
    const map = new Map<string, { lemma: string; form: string; known: boolean }>();
    for (const t of tokenize(sentence.en, KNOWN_LEMMAS)) {
      if (!t.isWord) continue;
      if (!map.has(t.lemma)) {
        map.set(t.lemma, { lemma: t.lemma, form: t.raw, known: !!lookupDict(t.lemma) });
      }
    }
    return [...map.values()];
  }, [sentence]);

  if (!sentence) {
    return (
      <div className="page">
        <EmptyState
          icon="🔍"
          title="找不到这个句子"
          description="它可能已经被删除了。"
          action={
            <Link to="/sentences" className="btn btn--primary">
              回到句子库
            </Link>
          }
        />
      </div>
    );
  }

  const isFavorite = data.favoriteSentences.includes(sentence.id);
  const isSpeaking = speakingKey === `sentence:${sentence.id}`;
  const state = data.sentenceStates[sentence.id] ?? 'new';
  const original = sentence.source === 'system' ? SYSTEM_SENTENCE_MAP[sentence.id] : undefined;

  return (
    <div className="page">
      <PageHeader
        eyebrow={sentence.source === 'system' ? '内置句子' : '我添加的句子'}
        title="句子详情"
        backTo={sentence.sceneId ? `/scenarios/${sceneOf(sentence.sceneId)?.categoryId}/${sentence.sceneId}` : '/sentences'}
        backLabel="返回"
      />

      <article className="sentence sentence--detail">
        <p className="sentence__en sentence__en--lg">
          <TokenText text={sentence.en} sceneId={sentence.sceneId} context={sentence.en} />
        </p>
        {sentence.zh && <p className="sentence__zh">{sentence.zh}</p>}

        <div className="detail-actions">
          <button
            type="button"
            className={`btn ${isSpeaking ? 'btn--primary' : 'btn--soft'}`}
            onClick={() => playSentence(sentence.en, sentence.id)}
          >
            {isSpeaking ? '⏸ 播放中' : '▶ 播放整句'}
          </button>
          <button
            type="button"
            className={`btn ${isFavorite ? 'btn--primary' : 'btn--soft'}`}
            onClick={() => actions.toggleSentenceFavorite(sentence.id)}
          >
            {isFavorite ? '★ 已收藏' : '☆ 收藏'}
          </button>
          <button
            type="button"
            className="btn btn--soft"
            onClick={() => navigate(`/sentences/add?edit=${sentence.id}`)}
          >
            ✎ 编辑
          </button>
          <button type="button" className="btn btn--soft" onClick={() => setMoving((v) => !v)}>
            ⇄ 移到其他场景
          </button>
          {sentence.source === 'user' && (
            <button
              type="button"
              className="btn btn--soft btn--danger-text"
              onClick={() =>
                confirm(
                  { title: '删除这个句子？', description: sentence.en, danger: true, confirmText: '删除' },
                  () => {
                    actions.deleteSentence(sentence.id);
                    toast('句子已删除');
                    navigate('/sentences');
                  },
                )
              }
            >
              🗑 删除
            </button>
          )}
        </div>

        {moving && (
          <div className="detail-move">
            <label className="field">
              <span>移动到</span>
              <select
                className="input"
                value={sentence.sceneId}
                onChange={(e) => {
                  actions.updateSentence(sentence.id, { sceneId: e.target.value });
                  setMoving(false);
                  toast(`已移动到「${sceneName(e.target.value)}」`);
                }}
              >
                {CATEGORIES.map((cat) => (
                  <optgroup key={cat.id} label={cat.name}>
                    {(scenesByCategory[cat.id] ?? []).map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameZh}
                      </option>
                    ))}
                  </optgroup>
                ))}
                {customScenarios.length > 0 && (
                  <optgroup label="我创建的分类">
                    {customScenarios.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.nameZh}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
            </label>
          </div>
        )}

        <div className="detail-meta">
          <Link className="tag tag--scene" to={`/scenarios/${sceneOf(sentence.sceneId)?.categoryId}/${sentence.sceneId}`}>
            {sceneName(sentence.sceneId)}
          </Link>
          <span className="tag">{sentence.level}</span>
          {sentence.role === 'student' && <span className="tag tag--student">学生可能说</span>}
          {sentence.origin && <span className="tag tag--ghost">来源：{sentence.origin}</span>}
          {sentence.tags.map((t) => (
            <span key={t} className="tag tag--ghost">
              #{t}
            </span>
          ))}
        </div>

        {sentence.note && <p className="sentence__note">备注：{sentence.note}</p>}

        {sentence.edited && original && (
          <div className="original-box">
            <span className="word-sheet__label">原始内置句子</span>
            <p>{original.en}</p>
            <p className="muted">{original.zh}</p>
          </div>
        )}
      </article>

      <section className="section">
        <div className="section__head">
          <h2>学习状态</h2>
        </div>
        <div className="chip-row">
          {STATES.map((s) => (
            <button
              key={s.key}
              type="button"
              className={`chip chip--select ${state === s.key ? 'is-active' : ''}`}
              onClick={() => actions.setSentenceState(sentence.id, s.key)}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      <section className="section">
        <div className="section__head">
          <h2>这句话里的单词</h2>
          <span className="section__sub">{words.length} 个</span>
        </div>
        <div className="chip-row chip-row--wrap">
          {words.map((w) => {
            const entry = data.words[w.lemma];
            return (
              <button
                key={w.lemma}
                type="button"
                className={`chip chip--word ${entry ? `chip--${entry.state}` : ''}`}
                onClick={() =>
                  openWord({ lemma: w.lemma, form: w.form, sceneId: sentence.sceneId, context: sentence.en })
                }
              >
                {w.form}
                {!w.known && <span className="chip__flag">?</span>}
              </button>
            );
          })}
        </div>
        <p className="hint-line">
          带 <strong>?</strong> 的词词典暂未收录，点开可以自己补充中文释义。
        </p>
      </section>

      {confirmElement}
    </div>
  );
}
