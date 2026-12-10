import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { Sentence } from '../../types';
import { useApp } from '../../store/AppStore';
import { useSpeak } from '../../hooks/useSpeak';
import { TokenText } from './TokenText';

interface SentenceCardProps {
  sentence: Sentence;
  /** 是否显示所属场景（场景详情页里不需要） */
  showScene?: boolean;
  onEdit?: (sentence: Sentence) => void;
  onDelete?: (sentence: Sentence) => void;
}

const LEVEL_LABEL: Record<string, string> = { A1: 'A1 入门', A2: 'A2 基础', B1: 'B1 进阶' };

/**
 * 句子卡片：英文逐词可点、整句可播放、译文可折叠、可收藏。
 * 系统句子与用户句子共用这一个组件，只是工具按钮略有差别，
 * 保证两边的交互体验完全一致。
 */
export function SentenceCard({ sentence, showScene = true, onEdit, onDelete }: SentenceCardProps) {
  const { data, actions, sceneName } = useApp();
  const { playSentence, speakingKey } = useSpeak();
  const [revealed, setRevealed] = useState<boolean | null>(null);

  const showZh = revealed ?? data.settings.showChinese;
  const isFavorite = data.favoriteSentences.includes(sentence.id);
  const isSpeaking = speakingKey === `sentence:${sentence.id}`;
  const isMine = sentence.source === 'user';

  return (
    <article
      className={`sentence ${sentence.role === 'student' ? 'sentence--student' : ''} ${
        isSpeaking ? 'sentence--speaking' : ''
      }`}
    >
      <div className="sentence__main">
        <p className="sentence__en">
          <TokenText text={sentence.en} sceneId={sentence.sceneId} context={sentence.en} />
        </p>
        {showZh ? (
          <p className="sentence__zh">{sentence.zh || <span className="muted">（还没有添加翻译）</span>}</p>
        ) : (
          <button type="button" className="sentence__reveal" onClick={() => setRevealed(true)}>
            点击显示中文
          </button>
        )}
      </div>

      <div className="sentence__foot">
        <div className="sentence__tags">
          {sentence.role === 'student' && <span className="tag tag--student">学生可能说</span>}
          {showScene && (
            <Link className="tag tag--scene" to={`/scenes/${sentence.sceneId}`}>
              {sceneName(sentence.sceneId)}
            </Link>
          )}
          <span className="tag">{LEVEL_LABEL[sentence.level] ?? sentence.level}</span>
          <span className={`tag ${isMine ? 'tag--mine' : 'tag--system'}`}>
            {isMine ? '我添加的' : '内置'}
          </span>
          {sentence.edited && <span className="tag tag--edited">已修改</span>}
        </div>

        <div className="sentence__tools">
          <button
            type="button"
            className={`icon-btn ${isFavorite ? 'is-favorite' : ''}`}
            aria-label={isFavorite ? '取消收藏' : '收藏句子'}
            onClick={() => actions.toggleSentenceFavorite(sentence.id)}
          >
            {isFavorite ? '★' : '☆'}
          </button>
          <button
            type="button"
            className={`icon-btn ${showZh ? 'is-on' : ''}`}
            aria-label="显示或隐藏翻译"
            onClick={() => setRevealed(!showZh)}
          >
            译
          </button>
          <button
            type="button"
            className={`icon-btn ${isSpeaking ? 'is-speaking' : ''}`}
            aria-label="朗读整句"
            onClick={() => playSentence(sentence.en, sentence.id)}
          >
            {isSpeaking ? '⏸' : '▶'}
          </button>
          {onEdit && (
            <button
              type="button"
              className="icon-btn"
              aria-label="编辑句子"
              onClick={() => onEdit(sentence)}
            >
              ✎
            </button>
          )}
          {onDelete && isMine && (
            <button
              type="button"
              className="icon-btn icon-btn--danger"
              aria-label="删除句子"
              onClick={() => onDelete(sentence)}
            >
              🗑
            </button>
          )}
          <Link className="icon-btn" to={`/sentences/${sentence.id}`} aria-label="句子详情">
            ›
          </Link>
        </div>
      </div>

      {sentence.note && <p className="sentence__note">备注：{sentence.note}</p>}
    </article>
  );
}
