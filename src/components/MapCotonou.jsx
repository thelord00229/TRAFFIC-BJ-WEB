import React from "react";
import { MapContainer, Polyline, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { CARREFOURS } from "../config.js";
import CarrefourMarker from "./CarrefourMarker.jsx";

const LIGNES_TRAFIC = [
  {
    from: [CARREFOURS.c1.lat, CARREFOURS.c1.lng],
    to: [CARREFOURS.c2.lat, CARREFOURS.c2.lng],
    color: "#3b82f6",
    width: 4,
  },
];

/**
 * Carte de Cotonou avec les deux carrefours supervises par le serveur.
 */
export default function MapCotonou({ dataC1, dataC2, onCarrefourClick }) {
  const allCarrefours = [
    { ...CARREFOURS.c1, data: dataC1 },
    { ...CARREFOURS.c2, data: dataC2 },
  ];

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden shadow-lg border border-slate-200">
      <MapContainer
        center={[6.3654, 2.4183]}
        zoom={14}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ background: "#e2e8f0" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png"
        />

        {LIGNES_TRAFIC.map((ligne, idx) => (
          <Polyline
            key={idx}
            positions={[ligne.from, ligne.to]}
            pathOptions={{
              color: ligne.color,
              weight: ligne.width,
              opacity: 0.7,
              dashArray: "10, 10",
              className: "ligne-trafic",
            }}
          />
        ))}

        {allCarrefours.map((carrefour) => (
          <CarrefourMarker
            key={carrefour.id}
            carrefour={carrefour}
            data={carrefour.data}
            onClick={onCarrefourClick}
          />
        ))}
      </MapContainer>

      <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-slate-200 text-xs space-y-2 z-[1000]">
        <div className="font-bold text-slate-700 mb-1">Legende</div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse"></span>
          <span>Feu vert actif</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500"></span>
          <span>Feu rouge</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-yellow-500 animate-pulse"></span>
          <span>Mode degrade</span>
        </div>
      </div>
    </div>
  );
}
