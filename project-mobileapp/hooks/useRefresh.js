import { useState, useCallback } from 'react';

export function useRefresh(onRefresh) {
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      if (onRefresh) {
        await onRefresh();
      }
    } finally {
      // Ensure refreshing stops after a maximum time
      setTimeout(() => setRefreshing(false), 2000);
    }
  }, [onRefresh]);

  return { refreshing, handleRefresh, setRefreshing };
}
