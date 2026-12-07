import { Link } from 'react-router-dom';
import { EmptyState } from '../components/ui/EmptyState';

export default function NotFoundPage() {
  return (
    <div className="page">
      <EmptyState
        icon="🧭"
        title="这个页面不存在"
        description="可能链接过期了，或者内容已经被删除。"
        action={
          <Link to="/" className="btn btn--primary">
            回到首页
          </Link>
        }
      />
    </div>
  );
}
