import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { SentenceCard } from '../components/sentence/SentenceCard';
import { EmptyState } from '../components/ui/EmptyState';
import { useConfirm } from '../hooks/useConfirm';
import { useToast } from '../components/ui/Toast';

type Tab = 'mine' | 'system' | 'all';

export default function SentencesPage() {
  const { sentences, scenarios, sceneName, actions } = useApp();
  const { confirm, confirmElement } = useConfirm();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('mine');
  const [sceneFilter, setSceneFilter] = useState('all');
  const [query, setQuery] = useState('');

  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sentences
      .filter((s) => {
        if (tab === 'mine' && s.source !== 'user') return false;
        if (tab === 'system' && s.source !== 'system') return false;
        if (sceneFilter !== 'all' && s.sceneId !== sceneFilter) return false;
        if (!q) return true;
        return s.en.toLowerCase().includes(q) || s.zh.includes(q);
      })
      .sort((a, b) => b.createdAt - a.createdAt);
  }, [sentences, tab, sceneFilter, query]);

  const mineCount = sentences.filter((s) => s.source === 'user').length;

  return (
    <div className="page">
      <PageHeader
        eyebrow="My Sentences"
        title="个人句子库"
        subtitle="你在课堂、社交、视频里遇到的句子都可以放进来。加进来之后，它和内置句子享受完全一样的待遇：可以朗读、可以点词、能进词汇库和复习。"
        actions={
          <Link to="/sentences/add" className="btn btn--primary">
            ＋ 添加句子
          </Link>
        }
      />

      <div className="toolbar toolbar--wrap">
        <div className="segmented">
          <button type="button" className={tab === 'mine' ? 'is-active' : ''} onClick={() => setTab('mine')}>
            我添加的 {mineCount}
          </button>
          <button type="button" className={tab === 'system' ? 'is-active' : ''} onClick={() => setTab('system')}>
            内置 {sentences.length - mineCount}
          </button>
          <button type="button" className={tab === 'all' ? 'is-active' : ''} onClick={() => setTab('all')}>
            全部 {sentences.length}
          </button>
        </div>
      </div>

      <div className="toolbar toolbar--wrap">
        <input
          className="input input--search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="搜索英文或中文"
        />
        <select
          className="input input--select"
          value={sceneFilter}
          onChange={(e) => setSceneFilter(e.target.value)}
        >
          <option value="all">全部场景</option>
          {scenarios.map((s) => (
            <option key={s.id} value={s.id}>
              {sceneName(s.id)}
            </option>
          ))}
        </select>
      </div>

      {list.length === 0 ? (
        <EmptyState
          icon="✍️"
          title={tab === 'mine' ? '还没有自己添加的句子' : '没有符合条件的句子'}
          description="比如课堂上想说但没说出来的一句、在剧里听到的一句话，都可以加进来。"
          action={
            <Link to="/sentences/add" className="btn btn--primary btn--sm">
              ＋ 添加句子
            </Link>
          }
        />
      ) : (
        <div className="stack">
          {list.map((s) => (
            <SentenceCard
              key={s.id}
              sentence={s}
              onEdit={(x) => navigate(`/sentences/add?edit=${x.id}`)}
              onDelete={(x) =>
                confirm(
                  { title: '删除这个句子？', description: x.en, danger: true, confirmText: '删除' },
                  () => {
                    actions.deleteSentence(x.id);
                    toast('句子已删除');
                  },
                )
              }
            />
          ))}
        </div>
      )}

      {confirmElement}
    </div>
  );
}
