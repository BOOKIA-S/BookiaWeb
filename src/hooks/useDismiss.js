import { useEffect } from 'react';

// Calls onClose on a click outside `ref` or on Escape while `open` is true. Escape also
// sends the focus back to `returnRef` (the button that opened the panel), if given.
export function useDismiss(open, ref, onClose, returnRef) {
  useEffect(() => {
    if (!open) return undefined;
    function handlePointer(event) {
      if (!ref.current?.contains(event.target)) onClose();
    }
    function handleKey(event) {
      if (event.key !== 'Escape') return;
      onClose();
      returnRef?.current?.focus();
    }
    document.addEventListener('mousedown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [open, ref, onClose, returnRef]);
}
