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

function createFeuIcon(etat, isMvp) {
  const colors = {
    VERT: "#1d4ed8",
    ROUGE: "#1e3a8a",
    JAUNE: "#2563eb",
    ETEINT: "#64748b",
    CLIGNOTE: "#2563eb",
  };

  const color = colors[etat] || colors.ETEINT;
  const size = isMvp ? 46 : 34;
  const center = size / 2;
  const mainRadius = isMvp ? 16 : 11;
  const innerRadius = isMvp ? 6 : 4;
  const ringRadius = isMvp ? 21 : 15;
  const pulseTo = isMvp ? 30 : 22;
  const stroke = isMvp ? "#ffffff" : "#e2e8f0";
  const badgeColor = isMvp ? color : "#64748b";
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      <circle cx="${center}" cy="${center}" r="${ringRadius}" fill="${badgeColor}" fill-opacity="${isMvp ? "0.16" : "0.12"}"/>
      <circle cx="${center}" cy="${center}" r="${mainRadius}" fill="${badgeColor}" stroke="${stroke}" stroke-width="3"/>
      <circle cx="${center}" cy="${center}" r="${innerRadius}" fill="white" fill-opacity="${isMvp ? "1" : "0.82"}"/>
      <circle cx="${center}" cy="${center}" r="${ringRadius}" fill="none" stroke="${badgeColor}" stroke-width="2" opacity="${isMvp ? "0.55" : "0.28"}">
        <animate attributeName="r" from="${ringRadius}" to="${pulseTo}" dur="${isMvp ? "1.5s" : "2.4s"}" repeatCount="indefinite"/>
        <animate attributeName="opacity" from="${isMvp ? "0.55" : "0.28"}" to="0" dur="${isMvp ? "1.5s" : "2.4s"}" repeatCount="indefinite"/>
      </circle>
    </svg>
  `;

  return L.divIcon({
    html: svg,
    className: "custom-marker",
    iconSize: [size, size],
    iconAnchor: [center, center],
    popupAnchor: [0, -center],
  });
}

export default function CarrefourMarker({ carrefour, data, onClick }) {
  const { nom, lat, lng, statut } = carrefour;
  const isMvp = statut === "mvp";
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
        icon={createFeuIcon(etat, isMvp)}
        eventHandlers={onClick ? { click: () => onClick(carrefour) } : undefined}
      >
        <Popup className="custom-popup">
          <div className="p-4 min-w-[280px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-slate-800">{nom}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                isMvp ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"
              }`}>
                {isMvp ? "MVP pilote" : "Cartographie"}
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
            ) : null}
          </div>
        </Popup>
      </Marker>

      {isMvp && (
        <CircleMarker
          center={[lat, lng]}
          radius={22}
          pathOptions={{
            fillColor: "#1d4ed8",
            fillOpacity: 0.08,
            color: "#1d4ed8",
            weight: 2,
            opacity: 0.3,
          }}
        />
      )}
    </>
  );
}
