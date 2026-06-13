import React from 'react';
import { Wifi, WifiOff } from 'lucide-react';

/**
 * Indicateur de connexion au serveur
 */
export default function ConnectionBadge({ isOnline, isLoading }) {
  return (
    <div className={`
      flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-semibold
      ${isOnline 
        ? 'bg-green-100 text-green-700 border border-green-200' 
        : 'bg-red-100 text-red-700 border border-red-200'
      }
    `}>
      {isOnline ? (
        <>
          <Wifi size={14} className={isLoading ? 'animate-pulse' : ''} />
          <span>Connecté</span>
        </>
      ) : (
        <>
          <WifiOff size={14} className="animate-pulse" />
          <span>Hors ligne</span>
        </>
      )}
    </div>
  );
}