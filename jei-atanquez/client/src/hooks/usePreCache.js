import { useEffect } from 'react';
import { useOnlineStatus } from './useOfflineSync';
import api from '../api/axios';
import { cachePersonas, cacheMayores } from '../lib/offlineDB';

export function usePreCache() {
  const isOnline = useOnlineStatus();

  useEffect(() => {
    if (!isOnline) return;

    api.get('/personas')
      .then(({ data }) => cachePersonas(data))
      .catch(() => {});

    api.get('/usuarios/mayores')
      .then(({ data }) => cacheMayores(data))
      .catch(() => {});
  }, [isOnline]);
}
