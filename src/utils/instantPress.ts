import React from 'react';

/**
 * Returns pointer + keyboard-safe props so buttons react immediately on the
 * very first touch/mouse press (0ms delay) without double-firing onClick.
 */
export function instantPressProps(handler: () => void, disabled = false) {
  return {
    onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => {
      if (disabled) return;
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      e.preventDefault();
      handler();
    },
    onClick: (e: React.MouseEvent<HTMLButtonElement>) => {
      if (disabled) return;
      // detail === 0 indicates keyboard Enter/Space or assistive tech activation
      if (e.detail === 0) {
        handler();
      }
    },
  };
}
