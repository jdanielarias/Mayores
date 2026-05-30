import { useOfflineSync } from '../hooks/useOfflineSync';

export default function OfflineIndicator() {
  const { isOnline, syncing, pendingCount, sync } = useOfflineSync();

  if (isOnline && pendingCount === 0) return null;

  return (
    <div className={`fixed bottom-4 right-4 z-50 flex items-center gap-2 px-4 py-2 rounded-full shadow-lg text-sm font-medium
      ${isOnline ? 'bg-kankuamo-oro text-white' : 'bg-gray-800 text-kankuamo-arena'}`}
    >
      <span className={`w-2 h-2 rounded-full ${isOnline ? 'bg-white' : 'bg-red-400 animate-pulse'}`} />

      {!isOnline && 'Sin conexión'}

      {isOnline && pendingCount > 0 && !syncing && (
        <button onClick={sync} className="underline underline-offset-2">
          {pendingCount} caso{pendingCount > 1 ? 's' : ''} pendiente{pendingCount > 1 ? 's' : ''} — sincronizar
        </button>
      )}

      {syncing && 'Sincronizando...'}
    </div>
  );
}
