import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { PageHeader } from '../components/layout/PageHeader';
import { CATEGORIES } from '../data/scenarios';
import { TokenText } from '../components/sentence/TokenText';
import { useToast } from '../components/ui/Toast';
import { tokenize } from '../services/dictionary/tokenize';
import { KNOWN_LEMMAS, lookupDict } from '../services/dictionary/lookup';
import type { Level } from '../types';

const LEVELS: Level[] = ['A1', 'A2', 'B1'];

export default function AddSentencePage() {
  const [params] = useSearchParams();
  const editId = params.get('edit');
  const presetScene = params.get('scene');
  const presetEn = params.get('en');
  const navigate = useNavigate();
  const { sentenceById, scenarios, scenesByCategory, actions, customScenarios } = useApp();
  const { toast } = useToast();

  const editing = editId ? sentenceById.get(editId) : undefined;

  const [form, setForm] = useState({
    en: presetEn ?? '',
    zh: '',
    sceneId: presetScene ?? '',
    level: 'A1' as Level,
    tags: '',
    note: '',
    origin: '',
  });
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!editing) return;
    setForm({
      en: editing.en,
      zh: editing.zh,
      sceneId: editing.sceneId,
      level: editing.level,
      tags: editing.tags.join(', '),
      note: editing.note ?? '',
      origin: editing.origin ?? '',
    });
  }, [editing]);

  const previewTokens = useMemo(
    () => (form.en.trim() ? tokenize(form.en.trim(), KNOWN_LEMMAS) : []),
    [form.en],
  );

  const unknownWords = useMemo(
    () => [...new Set(previewTokens.filter((t) => t.isWord && !lookupDict(t.lemma)).map((t) => t.raw.toLowerCase()))],
    [previewTokens],
  );

  const wordCount = previewTokens.filter((t) => t.isWord).length;

  const sceneGroups = useMemo(
    () =>
      CATEGORIES.map((cat) => ({
        cat,
        scenes: scenesByCategory[cat.id] ?? [],
      })),
    [scenesByCategory],
  );

  const submit = () => {
    setTouched(true);
    if (!form.en.trim()) {
      toast('请先填写英文句子');
      return;
    }
    if (!form.sceneId) {
      toast('请选择这句话属于哪个场景');
      return;
    }
    const tags = form.tags
      .split(/[,，]/)
      .map((t) => t.trim())
      .filter(Boolean);

    if (editing) {
      actions.updateSentence(editing.id, {
        en: form.en.trim(),
        zh: form.zh.trim(),
        sceneId: form.sceneId,
        level: form.level,
        tags,
        note: form.note.trim() || undefined,
        origin: form.origin.trim() || undefined,
      });
      toast(
        editing.source === 'system'
          ? '已保存你的版本，原始句子仍然保留'
          : '句子已更新',
      );
      navigate(`/sentences/${editing.id}`);
      return;
    }

    const created = actions.addSentence({
      en: form.en,
      zh: form.zh,
      sceneId: form.sceneId,
      level: form.level,
      tags,
      note: form.note.trim() || undefined,
      origin: form.origin.trim() || undefined,
    });
    toast('句子已加入，点句子里的单词就能查看释义');
    navigate(`/sentences/${created.id}`);
  };

  return (
    <div className="page page--form">
      <PageHeader
        eyebrow={editing ? 'Edit Sentence' : 'Add Sentence'}
        title={editing ? '编辑句子' : '添加一句英语'}
        subtitle={
          editing
            ? editing.source === 'system'
              ? '这是内置句子。你的修改会单独保存，原始内容不会被覆盖。'
              : '修改会立即保存到本机。'
            : '英文句子和场景是必填项，其余都可以以后再补。'
        }
        backTo={editing ? `/sentences/${editing.id}` : '/sentences'}
        backLabel="返回"
      />

      <div className="form">
        <label className="field">
          <span>英文句子 *</span>
          <textarea
            className={`textarea ${touched && !form.en.trim() ? 'is-invalid' : ''}`}
            rows={3}
            value={form.en}
            onChange={(e) => setForm({ ...form, en: e.target.value })}
            placeholder="Could you say that one more time?"
          />
          <small className="field__hint">{wordCount} 个单词</small>
        </label>

        {form.en.trim() && (
          <div className="preview-card">
            <span className="preview-card__label">预览（可以直接点词）</span>
            <p className="preview-card__text">
              <TokenText text={form.en.trim()} sceneId={form.sceneId || undefined} />
            </p>
            {unknownWords.length > 0 && (
              <p className="preview-card__warn">
                有 {unknownWords.length} 个词词典暂未收录：{unknownWords.slice(0, 6).join('、')}
                {unknownWords.length > 6 ? ' 等' : ''}。不影响保存，保存后点这些词就能自己补充释义。
              </p>
            )}
          </div>
        )}

        <label className="field">
          <span>中文翻译</span>
          <textarea
            className="textarea"
            rows={2}
            value={form.zh}
            onChange={(e) => setForm({ ...form, zh: e.target.value })}
            placeholder="你能再说一遍吗？"
          />
        </label>

        <label className="field">
          <span>所属场景 *</span>
          <select
            className={`input ${touched && !form.sceneId ? 'is-invalid' : ''}`}
            value={form.sceneId}
            onChange={(e) => setForm({ ...form, sceneId: e.target.value })}
          >
            <option value="">请选择</option>
            {sceneGroups.map(({ cat, scenes }) => (
              <optgroup key={cat.id} label={cat.name}>
                {scenes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.nameZh}（{s.name}）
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

        <div className="form__row">
          <label className="field">
            <span>难度</span>
            <select
              className="input"
              value={form.level}
              onChange={(e) => setForm({ ...form, level: e.target.value as Level })}
            >
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>来源备注</span>
            <input
              className="input"
              value={form.origin}
              onChange={(e) => setForm({ ...form, origin: e.target.value })}
              placeholder="例如：课上听到 / Netflix"
            />
          </label>
        </div>

        <label className="field">
          <span>标签（用逗号分隔）</span>
          <input
            className="input"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            placeholder="课堂, 解释, 常用"
          />
        </label>

        <label className="field">
          <span>使用备注</span>
          <textarea
            className="textarea"
            rows={2}
            value={form.note}
            onChange={(e) => setForm({ ...form, note: e.target.value })}
            placeholder="什么情况下说这句话？"
          />
        </label>
      </div>

      <div className="form-actions">
        <button type="button" className="btn btn--primary" onClick={submit}>
          {editing ? '保存修改' : '保存句子'}
        </button>
        <Link to={editing ? `/sentences/${editing.id}` : '/sentences'} className="btn btn--soft">
          取消
        </Link>
        <span className="form-actions__note">共 {scenarios.length} 个可选场景</span>
      </div>
    </div>
  );
}
