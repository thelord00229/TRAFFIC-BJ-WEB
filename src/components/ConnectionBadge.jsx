import React from "react";

export default function ConnectionBadge({ isOnline, isLoading }) {
  const tone = isOnline ? "text-emerald-300 border-emerald-400/25 bg-emerald-400/10" : "text-red-300 border-red-400/25 bg-red-400/10";
  return (
    <div className={`flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${tone}`}>
      <span className="relative flex h-2 w-2">
        <span className={`absolute inline-flex h-full w-full rounded-full ${isOnline ? "bg-emerald-400" : "bg-red-400"} ${isLoading || !isOnline ? "animate-ping" : "opacity-60"}`} />
        <span className={`relative inline-flex h-2 w-2 rounded-full ${isOnline ? "bg-emerald-400" : "bg-red-400"}`} />
      </span>
      {isOnline ? "En ligne" : "Hors ligne"}
    </div>
  );
}
