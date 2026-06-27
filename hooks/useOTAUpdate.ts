import { useEffect, useRef } from 'react';
import * as Updates from 'expo-updates';

export function useOTAUpdate() {
  const checked = useRef(false);

  useEffect(() => {
    if (checked.current) return;
    checked.current = true;

    if (!Updates.isEnabled) return;

    (async () => {
      try {
        const result = await Updates.checkForUpdateAsync();
        if (result.isAvailable) {
          await Updates.fetchUpdateAsync();
          await Updates.reloadAsync();
        }
      } catch {
        // OTA errors must never crash or disrupt the user experience
      }
    })();
  }, []);
}
