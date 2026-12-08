import { t } from "./i18n";
import { useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import type { FeatureCollection } from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";
import { Layers, LocateFixed, Minus, Plus } from "lucide-react";
import type { Facility } from "./api";
import { Button } from "./ui";
const colors: Record<string, string> = {
  Metals: "#29746d",
  Paper: "#b17f37",
  Glass: "#527c9c",
  Plastics: "#8b6a8a",
};
maplibregl.setWorkerUrl(workerUrl);
export function IndustrialMap({
  facilities,
  selected,
  onSelect,
}: {
  facilities: Facility[];
  selected?: string;
  onSelect: (id: string) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<maplibregl.Map | null>(null);
  const [failed, setFailed] = useState(false);
  const [flows, setFlows] = useState(true);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (!container.current) return;
    try {
      const instance = new maplibregl.Map({
        container: container.current,
        center: [6.94, 51.39],
        zoom: 9.5,
        attributionControl: false,
        style: {
          version: 8,
          sources: {
            osm: {
              type: "raster",
              tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
              tileSize: 256,
              attribution: "© OpenStreetMap contributors",
            },
          },
          layers: [
            {
              id: "base",
              type: "background",
              paint: { "background-color": "#e9ede8" },
            },
            {
              id: "osm",
              type: "raster",
              source: "osm",
              paint: { "raster-saturation": -0.9, "raster-opacity": 0.55 },
            },
          ],
        },
      });
      map.current = instance;
      instance.addControl(
        new maplibregl.AttributionControl({ compact: false }),
        "bottom-right",
      );
      instance.on("error", () => setFailed(true));
      instance.on("load", () => setLoaded(true));
      const fitPilot = () => {
        instance.resize();
        instance.fitBounds(
          [
            [6.7, 51.24],
            [7.17, 51.53],
          ],
          {
            padding: { top: 115, bottom: 135, left: 35, right: 55 },
            maxZoom: 9.5,
            duration: 0,
          },
        );
      };
      const resize = new ResizeObserver(fitPilot);
      resize.observe(container.current);
      return () => {
        resize.disconnect();
        instance.remove();
        map.current = null;
      };
    } catch {
      // An external WebGL constructor can fail synchronously; expose its fallback state.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setFailed(true);
    }
  }, []);
  useEffect(() => {
    const instance = map.current;
    if (!instance || !loaded) return;
    const markers = facilities.map((f) => {
      const el = document.createElement("button");
      el.className = `facility-marker ${selected === f.id ? "selected" : ""}`;
      el.style.setProperty("--marker-color", colors[f.sector] || "#29746d");
      el.setAttribute("aria-label", `Select ${f.name}`);
      el.onclick = () => onSelect(f.id);
      return new maplibregl.Marker({ element: el })
        .setLngLat([f.longitude, f.latitude])
        .addTo(instance);
    });
    const data: FeatureCollection = {
      type: "FeatureCollection",
      features:
        facilities.length > 1 &&
        facilities.every((f) => f.evidence.reliability === "fixture")
          ? facilities.slice(1).map((f) => ({
              type: "Feature",
              properties: {},
              geometry: {
                type: "LineString",
                coordinates: [
                  [facilities[0].longitude, facilities[0].latitude],
                  [f.longitude, f.latitude],
                ],
              },
            }))
          : [],
    };
    const source = instance.getSource("fixture-flows") as
      maplibregl.GeoJSONSource | undefined;
    if (source) source.setData(data);
    else {
      instance.addSource("fixture-flows", { type: "geojson", data });
      instance.addLayer({
        id: "fixture-flows",
        type: "line",
        source: "fixture-flows",
        paint: {
          "line-color": "#237b70",
          "line-width": 2,
          "line-dasharray": [3, 3],
          "line-opacity": 0.55,
        },
      });
    }
    instance.setLayoutProperty(
      "fixture-flows",
      "visibility",
      flows ? "visible" : "none",
    );
    return () => markers.forEach((m) => m.remove());
  }, [facilities, selected, onSelect, loaded, flows]);
  return (
    <div className="map-workspace">
      <div
        className="map-container"
        ref={container}
        aria-label={t("Industrial map of the Rhine-Ruhr pilot candidate")}
      />
      <div className="map-location">
        <span className="live-dot" />
        <div>
          <strong>{t("Rhine\u2013Ruhr, Germany")}</strong>
          <small>{t("Pilot candidate \u00B7 feasibility review")}</small>
        </div>
      </div>
      <div className="map-tools">
        <Button aria-label={t("Zoom in")} onClick={() => map.current?.zoomIn()}>
          <Plus size={18} />
        </Button>
        <Button
          aria-label={t("Zoom out")}
          onClick={() => map.current?.zoomOut()}
        >
          <Minus size={18} />
        </Button>
        <Button
          aria-label={t("Reset map")}
          onClick={() =>
            map.current?.flyTo({
              center: [6.94, 51.39],
              zoom: 9.5,
              duration: 0,
            })
          }
        >
          <LocateFixed size={18} />
        </Button>
      </div>
      <Button
        className="map-layer"
        onClick={() => setFlows((v) => !v)}
        aria-pressed={flows}
      >
        <Layers size={16} />
        {flows ? t("Hide") : t("Show")} {" "}
        {t("illustrative flows")}
      </Button>
      {failed && (
        <div className="map-warning" role="status">
          {t("Basemap unavailable. Facility list remains available.")}
        </div>
      )}
      <div className="map-legend">
        <strong>{t("INDUSTRIAL SECTORS")}</strong>
        <div>
          {Object.entries(colors).map(([sector, color]) => (
            <span key={t(sector)}>
              <i style={{ background: color }} />
              {t(sector)}
            </span>
          ))}
        </div>
        <small>
          {t("Dashed lines: fixture connections, not routes or matches")}
        </small>
      </div>
    </div>
  );
}
