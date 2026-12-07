import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { SentenceCard } from '../components/sentence/SentenceCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useConfirm } from '../hooks/useConfirm';
import { useToast } from '../components/ui/Toast';
import { tokenize } from '../services/dictionary/tokenize';
import { KNOWN_LEMMAS } from '../data/dictionary';

type Filter = 'all' | 'mine' | 'marked';

export default function SceneDetailPage() {
  const { sceneId = '' } = useParams();
  const navigate = useNavigate();
  const { sceneOf, sentencesOfScene, actions, wordByLemma, sentenceCountByScene } = useApp();
  const { confirm, confirmElement } = useConfirm();
  const { toast } = useToast();
  const [filter, setFilter] = useState<Filter>('all');

  const scene = sceneOf(sceneId);

  useEffect(() => {
    if (scene) actions.logSceneVisit(scene.id);
  }, [scene, actions]);

  const all = useMemo(() => sentencesOfScene(sceneId), [sentencesOfScene, sceneId]);

  const list = useMemo(() => {
    if (filter === 'mine') return all.filter((s) => s.source === 'user');
    if (filter === 'marked') {
      const marked = new Set(wordByLemma.keys());
      return all.filter((s) =>
        tokenize(s.en, KNOWN_LEMMAS).some((t) => t.isWord && marked.has(t.lemma)),
      );
    }
    return all;
  }, [all, filter, wordByLemma]);

  if (!scene) {
    return (
      <div className="page">
        <EmptyState
          icon="🧭"
          title="找不到这个场景"
          description="它可能已经被删除了。"
          action={
            <Link to="/scenarios" className="btn btn--primary">
              回到场景列表
            </Link>
          }
        />
      </div>
    );
  }

  const mineCount = all.filter((s) => s.source === 'user').length;

  return (
    <div className="page">
      <PageHeader
        eyebrow={`${scene.name} · ${sentenceCountByScene[scene.id] ?? all.length} 条句子`}
        title={scene.nameZh}
        subtitle={scene.description}
        backTo={`/scenarios/${scene.categoryId}`}
        backLabel="返回场景"
        actions={
          <div className="btn-row">
            <Link to={`/sentences/add?scene=${scene.id}`} className="btn btn--primary btn--sm">
              ＋ 添加句子
            </Link>
          </div>
        }
      />

      <div className="toolbar">
        <div className="segmented">
          <button
            type="button"
            className={filter === 'all' ? 'is-active' : ''}
            onClick={() => setFilter('all')}
          >
            全部 {all.length}
          </button>
          <button
            type="button"
            className={filter === 'mine' ? 'is-active' : ''}
            onClick={() => setFilter('mine')}
          >
            我添加的 {mineCount}
          </button>
          <button
            type="button"
            className={filter === 'marked' ? 'is-active' : ''}
            onClick={() => setFilter('marked')}
          >
            含我的单词
          </button>
        </div>
        <Link to={`/review?scene=${scene.id}`} className="btn btn--soft btn--sm">
          复习这个场景
        </Link>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon="✍️"
          title={filter === 'all' ? '这个场景还没有句子' : '没有符合条件的句子'}
          description={
            filter === 'all'
              ? '把你在课堂上、生活里遇到的相关句子加进来。'
              : '换个筛选条件，或者先把句子里的单词标记进词汇库。'
          }
          action={
            <Link to={`/sentences/add?scene=${scene.id}`} className="btn btn--primary btn--sm">
              ＋ 添加句子
            </Link>
          }
        />
      ) : (
        <div className="stack">
          {list.map((sentence) => (
            <SentenceCard
              key={sentence.id}
              sentence={sentence}
              showScene={false}
              onEdit={(s) => navigate(`/sentences/add?edit=${s.id}`)}
              onDelete={(s) =>
                confirm(
                  {
                    title: '删除这个句子？',
                    description: s.en,
                    danger: true,
                    confirmText: '删除',
                  },
                  () => {
                    actions.deleteSentence(s.id);
                    toast('句子已删除');
                  },
                )
              }
            />
          ))}
        </div>
      )}

      <p className="hint-line">
        点击句子里的任意单词，就能查看释义并标记进个人词汇库 —— 标记后全站高亮。
      </p>

      {confirmElement}
    </div>
  );
}
