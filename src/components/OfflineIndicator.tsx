import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex items-center gap-2.5 rounded-lg bg-brand-ink px-4 py-2.5 text-xs font-medium text-white shadow-xl border border-white/15 print:hidden"
    >
      <span className="h-2 w-2 rounded-full bg-brand-copper-light animate-pulse" />
      <WifiOff className="w-3.5 h-3.5 text-brand-copper-light shrink-0" />
      <span>Modo sin conexión · Visualizando catálogo desde caché local</span>
    </div>
  );
};
