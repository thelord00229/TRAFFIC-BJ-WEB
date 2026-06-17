import React from "react";
import { CircleMarker, Marker, Popup } from "react-leaflet";
import L from "leaflet";
import {
  DIRECTIONS,
  formatSeconds,
  getDirectionalLight,
  getMarkerPhase,
  getPhaseTextClass,
  getUrgenceLabel,
} from "../utils/trafficLights.js";

function createFeuIcon(etat) {
  const colors = {
    VERT: "#16a34a",
    ROUGE: "#dc2626",
    JAUNE: "#f59e0b",
    ETEINT: "#64748b",
    CLIGNOTE: "#f59e0b",
  };

  const color = colors[etat] || colors.ETEINT;
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="${color}" fill-opacity="1" stroke="white" stroke-width="2"/>
      <circle cx="20" cy="20" r="8" fill="white"/>
      <circle cx="20" cy="20" r="22" fill="none" stroke="${color}" stroke-width="2" opacity="0.5">
        <animate attributeName="r" from="18" to="28" dur="1.5s" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite"/>
      </circle>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: "custom-marker",
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });
}

export default function CarrefourMarker({ carrefour, data, onClick }) {
  const { nom, lat, lng } = carrefour;
  const etat = data ? getMarkerPhase(data) : "ETEINT";
  const urgenceLabel = getUrgenceLabel(data);
  const totalVehicules = Object.values(data?.voies || {}).reduce(
    (total, voie) => total + (voie.densite || 0),
    0,
  );

  return (
    <>
      <Marker
        position={[lat, lng]}
        icon={createFeuIcon(etat)}
        eventHandlers={{ click: () => onClick?.(carrefour) }}
      >
        <Popup className="custom-popup">
          <div className="p-4 min-w-[280px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-slate-800">{nom}</h3>
              <span className="px-2 py-1 rounded-full text-xs font-bold bg-green-100 text-green-700">
                Serveur
              </span>
            </div>

            {data ? (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Source:</span>
                  <span className="font-semibold">{data.feux ? "Feux detailles" : "Fallback axe"}</span>
                </div>
                {urgenceLabel && (
                  <div className="flex justify-between text-sm">
                    <span className="text-slate-500">Urgence:</span>
                    <span className="font-bold text-red-600">{urgenceLabel}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Densite totale:</span>
                  <span className="font-bold text-slate-800">{totalVehicules}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-2 text-center">
                    {DIRECTIONS.map((direction) => {
                      const feu = getDirectionalLight(data, direction);

                      return (
                        <div key={direction} className="p-2 rounded bg-slate-100 text-slate-600">
                          <div className="text-xs">{direction}</div>
                          <div className={`font-bold ${getPhaseTextClass(feu.phase)}`}>
                            {feu.phase} {formatSeconds(feu.temps_restant)}
                          </div>
                          <div className="text-xs text-slate-500">
                            {data.voies?.[direction]?.densite || 0} veh.
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Donnees serveur indisponibles</p>
            )}
          </div>
        </Popup>
      </Marker>

      {etat === "VERT" && (
        <CircleMarker
          center={[lat, lng]}
          radius={30}
          pathOptions={{
            fillColor: "#16a34a",
            fillOpacity: 0.1,
            color: "#16a34a",
            weight: 1,
            opacity: 0.3,
          }}
        />
      )}
    </>
  );
}
