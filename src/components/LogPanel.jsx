import React from "react";
import { AlertTriangle, Info, ScrollText, Siren } from "lucide-react";

const STYLE = {
  alerte: { icon: AlertTriangle, tone: "text-amber-300", border: "border-amber-400/20" },
  urgence: { icon: Siren, tone: "text-red-300", border: "border-red-400/25" },
  system: { icon: ScrollText, tone: "text-emerald-300", border: "border-emerald-400/15" },
  info: { icon: Info, tone: "text-sky-300", border: "border-white/[0.06]" },
};

export default function LogPanel({ logs = [] }) {
  return (
    <div className="card flex h-full min-h-[260px] flex-col p-4">
      <h3 className="card-title mb-3 flex items-center gap-2"><ScrollText size={14} /> Journal en direct</h3>
      <div className="flex-1 space-y-2 overflow-y-auto pr-1">
        {logs.length === 0 && <p className="py-8 text-center text-sm text-slate-500">Aucun événement</p>}
        {logs.map((log, i) => {
          const { icon: Icon, tone, border } = STYLE[log.type] || STYLE.info;
          return (
            <div key={i} className={`rounded-xl border ${border} bg-black/20 p-2.5 text-xs`}>
              <div className="mb-1 flex items-center gap-2">
                <Icon size={13} className={tone} />
                <span className="font-mono text-slate-500">{log.timestamp}</span>
                <span className="font-semibold text-slate-300">{log.carrefour ? `C${log.carrefour}` : "SYS"}</span>
              </div>
              <p className="leading-relaxed text-slate-300">{log.message}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
