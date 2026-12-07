import { Link, useParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import { CATEGORY_MAP } from '../data/scenarios';
import { PageHeader } from '../components/layout/PageHeader';
import NotFoundPage from './NotFound';

export default function CategoryPage() {
  const { categoryId = '' } = useParams();
  const { scenesByCategory, sentenceCountByScene } = useApp();
  const category = CATEGORY_MAP[categoryId];

  if (!category) return <NotFoundPage />;

  const scenes = scenesByCategory[category.id] ?? [];

  return (
    <div className="page">
      <PageHeader
        eyebrow={category.nameEn}
        title={
          <>
            <span aria-hidden="true">{category.icon}</span> {category.name}
          </>
        }
        subtitle={category.description}
        backTo="/scenarios"
        backLabel="全部场景"
      />

      <div className="scene-grid">
        {scenes.map((scene) => {
          const count = sentenceCountByScene[scene.id] ?? 0;
          return (
            <div key={scene.id} className="scene-card">
              <Link to={`/scenarios/${scene.categoryId}/${scene.id}`} className="scene-card__link">
                <span className="scene-card__icon" aria-hidden="true">
                  {scene.icon}
                </span>
                <div className="scene-card__body">
                  <h3>{scene.name}</h3>
                  <p className="scene-card__zh">{scene.nameZh}</p>
                  <p className="scene-card__desc">{scene.description}</p>
                </div>
                <div className="scene-card__foot">
                  <span className="tag">{count} 条句子</span>
                  {!scene.builtin && <span className="tag tag--mine">自定义</span>}
                </div>
              </Link>
              <Link
                to={`/sentences/add?scene=${scene.id}`}
                className="scene-card__add"
                aria-label={`往 ${scene.nameZh} 添加句子`}
              >
                ＋
              </Link>
            </div>
          );
        })}
      </div>

      {scenes.length === 0 && (
        <p className="soft-panel">
          这个分类下还没有场景。去<Link to="/scenarios">场景列表</Link>新建一个自己的分类吧。
        </p>
      )}
    </div>
  );
}
