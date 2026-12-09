import { t, type Locale } from "./i18n";
import { useCallback, useEffect, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?worker&url";
import type { FeatureCollection } from "geojson";
import "maplibre-gl/dist/maplibre-gl.css";
import { Layers, LocateFixed, Minus, Plus } from "lucide-react";
import type { Facility, Opportunity } from "./api";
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
  connection,
  language,
}: {
  facilities: Facility[];
  selected?: string;
  onSelect: (id: string) => void;
  connection?: Opportunity;
  language: Locale;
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
      // Plot facilities when the style is ready; slow raster tiles must not hide real records.
      instance.on("style.load", () => setLoaded(true));
      const resize = new ResizeObserver(() => instance.resize());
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
  const fitFacilities = useCallback(() => {
    const instance = map.current;
    if (!instance || !facilities.length) return;
    const bounds = new maplibregl.LngLatBounds();
    facilities.forEach((facility) =>
      bounds.extend([facility.longitude, facility.latitude]),
    );
    instance.fitBounds(bounds, {
      padding: { top: 90, bottom: 110, left: 30, right: 50 },
      maxZoom: facilities.length === 1 ? 11 : 9.5,
      duration: 0,
    });
  }, [facilities]);
  useEffect(() => {
    if (loaded) fitFacilities();
  }, [loaded, fitFacilities]);

  useEffect(() => {
    const instance = map.current;
    if (!instance || !loaded) return;
    const markers = facilities.map((f) => {
      const el = document.createElement("button");
      el.className = `facility-marker ${selected === f.id ? "selected" : ""}`;
      el.style.setProperty("--marker-color", colors[f.sector] || "#29746d");
      el.setAttribute(
        "aria-label",
        language === "tr" ? `${f.name} tesisini seç` : `Select ${f.name}`,
      );
      el.setAttribute("aria-pressed", String(f.id === selected));
      el.onclick = () => onSelect(f.id);
      return new maplibregl.Marker({ element: el })
        .setLngLat([f.longitude, f.latitude])
        .addTo(instance);
    });
    const origin = facilities.find((f) => f.id === connection?.producer_id);
    const destination = facilities.find(
      (f) => f.id === connection?.consumer_id,
    );
    const data: FeatureCollection = {
      type: "FeatureCollection",
      features:
        origin && destination
          ? [
              {
                type: "Feature",
                properties: {},
                geometry: {
                  type: "LineString",
                  coordinates: [
                    [origin.longitude, origin.latitude],
                    [destination.longitude, destination.latitude],
                  ],
                },
              },
            ]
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
  }, [facilities, selected, onSelect, loaded, flows, connection, language]);
  return (
    <div className="map-workspace">
      <div
        className="map-container"
        ref={container}
        aria-label={t("Industrial facility map")}
      />
      <div className="map-location">
        <span className="live-dot" />
        <div>
          <strong>{t("Rhine\u2013Ruhr, Germany")}</strong>
          <small>
            {t(
              connection &&
                !connection.evidence.some(
                  (item) => item.reliability === "fixture",
                )
                ? "Geographic candidate link · not a road route"
                : "Pilot candidate \u00B7 feasibility review",
            )}
          </small>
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
          aria-label={t("Fit visible facilities")}
          disabled={!loaded || !facilities.length}
          onClick={fitFacilities}
        >
          <LocateFixed size={18} />
        </Button>
      </div>
      {connection && (
        <Button
          className="map-layer"
          onClick={() => setFlows((v) => !v)}
          aria-pressed={flows}
        >
          <Layers size={16} />
          {t(
            connection?.evidence.some((item) => item.reliability === "fixture")
              ? flows
                ? "Hide fixture connection"
                : "Show fixture connection"
              : flows
                ? "Hide candidate connection"
                : "Show candidate connection",
          )}
        </Button>
      )}
      {failed && (
        <div className="map-warning" role="status">
          {t("Basemap unavailable. Facility list remains available.")}
        </div>
      )}
      <div className="map-legend">
        <strong>{t("INDUSTRIAL SECTORS")}</strong>
        <div>
          {Object.entries(
            connection?.evidence.some((item) => item.reliability === "fixture")
              ? colors
              : { Facilities: "#29746d" },
          ).map(([sector, color]) => (
            <span key={t(sector)}>
              <i style={{ background: color }} />
              {t(sector)}
            </span>
          ))}
        </div>
        {connection && (
          <small>{t("Dashed line · geographic candidate connection")}</small>
        )}
      </div>
    </div>
  );
}
