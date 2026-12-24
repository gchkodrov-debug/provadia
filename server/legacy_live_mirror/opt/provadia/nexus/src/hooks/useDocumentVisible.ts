'use client';

/**
 * NEXUS — Document visibility
 *
 * Whether the page is on screen. The render loop, data polling and the hand
 * tracker all stop while it is not: a hidden tab has no frame to draw, and
 * work done for it is work the machine cannot spend on the tab that is.
 */

import { useEffect, useState } from 'react';

export function useDocumentVisible(): boolean {
  const [visible, setVisible] = useState(
    () => typeof document === 'undefined' || document.visibilityState !== 'hidden',
  );

  useEffect(() => {
    const update = () => setVisible(document.visibilityState !== 'hidden');
    update();
    document.addEventListener('visibilitychange', update);
    return () => document.removeEventListener('visibilitychange', update);
  }, []);

  return visible;
}
