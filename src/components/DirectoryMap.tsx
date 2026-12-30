"use client";

import { useEffect, useRef, useState } from "react";
import { countLabel, escapeHtml, mapCopy, SEARCH_RADIUS_METERS, type MapMarker } from "@/lib/maps";
import type { Lang } from "@/lib/site";

type Point = { latitude: number; longitude: number };

declare global {
  interface Window {
    google?: {
      maps: {
        Map: new (el: HTMLElement, opts: Record<string, unknown>) => GoogleMap;
        Marker: new (opts: Record<string, unknown>) => GoogleMarker;
        InfoWindow: new (opts: Record<string, unknown>) => GoogleInfo;
        Circle: new (opts: Record<string, unknown>) => { setMap: (map: GoogleMap | null) => void };
        LatLngBounds: new () => { extend: (point: { lat: number; lng: number }) => void };
        SymbolPath: { CIRCLE: unknown };
      };
    };
    L?: LeafletLib;
  }
}

type GoogleMap = {
  fitBounds: (bounds: unknown) => void;
  setCenter: (point: { lat: number; lng: number }) => void;
};
type GoogleMarker = { addListener: (event: string, fn: () => void) => void; setMap: (map: GoogleMap | null) => void };
type GoogleInfo = { open: (opts: { map: GoogleMap; anchor: GoogleMarker }) => void; close: () => void };
type LeafletLib = {
  map: (el: HTMLElement) => LeafletMap;
  tileLayer: (url: string, opts: Record<string, unknown>) => { addTo: (map: LeafletMap) => void };
  circleMarker: (latlng: [number, number], opts: Record<string, unknown>) => LeafletMarker;
  circle: (latlng: [number, number], opts: Record<string, unknown>) => { addTo: (map: LeafletMap) => void };
  latLngBounds: (points: [number, number][]) => unknown;
};
type LeafletMap = {
  fitBounds: (bounds: unknown, opts?: Record<string, unknown>) => void;
  setView: (latlng: [number, number], zoom: number) => void;
  remove: () => void;
};
type LeafletMarker = { addTo: (map: LeafletMap) => LeafletMarker; bindPopup: (html: string) => void };

function loadCss(href: string) {
  if (document.querySelector(`link[href="${href}"]`)) return;
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = href;
  document.head.appendChild(link);
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector(`script[src="${src}"]`) as HTMLScriptElement | null;
    if (existing) {
      if (existing.dataset.loaded === "1") resolve();
      else existing.addEventListener("load", () => resolve(), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.onload = () => {
      script.dataset.loaded = "1";
      resolve();
    };
    script.onerror = () => reject(new Error("map script"));
    document.head.appendChild(script);
  });
}

function popupHtml(marker: MapMarker, lang: Lang) {
  const copy = mapCopy(lang);
  const action = marker.href
    ? `<a href="${escapeHtml(marker.href)}">${escapeHtml(copy.viewProfile)}</a>`
    : marker.directionsUrl
      ? `<a href="${escapeHtml(marker.directionsUrl)}" rel="noreferrer" target="_blank">${escapeHtml(copy.directions)}</a>`
      : "";
  return `<strong>${escapeHtml(marker.name)}</strong><br>${escapeHtml(marker.typeLabel)}${marker.distanceLabel ? `<br>${escapeHtml(marker.distanceLabel)}` : ""}${marker.address ? `<br>${escapeHtml(marker.address)}` : ""}${action ? `<br>${action}` : ""}`;
}

export function DirectoryMap({
  lang,
  center,
  markers,
  virtualCount,
  onShowOnline,
  compact = false,
}: {
  lang: Lang;
  center: Point | null;
  markers: MapMarker[];
  virtualCount: number;
  onShowOnline?: () => void;
  compact?: boolean;
}) {
  const copy = mapCopy(lang);
  const host = useRef<HTMLDivElement>(null);
  const drawn = useRef<{ markers: GoogleMarker[]; circle: { setMap: (map: GoogleMap | null) => void } | null; leaflet: LeafletMap | null }>({
    markers: [],
    circle: null,
    leaflet: null,
  });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let cancelled = false;
    const googleMarkers: GoogleMarker[] = [];
    let circle: { setMap: (map: GoogleMap | null) => void } | null = null;
    let leafletMap: LeafletMap | null = null;

    async function draw() {
      try {
        const config = (await fetch("/api/maps-config").then((response) => response.json())) as { engine?: string; key?: string | null };
        if (cancelled || !el) return;
        const start = center ?? (markers[0] ? { latitude: markers[0].latitude, longitude: markers[0].longitude } : { latitude: 39.966687, longitude: -82.734094 });
        if (config.engine === "google" && config.key) {
          await loadScript(`https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(config.key)}`);
          if (cancelled || !window.google) return;
          const map = new window.google.maps.Map(el, { center: { lat: start.latitude, lng: start.longitude }, zoom: 10, mapTypeControl: false, streetViewControl: false });
          const bounds = new window.google.maps.LatLngBounds();
          bounds.extend({ lat: start.latitude, lng: start.longitude });
          if (!compact && center) {
            circle = new window.google.maps.Circle({
              map,
              center: { lat: center.latitude, lng: center.longitude },
              radius: SEARCH_RADIUS_METERS,
              strokeColor: "#9b1c31",
              strokeOpacity: 0.7,
              fillColor: "#9b1c31",
              fillOpacity: 0.08,
            });
          }
          for (const marker of markers) {
            const pin = new window.google.maps.Marker({
              map,
              position: { lat: marker.latitude, lng: marker.longitude },
              title: marker.name,
              icon: {
                path: window.google.maps.SymbolPath.CIRCLE,
                scale: 8,
                fillColor: marker.kind === "registered" ? "#9b1c31" : "#d4a017",
                fillOpacity: 1,
                strokeColor: "#fff8ee",
                strokeWeight: 2,
              },
            });
            const info = new window.google.maps.InfoWindow({ content: popupHtml(marker, lang) });
            pin.addListener("click", () => info.open({ map, anchor: pin }));
            googleMarkers.push(pin);
            bounds.extend({ lat: marker.latitude, lng: marker.longitude });
          }
          if (markers.length) map.fitBounds(bounds);
          else map.setCenter({ lat: start.latitude, lng: start.longitude });
          drawn.current = { markers: googleMarkers, circle, leaflet: null };
          return;
        }

        loadCss("https://unpkg.com/leaflet@1.9.4/dist/leaflet.css");
        await loadScript("https://unpkg.com/leaflet@1.9.4/dist/leaflet.js");
        if (cancelled || !window.L) return;
        leafletMap = window.L.map(el);
        window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
          attribution: "&copy; OpenStreetMap",
        }).addTo(leafletMap);
        if (!compact && center) {
          window.L.circle([center.latitude, center.longitude], {
            radius: SEARCH_RADIUS_METERS,
            color: "#9b1c31",
            fillColor: "#9b1c31",
            fillOpacity: 0.08,
          }).addTo(leafletMap);
        }
        const points: [number, number][] = center ? [[center.latitude, center.longitude]] : [];
        for (const marker of markers) {
          window.L.circleMarker([marker.latitude, marker.longitude], {
            radius: 8,
            color: "#fff8ee",
            weight: 2,
            fillColor: marker.kind === "registered" ? "#9b1c31" : "#d4a017",
            fillOpacity: 1,
          })
            .addTo(leafletMap)
            .bindPopup(popupHtml(marker, lang));
          points.push([marker.latitude, marker.longitude]);
        }
        if (points.length > 1) leafletMap.fitBounds(window.L.latLngBounds(points), { padding: [24, 24] });
        else leafletMap.setView([start.latitude, start.longitude], compact ? 11 : 9);
        drawn.current = { markers: [], circle: null, leaflet: leafletMap };
      } catch {
        if (!cancelled) setFailed(true);
      }
    }

    void draw();
    return () => {
      cancelled = true;
      for (const marker of drawn.current.markers) marker.setMap(null);
      drawn.current.circle?.setMap(null);
      drawn.current.leaflet?.remove();
      drawn.current = { markers: [], circle: null, leaflet: null };
      el.innerHTML = "";
    };
  }, [center, compact, lang, markers]);

  return (
    <div className="directory-map-wrap">
      <div ref={host} className={compact ? "directory-map directory-map-compact" : "directory-map"} />
      {failed ? <p className="mt-2 text-sm text-muted">{copy.map}</p> : null}
      {virtualCount > 0 ? (
        <p className="mt-2">
          <button className="btn btn-ghost" type="button" onClick={onShowOnline}>
            {copy.moreOnline(countLabel(virtualCount, lang))}
          </button>
        </p>
      ) : null}
    </div>
  );
}
