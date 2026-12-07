import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { SentenceCard } from '../components/sentence/SentenceCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useWordSheet } from '../components/vocabulary/WordSheetProvider';
import { useToast } from '../components/ui/Toast';
import { useConfirm } from '../hooks/useConfirm';

type Tab = 'words' | 'sentences' | 'expressions';

export default function FavoritesPage() {
  const { words, favoriteSentences, data, actions, sceneName } = useApp();
  const { openWord } = useWordSheet();
  const { toast } = useToast();
  const { confirm, confirmElement } = useConfirm();
  const [tab, setTab] = useState<Tab>('sentences');
  const [expr, setExpr] = useState({ en: '', zh: '' });

  const favoriteWords = words.filter((w) => w.favorite);

  return (
    <div className="page">
      <PageHeader
        eyebrow="My Favorites"
        title="收藏夹"
        subtitle="句子、单词和常用表达，集中放在这里，上课前扫一眼很方便。"
      />

      <div className="segmented segmented--wide">
        <button type="button" className={tab === 'sentences' ? 'is-active' : ''} onClick={() => setTab('sentences')}>
          句子 {favoriteSentences.length}
        </button>
        <button type="button" className={tab === 'words' ? 'is-active' : ''} onClick={() => setTab('words')}>
          单词 {favoriteWords.length}
        </button>
        <button
          type="button"
          className={tab === 'expressions' ? 'is-active' : ''}
          onClick={() => setTab('expressions')}
        >
          常用表达 {data.expressions.length}
        </button>
      </div>

      {tab === 'sentences' &&
        (favoriteSentences.length === 0 ? (
          <EmptyState
            icon="★"
            title="还没有收藏的句子"
            description="在句子卡片上点星标就能收藏。"
            action={
              <Link to="/scenarios" className="btn btn--primary btn--sm">
                去场景里找句子
              </Link>
            }
          />
        ) : (
          <div className="stack">
            {favoriteSentences.map((s) => (
              <SentenceCard key={s.id} sentence={s} />
            ))}
          </div>
        ))}

      {tab === 'words' &&
        (favoriteWords.length === 0 ? (
          <EmptyState
            icon="📖"
            title="还没有收藏的单词"
            description="在单词详情里点「收藏单词」。"
            action={
              <Link to="/vocabulary" className="btn btn--primary btn--sm">
                打开词汇库
              </Link>
            }
          />
        ) : (
          <div className="word-list">
            {favoriteWords.map((w) => (
              <div key={w.id} className="word-row">
                <button
                  type="button"
                  className="word-row__main"
                  onClick={() => openWord({ lemma: w.lemma, form: w.display, sceneId: w.sceneIds[0] })}
                >
                  <div className="word-row__head">
                    <strong>{w.display}</strong>
                    {w.ipa && <span className="word-row__ipa">/{w.ipa}/</span>}
                  </div>
                  <p className="word-row__zh">{w.customZh || w.baseZh || '待补充释义'}</p>
                  {w.sceneIds[0] && <p className="word-row__scenes">{sceneName(w.sceneIds[0])}</p>}
                </button>
                <div className="word-row__side">
                  <button
                    type="button"
                    className="icon-btn is-favorite"
                    aria-label="取消收藏"
                    onClick={() => actions.toggleWordFavorite(w.lemma)}
                  >
                    ★
                  </button>
                </div>
              </div>
            ))}
          </div>
        ))}

      {tab === 'expressions' && (
        <div>
          <div className="inline-form inline-form--stack">
            <input
              className="input"
              value={expr.en}
              onChange={(e) => setExpr({ ...expr, en: e.target.value })}
              placeholder="常用表达，例如 Thanks for your patience."
            />
            <input
              className="input"
              value={expr.zh}
              onChange={(e) => setExpr({ ...expr, zh: e.target.value })}
              placeholder="中文（可选）"
            />
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                if (!expr.en.trim()) {
                  toast('先写一句表达');
                  return;
                }
                actions.addExpression(expr);
                setExpr({ en: '', zh: '' });
                toast('已添加常用表达');
              }}
            >
              添加
            </button>
          </div>

          {data.expressions.length === 0 ? (
            <EmptyState icon="💬" title="还没有常用表达" description="把那些你想脱口而出的句子记在这里。" />
          ) : (
            <div className="stack">
              {data.expressions.map((e) => (
                <div key={e.id} className="expression">
                  <div>
                    <p className="expression__en">{e.en}</p>
                    {e.zh && <p className="expression__zh">{e.zh}</p>}
                  </div>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    aria-label="删除"
                    onClick={() =>
                      confirm(
                        { title: '删除这条表达？', description: e.en, danger: true, confirmText: '删除' },
                        () => actions.removeExpression(e.id),
                      )
                    }
                  >
                    🗑
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {confirmElement}
    </div>
  );
}
