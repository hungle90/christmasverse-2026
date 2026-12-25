import { useEffect, useState } from 'react';

/**
 * Returns true while the browser tab is visible so 3D loops can pause
 * cleanly when backgrounded to conserve GPU and battery.
 */
export function usePageVisibility(): boolean {
  const [visible, setVisible] = useState(
    typeof document === 'undefined' ? true : !document.hidden,
  );

  useEffect(() => {
    const onChange = () => setVisible(!document.hidden);
    document.addEventListener('visibilitychange', onChange);
    return () => document.removeEventListener('visibilitychange', onChange);
  }, []);

  return visible;
}
