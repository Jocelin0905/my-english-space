import { useEffect, type ReactNode } from 'react';
import { createPortal } from 'react-dom';

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title?: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  size?: 'auto' | 'tall';
}

/**
 * 通用底部弹窗：移动端从底部升起，桌面端居中显示为浮层。
 * 统一处理遮罩点击关闭、Esc 关闭、打开时锁定背景滚动。
 */
export function Sheet({ open, onClose, title, subtitle, children, footer, size = 'auto' }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="sheet-root" role="dialog" aria-modal="true">
      <div className="sheet__backdrop" onClick={onClose} />
      <div className={`sheet__panel sheet__panel--${size}`}>
        <div className="sheet__handle" aria-hidden="true" />
        {(title || subtitle) && (
          <header className="sheet__header">
            <div>
              {title && <h2 className="sheet__title">{title}</h2>}
              {subtitle && <p className="sheet__subtitle">{subtitle}</p>}
            </div>
            <button type="button" className="btn btn--icon btn--ghost" onClick={onClose} aria-label="关闭">
              ✕
            </button>
          </header>
        )}
        <div className="sheet__body">{children}</div>
        {footer && <footer className="sheet__footer">{footer}</footer>}
      </div>
    </div>,
    document.body,
  );
}
