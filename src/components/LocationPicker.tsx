"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

interface LocationPickerProps {
    position: { lat: number; lng: number } | null;
    onChange: (pos: { lat: number; lng: number }) => void;
}

/**
 * Leaflet location picker — satellite tiles with click-to-place
 * and draggable marker. Uses Esri World Imagery (free, no API key).
 */
export default function LocationPicker({ position, onChange }: LocationPickerProps) {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<L.Map | null>(null);
    const markerRef = useRef<L.Marker | null>(null);

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        const map = L.map(containerRef.current, {
            center: [-29.85, 31.02],
            zoom: 13,
            zoomControl: false,
        });

        // Satellite tiles
        L.tileLayer(
            "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
            { maxZoom: 19, attribution: "Tiles &copy; Esri" }
        ).addTo(map);

        L.control.zoom({ position: "bottomright" }).addTo(map);

        // Custom green marker icon
        const icon = L.divIcon({
            html: `<div style="width:28px;height:28px;background:#22c55e;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 8px rgba(0,0,0,0.4);"></div>`,
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            className: "",
        });

        // Click to place marker
        map.on("click", (e: L.LeafletMouseEvent) => {
            const { lat, lng } = e.latlng;

            if (markerRef.current) {
                markerRef.current.setLatLng([lat, lng]);
            } else {
                markerRef.current = L.marker([lat, lng], {
                    icon,
                    draggable: true,
                }).addTo(map);

                markerRef.current.on("dragend", () => {
                    const pos = markerRef.current?.getLatLng();
                    if (pos) onChange({ lat: pos.lat, lng: pos.lng });
                });
            }

            onChange({ lat, lng });
        });

        // Place existing marker if position provided
        if (position) {
            markerRef.current = L.marker([position.lat, position.lng], {
                icon,
                draggable: true,
            }).addTo(map);

            markerRef.current.on("dragend", () => {
                const pos = markerRef.current?.getLatLng();
                if (pos) onChange({ lat: pos.lat, lng: pos.lng });
            });

            map.setView([position.lat, position.lng], 15);
        }

        mapRef.current = map;

        return () => {
            map.remove();
            mapRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <div className="relative">
            <div ref={containerRef} className="w-full h-[280px] rounded-xl border border-surface-700/50 overflow-hidden" />
            <p className="text-xs text-surface-500 mt-1.5">
                {position
                    ? `📍 ${position.lat.toFixed(4)}, ${position.lng.toFixed(4)}`
                    : "Click on the map to drop a pin"}
            </p>
        </div>
    );
}
