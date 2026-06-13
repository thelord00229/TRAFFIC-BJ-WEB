import React from 'react';
import { Marker, Popup, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { renderToString } from 'react-dom/server';

/**
 * Crée une icône personnalisée pour le marqueur de carrefour
 */
function createFeuIcon(etat, estReel) {
  const colors = {
    VERT: '#16a34a',
    ROUGE: '#dc2626',
    JAUNE: '#f59e0b',
    ETEINT: '#64748b',
    CLIGNOTE: '#f59e0b'
  };
  
  const color = colors[etat] || colors.ETEINT;
  const opacity = estReel ? 1 : 0.5;
  
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 40 40">
      <circle cx="20" cy="20" r="18" fill="${color}" fill-opacity="${opacity}" stroke="white" stroke-width="2"/>
      <circle cx="20" cy="20" r="8" fill="white"/>
      ${estReel ? '<circle cx="20" cy="20" r="22" fill="none" stroke="' + color + '" stroke-width="2" opacity="0.5"><animate attributeName="r" from="18" to="28" dur="1.5s" repeatCount="indefinite"/><animate attributeName="opacity" from="0.5" to="0" dur="1.5s" repeatCount="indefinite"/></circle>' : ''}
    </svg>
  `;
  
  return L.divIcon({
    html: svg,
    className: 'custom-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20],
  });
}

/**
 * Marqueur de carrefour sur la carte
 */
export default function CarrefourMarker({ carrefour, data, onClick }) {
  const { id, nom, lat, lng, reel } = carrefour;
  
  // Déduire l'état du feu à partir des données
  const getEtatFeu = () => {
    if (!data) return 'ETEINT';
    if (data.phase === 'CLIGNOTE') return 'CLIGNOTE';
    return data.phase || 'ETEINT';
  };

  const etat = getEtatFeu();
  const totalVehicules = data ? 
    (data.densite?.N || 0) + (data.densite?.S || 0) + (data.densite?.E || 0) + (data.densite?.O || 0) 
    : 0;

  return (
    <>
      <Marker
        position={[lat, lng]}
        icon={createFeuIcon(etat, reel)}
        eventHandlers={{
          click: () => onClick && onClick(carrefour),
        }}
      >
        <Popup className="custom-popup">
          <div className="p-4 min-w-[280px]">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-lg text-slate-800">{nom}</h3>
              <span className={`px-2 py-1 rounded-full text-xs font-bold ${
                reel ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'
              }`}>
                {reel ? 'RÉEL' : 'SIMULÉ'}
              </span>
            </div>
            
            {reel && data ? (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Mode:</span>
                  <span className="font-semibold capitalize">{data.mode || '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Axe actif:</span>
                  <span className="font-semibold">{data.axe_actif || '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Phase:</span>
                  <span className={`font-bold ${
                    data.phase === 'VERT' ? 'text-green-600' :
                    data.phase === 'ROUGE' ? 'text-red-600' :
                    data.phase === 'JAUNE' ? 'text-yellow-600' : 'text-slate-400'
                  }`}>{data.phase || '—'}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Véhicules:</span>
                  <span className="font-bold text-slate-800">{totalVehicules}</span>
                </div>
                <div className="mt-3 pt-3 border-t border-slate-200">
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className={`p-2 rounded ${data.phase === 'VERT' && data.axe_actif?.includes('N') ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      <div className="text-xs">N</div>
                      <div className="font-bold">{data.densite?.N || 0}</div>
                    </div>
                    <div className={`p-2 rounded ${data.phase === 'VERT' && data.axe_actif?.includes('S') ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      <div className="text-xs">S</div>
                      <div className="font-bold">{data.densite?.S || 0}</div>
                    </div>
                    <div className={`p-2 rounded ${data.phase === 'VERT' && data.axe_actif?.includes('E') ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      <div className="text-xs">E</div>
                      <div className="font-bold">{data.densite?.E || 0}</div>
                    </div>
                    <div className={`p-2 rounded ${data.phase === 'VERT' && data.axe_actif?.includes('O') ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-500'}`}>
                      <div className="text-xs">O</div>
                      <div className="font-bold">{data.densite?.O || 0}</div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Données simulées - Hors périmètre prototype</p>
            )}
          </div>
        </Popup>
      </Marker>
      
      {/* Halo pour les carrefours réels actifs */}
      {reel && etat === 'VERT' && (
        <CircleMarker
          center={[lat, lng]}
          radius={30}
          pathOptions={{
            fillColor: '#16a34a',
            fillOpacity: 0.1,
            color: '#16a34a',
            weight: 1,
            opacity: 0.3,
          }}
        />
      )}
    </>
  );
}