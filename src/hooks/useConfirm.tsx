import { useCallback, useState, type ReactElement } from 'react';
import { ConfirmDialog, type ConfirmOptions } from '../components/ui/ConfirmDialog';

/**
 * 二次确认的小工具，让页面里写：
 *   confirm({ title: '删除这个句子？', danger: true }, () => deleteSentence(id));
 * 而不是每个页面都手写一堆 open / onCancel 状态。
 */
export function useConfirm(): {
  confirm: (options: ConfirmOptions, action: () => void) => void;
  confirmElement: ReactElement;
} {
  const [state, setState] = useState<{ options: ConfirmOptions; action: () => void } | null>(null);

  const confirm = useCallback((options: ConfirmOptions, action: () => void) => {
    setState({ options, action });
  }, []);

  const close = useCallback(() => setState(null), []);

  const confirmElement = (
    <ConfirmDialog
      open={!!state}
      title={state?.options.title ?? ''}
      description={state?.options.description}
      confirmText={state?.options.confirmText}
      cancelText={state?.options.cancelText}
      danger={state?.options.danger}
      onCancel={close}
      onConfirm={() => {
        state?.action();
        close();
      }}
    />
  );

  return { confirm, confirmElement };
}
