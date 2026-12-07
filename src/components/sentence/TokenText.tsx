import { useMemo } from 'react';
import { useApp } from '../../store/AppStore';
import { KNOWN_LEMMAS } from '../../data/dictionary';
import { tokenize } from '../../services/dictionary/tokenize';
import { useWordSheet } from '../vocabulary/WordSheetProvider';

interface TokenTextProps {
  text: string;
  sceneId?: string;
  /** 打开单词弹窗时一并带上的语境句子 */
  context?: string;
  className?: string;
}

/**
 * 逐词可交互的英文文本。
 *
 * 这是产品的核心交互：任何英文句子都不是一块文本，而是由可点击的单词组成。
 * 已标记 / 待复习 / 已掌握的单词会在这里统一上色——同一个组件用在首页、场景、
 * 句子库、复习中心，所以「全站高亮」天然一致。
 */
export function TokenText({ text, sceneId, context, className }: TokenTextProps) {
  const { wordByLemma, data } = useApp();
  const { openWord } = useWordSheet();

  const tokens = useMemo(() => tokenize(text, KNOWN_LEMMAS), [text]);

  return (
    <span className={`token-text ${className ?? ''}`}>
      {tokens.map((token, index) => {
        if (!token.isWord) {
          return <span key={`gap-${index}`}>{token.raw}</span>;
        }
        const entry = wordByLemma.get(token.lemma);
        const stateClass =
          data.settings.highlightWords && entry ? ` tok--${entry.state}` : '';
        return (
          <button
            key={`w-${index}`}
            type="button"
            className={`tok${stateClass}`}
            onClick={() =>
              openWord({ lemma: token.lemma, form: token.raw, sceneId, context })
            }
            title={entry?.customZh || entry?.baseZh || '点击查看释义'}
          >
            {token.raw}
          </button>
        );
      })}
    </span>
  );
}
