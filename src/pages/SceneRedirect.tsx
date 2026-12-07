import { Navigate, useParams } from 'react-router-dom';
import { useApp } from '../store/AppStore';
import NotFoundPage from './NotFound';

/** /scenes/:sceneId 的兼容入口：解析场景后跳到规范路由，方便从搜索、历史里直接打开。 */
export default function SceneRedirectPage() {
  const { sceneId = '' } = useParams();
  const { sceneOf } = useApp();
  const scene = sceneOf(sceneId);

  if (!scene) return <NotFoundPage />;
  return <Navigate to={`/scenarios/${scene.categoryId}/${scene.id}`} replace />;
}
