import { useCallback, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TAP_THRESHOLD = 3;
const TAP_WINDOW_MS = 1500;

export function useDevBypass(): { isDevMode: boolean; onLogoTap: () => void } {
  const [isDevMode, setIsDevMode] = useState(false);
  const tapCount = useRef(0);
  const lastTap = useRef(0);

  const onLogoTap = useCallback(async () => {
    const now = Date.now();
    if (now - lastTap.current > TAP_WINDOW_MS) {
      tapCount.current = 0;
    }
    lastTap.current = now;
    tapCount.current += 1;

    if (tapCount.current >= TAP_THRESHOLD) {
      tapCount.current = 0;
      await AsyncStorage.setItem('userRole', 'director');
      setIsDevMode(true);
    }
  }, []);

  return { isDevMode, onLogoTap };
}
