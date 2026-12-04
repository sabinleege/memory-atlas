/// <reference types="google.maps" />
import { useEffect, useRef, useState } from "react";

export interface MapPoint { id: string; lat: number; lng: number; title: string }
let mapsPromise: Promise<void> | undefined;

function loadMaps() {
  if (mapsPromise) return mapsPromise;
  mapsPromise = new Promise<void>((resolve, reject) => {
    if (window.google?.maps?.Map) { resolve(); return; }
    const key = import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_BROWSER_KEY'];
    if (!key) { reject(new Error("Google Maps is not connected.")); return; }
    const callback = "mudaheranwaMapReady";
    (window as unknown as Record<string, unknown>)[callback] = () => resolve();
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&loading=async&callback=${callback}&channel=${encodeURIComponent(import.meta.env['VITE_LOVABLE_CONNECTOR_GOOGLE_MAPS_TRACKING_ID'] ?? '')}&language=en&region=RW`;
    script.async = true;
    script.onerror = () => { mapsPromise = undefined; reject(new Error("Google Maps could not load. Check your connection and reload.")); };
    document.head.appendChild(script);
  });
  return mapsPromise;
}

export function GoogleMemoryMap({ points, center, draft, onSelect, onClick }: {
  points: MapPoint[]; center: [number, number] | null; draft: [number, number] | null;
  onSelect: (id: string) => void; onClick: (point: [number, number]) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<google.maps.Map | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const click = useRef(onClick);
  const select = useRef(onSelect);
  useEffect(() => { click.current = onClick; select.current = onSelect; }, [onClick, onSelect]);
  useEffect(() => {
    let cancelled = false;
    let listener: google.maps.MapsEventListener | undefined;
    loadMaps().then(() => {
      if (cancelled || !container.current) return;
      map.current = new google.maps.Map(container.current, {
        center: { lat: -1.9403, lng: 29.8739 }, zoom: 8, clickableIcons: false,
        mapTypeControl: true, streetViewControl: false, fullscreenControl: false,
        gestureHandling: "greedy", mapTypeControlOptions: { position: google.maps.ControlPosition.BOTTOM_LEFT },
      });
      listener = map.current.addListener("click", (event: google.maps.MapMouseEvent) => {
        if (event.latLng) click.current([event.latLng.lat(), event.latLng.lng()]);
      });
      setReady(true);
    }).catch((e: Error) => { if (!cancelled) setError(e.message); });
    return () => { cancelled = true; listener?.remove(); map.current = null; };
  }, []);
  useEffect(() => {
    if (!ready || !map.current) return;
    const markers = points.map(point => {
      const marker = new google.maps.Marker({ map: map.current, position: { lat: point.lat, lng: point.lng }, title: point.title });
      marker.addListener("click", () => select.current(point.id));
      return marker;
    });
    if (draft) markers.push(new google.maps.Marker({ map: map.current, position: { lat: draft[0], lng: draft[1] }, title: "New memory" }));
    return () => { markers.forEach(marker => { google.maps.event.clearInstanceListeners(marker); marker.setMap(null); }); };
  }, [ready, points, draft]);
  useEffect(() => {
    if (ready && center && map.current) { map.current.panTo({ lat: center[0], lng: center[1] }); map.current.setZoom(12); }
  }, [center, ready]);
  return <><div ref={container} className="h-full w-full" aria-label="Google memory map" />
    {!ready && <div role="status" className="absolute inset-0 flex items-center justify-center bg-background text-muted-foreground px-6 text-center">{error || "Loading Google Maps…"}</div>}
  </>;
}