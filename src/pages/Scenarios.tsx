import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { CATEGORIES } from '../data/scenarios';
import type { CategoryId } from '../types';
import { PageHeader } from '../components/layout/PageHeader';
import { Sheet } from '../components/ui/Sheet';
import { EmptyState } from '../components/ui/EmptyState';
import { useConfirm } from '../hooks/useConfirm';
import { useToast } from '../components/ui/Toast';

export default function ScenariosPage() {
  const { scenesByCategory, sentenceCountByScene, customScenarios, actions } = useApp();
  const { confirm, confirmElement } = useConfirm();
  const { toast } = useToast();
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: '',
    nameZh: '',
    description: '',
    icon: '📁',
    categoryId: 'teacher' as CategoryId,
  });

  const totalScenes = useMemo(
    () => Object.values(scenesByCategory).reduce((sum, list) => sum + list.length, 0),
    [scenesByCategory],
  );

  const submit = () => {
    if (!form.name.trim()) {
      toast('请填写分类的英文名称');
      return;
    }
    actions.addScene(form);
    toast(`已创建分类「${form.nameZh || form.name}」`);
    setCreating(false);
    setForm({ name: '', nameZh: '', description: '', icon: '📁', categoryId: 'teacher' });
  };

  return (
    <div className="page">
      <PageHeader
        eyebrow="Scenarios"
        title="场景学习"
        subtitle={`${totalScenes} 个场景，按你现在真正要用的场合组织。先从线上中文教师开始。`}
        actions={
          <button type="button" className="btn btn--soft" onClick={() => setCreating(true)}>
            ＋ 新建分类
          </button>
        }
      />

      {CATEGORIES.map((cat) => {
        const scenes = scenesByCategory[cat.id] ?? [];
        return (
          <section key={cat.id} className="section">
            <div className="section__head">
              <h2>
                <span aria-hidden="true">{cat.icon}</span> {cat.name}
                <small className="section__sub">{cat.nameEn}</small>
              </h2>
              <Link to={cat.route} className="link-more">
                查看 ›
              </Link>
            </div>
            <div className="scene-list">
              {scenes.map((scene) => (
                <Link
                  key={scene.id}
                  to={`/scenarios/${scene.categoryId}/${scene.id}`}
                  className="scene-row"
                >
                  <span className="scene-row__icon" aria-hidden="true">
                    {scene.icon}
                  </span>
                  <div className="scene-row__body">
                    <strong>
                      {scene.name}
                      {!scene.builtin && <em className="scene-row__mine">自定义</em>}
                    </strong>
                    <small>
                      {scene.nameZh}
                      {scene.description ? ` · ${scene.description}` : ''}
                    </small>
                  </div>
                  <span className="scene-row__count">
                    {sentenceCountByScene[scene.id] ?? 0} 句
                  </span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}

      <section className="section">
        <div className="section__head">
          <h2>我创建的分类</h2>
        </div>
        {customScenarios.length === 0 ? (
          <EmptyState
            icon="🗂"
            title="还没有自定义分类"
            description="比如「面试英语」「看剧学到的句子」，建一个属于自己的分类。"
            action={
              <button type="button" className="btn btn--primary btn--sm" onClick={() => setCreating(true)}>
                ＋ 新建分类
              </button>
            }
          />
        ) : (
          <div className="scene-list">
            {customScenarios.map((scene) => (
              <div key={scene.id} className="scene-row scene-row--custom">
                <span className="scene-row__icon" aria-hidden="true">
                  {scene.icon}
                </span>
                <Link to={`/scenarios/${scene.categoryId}/${scene.id}`} className="scene-row__body">
                  <strong>{scene.name}</strong>
                  <small>
                    {scene.nameZh} · {sentenceCountByScene[scene.id] ?? 0} 句
                  </small>
                </Link>
                <button
                  type="button"
                  className="icon-btn icon-btn--danger"
                  aria-label="删除分类"
                  onClick={() =>
                    confirm(
                      {
                        title: `删除分类「${scene.nameZh || scene.name}」？`,
                        description:
                          '分类下的句子不会被删除，会移动到同类别的其他自定义分类；系统内置句子不受影响。',
                        danger: true,
                        confirmText: '删除分类',
                      },
                      () => {
                        actions.deleteScene(scene.id);
                        toast('分类已删除，句子已保留');
                      },
                    )
                  }
                >
                  🗑
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <Sheet
        open={creating}
        onClose={() => setCreating(false)}
        title="新建场景分类"
        subtitle="用于收纳你自己的句子，例如「面试英语」「室友日常」"
        footer={
          <div className="sheet__actions">
            <button type="button" className="btn btn--soft" onClick={() => setCreating(false)}>
              取消
            </button>
            <button type="button" className="btn btn--primary" onClick={submit}>
              创建
            </button>
          </div>
        }
      >
        <div className="form">
          <label className="field">
            <span>英文名称 *</span>
            <input
              className="input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Job Interview"
            />
          </label>
          <label className="field">
            <span>中文名称</span>
            <input
              className="input"
              value={form.nameZh}
              onChange={(e) => setForm({ ...form, nameZh: e.target.value })}
              placeholder="工作面试"
            />
          </label>
          <label className="field">
            <span>说明</span>
            <input
              className="input"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="这个分类装什么句子"
            />
          </label>
          <div className="form__row">
            <label className="field">
              <span>图标</span>
              <input
                className="input"
                value={form.icon}
                maxLength={2}
                onChange={(e) => setForm({ ...form, icon: e.target.value })}
              />
            </label>
            <label className="field">
              <span>归到哪一大类</span>
              <select
                className="input"
                value={form.categoryId}
                onChange={(e) =>
                  setForm({ ...form, categoryId: e.target.value as CategoryId })
                }
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </Sheet>

      {confirmElement}
    </div>
  );
}
