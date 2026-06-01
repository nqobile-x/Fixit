"use client";

import { useEffect, useRef, useState } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import type { Report } from "@/lib/types";

/** Tile layer definitions — free providers, no API keys */
const TILE_LAYERS = {
    satellite: {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri",
        label: "🛰️ Satellite",
    },
    street: {
        url: "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
        attribution: "&copy; CartoDB",
        label: "🗺️ Street",
    },
    terrain: {
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
        attribution: "Tiles &copy; Esri",
        label: "⛰️ Terrain",
    },
} as const;

type LayerKey = keyof typeof TILE_LAYERS;

interface MapViewProps {
    reports: Report[];
    onReportClick?: (id: string) => void;
}

/**
 * Community map — displays reports as color-coded pins on
 * satellite/street/terrain tiles with smooth animations.
 */
export default function MapView({ reports, onReportClick }: MapViewProps) {
    const mapRef = useRef<L.Map | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const tileRef = useRef<L.TileLayer | null>(null);
    const markersRef = useRef<L.LayerGroup | null>(null);
    const [activeLayer, setActiveLayer] = useState<LayerKey>("satellite");

    // Initialize map
    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
            center: [-29.85, 31.02], // Durban, South Africa
            zoom: 13,
            zoomControl: false,
            attributionControl: false,
        });

        // Add zoom control to bottom-right
        L.control.zoom({ position: "bottomright" }).addTo(map);

        // Default satellite tiles
        const initial = TILE_LAYERS.satellite;
        tileRef.current = L.tileLayer(initial.url, {
            attribution: initial.attribution,
            maxZoom: 19,
        }).addTo(map);

        markersRef.current = L.layerGroup().addTo(map);
        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
    }, []);

    // Switch tile layer
    useEffect(() => {
        if (!mapRef.current || !tileRef.current) return;
        const layer = TILE_LAYERS[activeLayer];
        tileRef.current.setUrl(layer.url);
    }, [activeLayer]);

    // Render markers
    useEffect(() => {
        if (!mapRef.current || !markersRef.current) return;
        markersRef.current.clearLayers();

        if (reports.length === 0) return;

        reports.forEach((report) => {
            const isFixed = report.status === "Fixed";
            const color = isFixed ? "#22c55e" : "#ef4444";
            const emoji = report.category === "Home" ? "🏠" : report.category === "Car" ? "🚗" : "🏘️";

            // Custom circle marker with pulse
            const marker = L.circleMarker([report.lat, report.lng], {
                radius: 10,
                fillColor: color,
                fillOpacity: 0.85,
                color: "#fff",
                weight: 2,
                className: isFixed ? "" : "marker-pulse",
            });

            // Rich popup
            const popup = L.popup({
                className: "map-popup",
                closeButton: false,
                maxWidth: 220,
            }).setContent(`
        <div style="font-family:system-ui;font-size:13px;line-height:1.4">
          <div style="font-weight:600;margin-bottom:4px">${emoji} ${escapeHtml(report.title)}</div>
          <div style="color:#9ca3af;font-size:11px;margin-bottom:6px">
            ${escapeHtml(report.description.slice(0, 80))}${report.description.length > 80 ? "..." : ""}
          </div>
          <div style="display:flex;align-items:center;gap:6px">
            <span style="font-size:10px;padding:2px 8px;border-radius:99px;background:${isFixed ? "#22c55e20" : "#ef444420"};color:${isFixed ? "#22c55e" : "#ef4444"}">
              ${isFixed ? "✓ Fixed" : "● Open"}
            </span>
            <span style="font-size:10px;color:#6b7280">${report.profiles?.display_name ?? ""}</span>
          </div>
        </div>
      `);

            marker.bindPopup(popup);

            // Fly to marker + open popup on click
            marker.on("click", () => {
                mapRef.current?.flyTo([report.lat, report.lng], 16, { duration: 0.8 });
                marker.openPopup();
            });

            // Navigate to report detail on popup click
            marker.on("popupopen", () => {
                const el = marker.getPopup()?.getElement();
                if (el && onReportClick) {
                    el.style.cursor = "pointer";
                    el.onclick = () => onReportClick(report.id);
                }
            });

            markersRef.current?.addLayer(marker);
        });

        // Fit bounds to show all markers
        if (reports.length > 1) {
            const bounds = L.latLngBounds(reports.map((r) => [r.lat, r.lng]));
            mapRef.current.fitBounds(bounds, { padding: [40, 40], maxZoom: 15 });
        } else if (reports.length === 1) {
            mapRef.current.setView([reports[0].lat, reports[0].lng], 15);
        }
    }, [reports, onReportClick]);

    return (
        <div className="relative w-full h-full">
            <div ref={containerRef} className="w-full h-full" />

            {/* Layer Switcher */}
            <div className="absolute top-4 right-4 z-[500] flex flex-col gap-1">
                {(Object.keys(TILE_LAYERS) as LayerKey[]).map((key) => (
                    <button
                        key={key}
                        onClick={() => setActiveLayer(key)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all backdrop-blur-xl border ${activeLayer === key
                                ? "bg-accent-500/20 text-accent-400 border-accent-500/30"
                                : "bg-surface-950/70 text-surface-400 border-surface-700/40 hover:text-surface-200"
                            }`}
                    >
                        {TILE_LAYERS[key].label}
                    </button>
                ))}
            </div>
        </div>
    );
}

/** XSS-safe HTML escaping */
function escapeHtml(text: string): string {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}
