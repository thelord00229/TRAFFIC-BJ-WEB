import React, { useEffect, useRef, useState } from "react";
import { API_BASE_URL, VIDEO_STREAM_URL } from "../config.js";
import { DIRECTIONS } from "../utils/trafficLights.js";

/** Un <img> MJPEG garde sa connexion ouverte même démonté : on la coupe explicitement. */
function Stream({ src, alt, fit = "cover" }) {
  const ref = useRef(null);
  useEffect(() => {
    const img = ref.current;
    img.src = src;                       // posé ici (et non en JSX) pour survivre au double montage de StrictMode
    return () => { img.removeAttribute("src"); };
  }, [src]);
  return <img ref={ref} alt={alt} className={`w-full bg-black ${fit === "contain" ? "object-contain" : "aspect-[16/9] object-cover"}`} />;
}

const NAMES = { N: "Nord", S: "Sud", E: "Est", O: "Ouest" };

/**
 * Flux MJPEG du serveur. Un seul carrefour à la fois : un navigateur n'ouvre que 6 connexions
 * par serveur, et chaque flux en garde une ouverte. 8 flux bloqueraient aussi le rafraîchissement des données.
 */
export default function CamerasPanel() {
  const [c, setC] = useState(0); // 0 = grille des 8 caméras
  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button onClick={() => setC(0)} className={`btn ${c === 0 ? "!border-sky-400/50 !bg-sky-400/15 !text-sky-200" : ""}`}>Les 8 caméras</button>
        {[1, 2].map((n) => (
          <button key={n} onClick={() => setC(n)} className={`btn ${c === n ? "!border-sky-400/50 !bg-sky-400/15 !text-sky-200" : ""}`}>Carrefour {n}</button>
        ))}
      </div>
      {c === 0 ? (
        <figure className="card overflow-hidden">
          <Stream key="grille" src={`${API_BASE_URL}/video/grid`} alt="Les 8 caméras des deux carrefours" fit="contain" />
          <figcaption className="px-3 py-2 text-xs text-slate-400">Carrefour 1 : N, S, E, O (ligne du haut) · Carrefour 2 : N, S, E, O (ligne du bas) — un seul flux pour les 8 voies</figcaption>
        </figure>
      ) : (
      <div key={c} className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {DIRECTIONS.map((d) => (
          <figure key={d} className="card overflow-hidden">
            <Stream src={VIDEO_STREAM_URL(c, d)} alt={`Caméra C${c} ${NAMES[d]}`} />
            <figcaption className="flex items-center justify-between px-3 py-2 text-xs text-slate-400">
              <span className="font-semibold text-slate-200">{NAMES[d]}</span>
              <span className="flex items-center gap-1"><span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" /> REJEU</span>
            </figcaption>
          </figure>
        ))}
      </div>
      )}
      <p className="text-xs text-slate-500">
        Les images sont un rejeu de vidéos enregistrées ; les boîtes dessinées viennent d'une détection de mouvement, pas du modèle YOLO utilisé pour les densités.
      </p>
    </div>
  );
}
