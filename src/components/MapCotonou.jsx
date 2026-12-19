import React, { useEffect, useMemo, useState } from "react";
import { CircleMarker, MapContainer, Polyline, TileLayer } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { CARREFOURS, COTONOU_BOUNDS, OVERPASS_API_URL } from "../config.js";
import CarrefourMarker from "./CarrefourMarker.jsx";

// Cadrage serré sur les deux carrefours pilotes (~450 m d'écart) ; la ville entière les superposait.
const MAP_BOUNDS = [
  [Math.min(CARREFOURS.c1.lat, CARREFOURS.c2.lat), Math.min(CARREFOURS.c1.lng, CARREFOURS.c2.lng)],
  [Math.max(CARREFOURS.c1.lat, CARREFOURS.c2.lat), Math.max(CARREFOURS.c1.lng, CARREFOURS.c2.lng)],
];

const PILOT_CARREFOURS = [
  { ...CARREFOURS.c1, statut: "mvp" },
  { ...CARREFOURS.c2, statut: "mvp" },
];

function buildOverpassQuery() {
  const { south, west, north, east } = COTONOU_BOUNDS;

  return `
    [out:json][timeout:25];
    (
      way["highway"~"^(motorway|trunk|primary|secondary|tertiary|unclassified|residential)$"](${south},${west},${north},${east});
      node["highway"="traffic_signals"](${south},${west},${north},${east});
    );
    (._;>;);
    out body;
  `;
}

function isNearPilot(node) {
  return PILOT_CARREFOURS.some((pilot) => {
    const latDelta = node.lat - pilot.lat;
    const lngDelta = node.lng - pilot.lng;
    return Math.sqrt(latDelta * latDelta + lngDelta * lngDelta) < 0.00055;
  });
}

function extractIntersections(elements = []) {
  const nodes = new Map();
  const nodeWayIds = new Map();
  const signalNodeIds = new Set();

  elements.forEach((element) => {
    if (element.type === "node") {
      nodes.set(element.id, {
        id: element.id,
        lat: element.lat,
        lng: element.lon,
        tags: element.tags ?? {},
      });

      if (element.tags?.highway === "traffic_signals") {
        signalNodeIds.add(element.id);
      }
    }
  });

  elements.forEach((element) => {
    if (element.type !== "way" || !Array.isArray(element.nodes)) return;

    element.nodes.forEach((nodeId) => {
      if (!nodeWayIds.has(nodeId)) {
        nodeWayIds.set(nodeId, new Set());
      }
      nodeWayIds.get(nodeId).add(element.id);
    });
  });

  return Array.from(nodes.values())
    .filter((node) => {
      const wayCount = nodeWayIds.get(node.id)?.size ?? 0;
      return (wayCount > 1 || signalNodeIds.has(node.id)) && !isNearPilot(node);
    })
    .sort((a, b) => a.id - b.id);
}

function distanceToPilot(node, pilot) {
  const latDelta = node.lat - pilot.lat;
  const lngDelta = node.lon - pilot.lng;
  return Math.sqrt(latDelta * latDelta + lngDelta * lngDelta);
}

function extractStreetCorridor(elements = []) {
  const nodes = new Map();

  elements.forEach((element) => {
    if (element.type === "node") {
      nodes.set(element.id, element);
    }
  });

  const candidateWays = elements.filter((element) => {
    const name = element.tags?.name ?? "";
    return (
      element.type === "way" &&
      Array.isArray(element.nodes) &&
      /Avenue de la R(é|e)publique/i.test(name)
    );
  });

  for (const way of candidateWays) {
    const wayNodes = way.nodes.map((nodeId) => nodes.get(nodeId)).filter(Boolean);
    const startIndex = wayNodes.reduce(
      (best, node, index) => {
        const distance = distanceToPilot(node, CARREFOURS.c1);
        return distance < best.distance ? { index, distance } : best;
      },
      { index: -1, distance: Number.POSITIVE_INFINITY },
    );
    const endIndex = wayNodes.reduce(
      (best, node, index) => {
        const distance = distanceToPilot(node, CARREFOURS.c2);
        return distance < best.distance ? { index, distance } : best;
      },
      { index: -1, distance: Number.POSITIVE_INFINITY },
    );

    if (startIndex.index === -1 || endIndex.index === -1) continue;
    if (startIndex.distance > 0.0008 || endIndex.distance > 0.0008) continue;

    const from = Math.min(startIndex.index, endIndex.index);
    const to = Math.max(startIndex.index, endIndex.index);
    const segment = wayNodes.slice(from, to + 1).map((node) => [node.lat, node.lon]);

    return startIndex.index <= endIndex.index ? segment : segment.reverse();
  }

  return [];
}

async function fetchCotonouMapData(signal) {
  const response = await fetch(OVERPASS_API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8" },
    body: new URLSearchParams({ data: buildOverpassQuery() }),
    signal,
  });

  if (!response.ok) {
    throw new Error(`Overpass ${response.status}`);
  }

  const payload = await response.json();
  return {
    intersections: extractIntersections(payload.elements),
    corridor: extractStreetCorridor(payload.elements),
  };
}

/**
 * Carte de Cotonou avec les deux carrefours supervises par le serveur.
 */
export default function MapCotonou({ dataC1, dataC2, onCarrefourClick }) {
  const [cartoNodes, setCartoNodes] = useState([]);
  const [corridor, setCorridor] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    fetchCotonouMapData(controller.signal)
      .then(({ intersections, corridor: streetCorridor }) => {
        setCartoNodes(intersections);
        setCorridor(streetCorridor);
      })
      .catch(() => {
        setCartoNodes([]);
        setCorridor([]);
      });

    return () => controller.abort();
  }, []);

  const pilotDataById = useMemo(
    () => ({
      [CARREFOURS.c1.id]: dataC1,
      [CARREFOURS.c2.id]: dataC2,
    }),
    [dataC1, dataC2],
  );

  const pilotCarrefours = PILOT_CARREFOURS.map((carrefour) => ({
    ...carrefour,
    data: pilotDataById[carrefour.id] ?? null,
  }));

  return (
    <div className="map-dark relative h-[420px] w-full overflow-hidden rounded-2xl border border-white/[0.07] xl:h-full xl:min-h-[420px]">
      <MapContainer
        bounds={MAP_BOUNDS}
        boundsOptions={{ padding: [90, 90], maxZoom: 17 }}
        scrollWheelZoom={true}
        className="w-full h-full"
        style={{ background: "#0b1220" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
        />

        {corridor.length > 0 && (
          <>
            <Polyline
              positions={corridor}
              pathOptions={{
                color: "#1d4ed8",
                weight: 18,
                opacity: 0.18,
                lineCap: "round",
                lineJoin: "round",
                className: "ligne-trafic-glow",
              }}
            />
            <Polyline
              positions={corridor}
              pathOptions={{
                color: "#1d4ed8",
                weight: 8,
                opacity: 0.55,
                lineCap: "round",
                lineJoin: "round",
                className: "ligne-trafic-core",
              }}
            />
            <Polyline
              positions={corridor}
              pathOptions={{
                color: "#ffffff",
                weight: 3,
                opacity: 0.9,
                dashArray: "2, 16",
                lineCap: "round",
                lineJoin: "round",
                className: "ligne-trafic-flow",
              }}
            />
          </>
        )}

        {cartoNodes.map((node) => (
          <CircleMarker
            key={node.id}
            center={[node.lat, node.lng]}
            radius={2.8}
            pathOptions={{
              color: "#cbd5e1",
              fillColor: "#f8fafc",
              fillOpacity: 0.8,
              opacity: 0.85,
              weight: 1,
            }}
          />
        ))}

        {pilotCarrefours.map((carrefour) => (
          <CarrefourMarker
            key={carrefour.id}
            carrefour={carrefour}
            data={carrefour.data}
            onClick={onCarrefourClick}
          />
        ))}
      </MapContainer>

      <div className="absolute bottom-3 left-3 right-3 max-w-[220px] bg-[#080d19]/90 text-slate-300 backdrop-blur-sm rounded-lg p-3 shadow-lg border border-white/10 text-xs space-y-2 z-[1000] sm:bottom-4 sm:left-4 sm:right-auto">
        <div className="font-bold text-slate-200 mb-1">Legende</div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-cyan-400 shadow-[0_0_12px_#38bdf8]"></span>
          <span>Corridor supervise</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-blue-600"></span>
          <span>Noeud pilote MVP</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-slate-400"></span>
          <span>Noeud cartographique</span>
        </div>
      </div>
    </div>
  );
}
