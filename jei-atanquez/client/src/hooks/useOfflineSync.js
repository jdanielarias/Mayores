import { useState, useEffect, useCallback } from 'react';
import { getPendingOperations, removePendingOperation, getPendingCount } from '../lib/offlineDB';
import api from '../api/axios';

export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const goOnline = () => setIsOnline(true);
    const goOffline = () => setIsOnline(false);
    window.addEventListener('online', goOnline);
    window.addEventListener('offline', goOffline);
    return () => {
      window.removeEventListener('online', goOnline);
      window.removeEventListener('offline', goOffline);
    };
  }, []);

  return isOnline;
}

export function useOfflineSync() {
  const isOnline = useOnlineStatus();
  const [pendingCount, setPendingCount] = useState(0);
  const [syncing, setSyncing] = useState(false);

  const refreshCount = useCallback(async () => {
    const count = await getPendingCount();
    setPendingCount(count);
  }, []);

  // Sincroniza todas las operaciones encoladas contra el servidor
  const sync = useCallback(async () => {
    if (!isOnline || syncing) return;
    const pending = await getPendingOperations();
    if (pending.length === 0) return;

    setSyncing(true);
    let syncedCount = 0;

    for (const op of pending) {
      try {
        await api({ method: op.method, url: op.url, data: op.body });
        await removePendingOperation(op.id);
        syncedCount++;
      } catch {
        // Si falla un item, continúa con los demás en lugar de abortar
      }
    }

    await refreshCount();
    setSyncing(false);
    if (syncedCount > 0) window.location.reload();
    return syncedCount;
  }, [isOnline, syncing, refreshCount]);

  // Sincroniza automáticamente al recuperar conexión
  useEffect(() => {
    if (isOnline) sync();
  }, [isOnline, sync]);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  return { isOnline, syncing, pendingCount, sync, refreshCount };
}
