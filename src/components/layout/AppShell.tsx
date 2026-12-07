import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useApp } from '../../store/AppStore';
import { Sheet } from '../ui/Sheet';

interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

const MAIN_NAV: NavItem[] = [
  { to: '/', label: '首页', icon: '🏡', end: true },
  { to: '/scenarios', label: '场景学习', icon: '🗂' },
  { to: '/vocabulary', label: '个人词汇库', icon: '📖' },
  { to: '/sentences', label: '我的句子', icon: '✍️' },
  { to: '/favorites', label: '收藏夹', icon: '★' },
  { to: '/review', label: '复习中心', icon: '🔁' },
  { to: '/progress', label: '学习进度', icon: '📈' },
  { to: '/settings', label: '设置', icon: '⚙️' },
];

const MOBILE_NAV: NavItem[] = [
  { to: '/', label: '首页', icon: '🏡', end: true },
  { to: '/scenarios', label: '场景', icon: '🗂' },
  { to: '/vocabulary', label: '词汇', icon: '📖' },
  { to: '/review', label: '复习', icon: '🔁' },
];

const MORE_LINKS: NavItem[] = [
  { to: '/sentences', label: '我的句子', icon: '✍️' },
  { to: '/favorites', label: '收藏夹', icon: '★' },
  { to: '/progress', label: '学习进度', icon: '📈' },
  { to: '/settings', label: '设置', icon: '⚙️' },
];

export function AppShell() {
  const { words, data } = useApp();
  const [moreOpen, setMoreOpen] = useState(false);
  const location = useLocation();

  // 路由切换后回到顶部，避免从长列表点进详情时停在页面中间
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  const dueCount = words.filter(
    (w) =>
      w.state !== 'mastered' &&
      (w.nextReviewAt == null || w.nextReviewAt <= Date.now()),
  ).length;

  return (
    <div className="app">
      <aside className="sidebar">
        <Link to="/" className="brand">
          <span className="brand__mark">M</span>
          <span className="brand__text">
            <strong>My English Space</strong>
            <small>我的英语空间</small>
          </span>
        </Link>

        <nav className="nav">
          {MAIN_NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav__item ${isActive ? 'is-active' : ''}`}
            >
              <span className="nav__icon" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
              {item.to === '/review' && dueCount > 0 && (
                <span className="nav__badge">{dueCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar__foot">
          <Link to="/sentences/add" className="btn btn--primary btn--block">
            ＋ 添加一句英语
          </Link>
          <p className="sidebar__hint">
            {Object.keys(data.words).length} 个单词 · {data.userSentences.length} 条我的句子
            <br />
            所有数据只存在这台设备的浏览器里
          </p>
        </div>
      </aside>

      <main className="main">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {MOBILE_NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `bottom-nav__item ${isActive ? 'is-active' : ''}`}
          >
            <span aria-hidden="true">{item.icon}</span>
            <small>{item.label}</small>
            {item.to === '/review' && dueCount > 0 && <i className="bottom-nav__dot" />}
          </NavLink>
        ))}
        <button
          type="button"
          className={`bottom-nav__item ${moreOpen ? 'is-active' : ''}`}
          onClick={() => setMoreOpen(true)}
        >
          <span aria-hidden="true">⋯</span>
          <small>更多</small>
        </button>
      </nav>

      <Link to="/sentences/add" className="fab" aria-label="添加句子">
        ＋
      </Link>

      <Sheet open={moreOpen} onClose={() => setMoreOpen(false)} title="更多">
        <div className="more-list">
          {MORE_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className="more-list__item"
              onClick={() => setMoreOpen(false)}
            >
              <span aria-hidden="true">{item.icon}</span>
              {item.label}
              <span className="more-list__arrow">›</span>
            </Link>
          ))}
          <Link
            to="/sentences/add"
            className="btn btn--primary btn--block"
            onClick={() => setMoreOpen(false)}
          >
            ＋ 添加一句英语
          </Link>
        </div>
      </Sheet>
    </div>
  );
}
