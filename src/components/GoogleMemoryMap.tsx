/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";

export interface MapPoint {
  id: string;
  lat: number;
  lng: number;
  title: string;
  count?: number;
  verified?: boolean;
}

export interface MapViewport {
  west: number;
  east: number;
  south: number;
  north: number;
  zoom: number;
}

let mapsPromise: Promise<void> | undefined;

function loadMaps() {
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise<void>((resolve, reject) => {
    if (window.google?.maps?.Map) { resolve(); return; }
    const key = import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY"];
    if (!key) { reject(new Error("Google Maps is not connected.")); return; }
    const callback = "mudaheranwaMapReady";
    (window as unknown as Record<string, unknown>)[callback] = () => resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=${callback}&channel=${encodeURIComponent(import.meta.env["VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID"] ?? "")}&language=en&region=RW`;
    script.async = true;
    script.onerror = () => { mapsPromise = undefined; reject(new Error("Google Maps could not load. Check your connection and reload.")); };
    document.head.appendChild(script);
  });
  return mapsPromise;
}

function clusterIcon(count: number): google.maps.Icon {
  const size = count > 99 ? 52 : count > 9 ? 46 : 40;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${size / 2 - 3}" fill="#c9a54b" stroke="#f5e4ae" stroke-width="2"/><text x="50%" y="53%" text-anchor="middle" dominant-baseline="middle" font-family="Arial,sans-serif" font-size="${count > 99 ? 14 : 16}" font-weight="700" fill="#171713">${count > 999 ? "1k+" : count}</text></svg>`;
  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: new google.maps.Size(size, size),
    anchor: new google.maps.Point(size / 2, size / 2),
  };
}

export function GoogleMemoryMap({ points, center, draft, onSelect, onClick, onViewport }: {
  points: MapPoint[];
  center: [number, number] | null;
  draft: [number, number] | null;
  onSelect: (id: string) => void;
  onClick: (point: [number, number]) => void;
  onViewport: (viewport: MapViewport) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const click = useRef(onClick);
  const select = useRef(onSelect);
  const viewport = useRef(onViewport);
  useEffect(() => { click.current = onClick; select.current = onSelect; viewport.current = onViewport; }, [onClick, onSelect, onViewport]);

  useEffect(() => {
    let cancelled = false;
    const listeners: google.maps.MapsEventListener[] = [];
    loadMaps().then(() => {
      if (cancelled || !container.current) return;
      map.current = new google.maps.Map(container.current, {
        center: { lat: -1.9403, lng: 29.8739 }, zoom: 8, clickableIcons: false,
        mapTypeControl: true, streetViewControl: true, fullscreenControl: false,
        gestureHandling: "greedy", mapTypeControlOptions: { position: google.maps.ControlPosition.BOTTOM_LEFT },
      });
      listeners.push(map.current.addListener("click", (event: google.maps.MapMouseEvent) => {
        if (event.latLng) click.current([event.latLng.lat(), event.latLng.lng()]);
      }));
      listeners.push(map.current.addListener("idle", () => {
        const current = map.current;
        const bounds = current?.getBounds();
        if (!current || !bounds) return;
        viewport.current({
          west: bounds.getSouthWest().lng(), east: bounds.getNorthEast().lng(),
          south: bounds.getSouthWest().lat(), north: bounds.getNorthEast().lat(),
          zoom: current.getZoom() ?? 8,
        });
      }));
      setReady(true);
    }).catch((e: Error) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; listeners.forEach((listener) => listener.remove()); map.current = null; };
  }, []);

  useEffect(() => {
    if (!ready || !map.current) return;
    const markers = points.map((point) => {
      const count = point.count ?? 1;
      const marker = new google.maps.Marker({
        map: map.current,
        position: { lat: point.lat, lng: point.lng },
        title: count > 1 ? `${count} memories. Select to zoom in.` : point.title,
        ...(count > 1 ? { icon: clusterIcon(count), zIndex: 2 } : {
          icon: {
            path: google.maps.SymbolPath.CIRCLE,
            fillColor: point.verified ? "#e4c56e" : "#c9a54b",
            fillOpacity: 1,
            strokeColor: "#171713",
            strokeWeight: 2,
            scale: 8,
          },
        }),
      });
      marker.addListener("click", () => {
        if (count > 1 && map.current) {
          map.current.panTo({ lat: point.lat, lng: point.lng });
          map.current.setZoom(Math.min((map.current.getZoom() ?? 8) + 2, 20));
        } else select.current(point.id);
      });
      return marker;
    });
    if (draft) markers.push(new google.maps.Marker({
      map: map.current,
      position: { lat: draft[0], lng: draft[1] },
      title: "New memory",
      icon: { path: google.maps.SymbolPath.CIRCLE, fillColor: "#f5e4ae", fillOpacity: 1, strokeColor: "#171713", strokeWeight: 2, scale: 10 },
    }));
    return () => { markers.forEach((marker) => { google.maps.event.clearInstanceListeners(marker); marker.setMap(null); }); };
  }, [ready, points, draft]);

  useEffect(() => {
    if (ready && center && map.current) { map.current.panTo({ lat: center[0], lng: center[1] }); map.current.setZoom(13); }
  }, [center, ready]);

  return <>
    <div ref={container} className="h-full w-full" aria-label="Google memory map" />
    {!ready && <div role="status" className="absolute inset-0 flex items-center justify-center bg-background text-muted-foreground px-6 text-center">{error || "Loading map…"}</div>}
  </>;
}
