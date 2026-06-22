import React, { useEffect, useRef } from 'react';
import { Info, AlertTriangle, Siren, Settings } from 'lucide-react';

/**
 * Panneau de logs temps réel
 */
export default function LogPanel({ logs }) {
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  const getIcon = (type) => {
    switch (type) {
      case 'alerte': return <AlertTriangle size={14} className="text-orange-500" />;
      case 'urgence': return <Siren size={14} className="text-red-500" />;
      case 'system': return <Settings size={14} className="text-green-500" />;
      default: return <Info size={14} className="text-blue-500" />;
    }
  };

  const getBgColor = (type) => {
    switch (type) {
      case 'alerte': return 'bg-orange-50 border-orange-200';
      case 'urgence': return 'bg-red-50 border-red-200';
      case 'system': return 'bg-green-50 border-green-200';
      default: return 'bg-slate-50 border-slate-200';
    }
  };

  return (
    <div className="traffic-card h-64 2xl:h-80 flex flex-col">
      <h3 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center gap-2">
        <Settings size={16} />
        Logs temps réel
      </h3>
      
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto space-y-2 pr-1"
      >
        {logs && logs.length > 0 ? (
          logs.map((log, idx) => (
            <div 
              key={idx} 
              className={`p-2 rounded-lg border text-xs ${getBgColor(log.type)}`}
            >
              <div className="flex items-center gap-2 mb-1">
                {getIcon(log.type)}
                <span className="font-mono text-slate-400">{log.timestamp}</span>
                <span className="font-bold text-slate-600">C{log.carrefour}</span>
              </div>
              <p className="text-slate-700">{log.message}</p>
            </div>
          ))
        ) : (
          <div className="text-center text-slate-400 py-8 text-sm">
            Aucun log disponible
          </div>
        )}
      </div>
    </div>
  );
}
