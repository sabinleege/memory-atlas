import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Search, X, MapPin } from "lucide-react";

// Fix default marker icons in Leaflet when bundled
delete (L.Icon.Default.prototype as unknown as { _getIconUrl?: unknown })._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

interface RwandaPin {
  id: string;
  lat: number;
  lng: number;
  type: "white" | "gray" | "red";
  label: string;
  description: string;
}

const PINS: RwandaPin[] = [
  { id: "1", lat: -1.9536, lng: 30.0606, type: "red", label: "Kigali Genocide Memorial", description: "Over 250,000 victims are buried here" },
  { id: "2", lat: -2.1492, lng: 30.0972, type: "red", label: "Nyamata Church Memorial", description: "Site where thousands sought refuge" },
  { id: "3", lat: -2.2069, lng: 30.1247, type: "red", label: "Ntarama Church Memorial", description: "Memorial preserving history" },
  { id: "4", lat: -2.5833, lng: 29.6167, type: "red", label: "Murambi Memorial", description: "Technical school memorial in Nyamagabe" },
  { id: "5", lat: -1.9441, lng: 30.0619, type: "white", label: "Survivor: Jean — Gasabo", description: "A story of resilience" },
  { id: "6", lat: -2.6075, lng: 29.7406, type: "white", label: "Survivor: Marie — Huye", description: "Remembering family" },
  { id: "7", lat: -1.9486, lng: 30.4347, type: "gray", label: "Community Memory — Rwamagana", description: "Shared memories" },
  { id: "8", lat: -1.6783, lng: 29.2293, type: "gray", label: "Songs of Remembrance — Rubavu", description: "Musical traditions of healing" },
];

const FILTERS = [
  { key: "all", label: "All" },
  { key: "white", label: "Survivors" },
  { key: "red", label: "Memorials" },
  { key: "gray", label: "Memories" },
] as const;

function makeIcon(type: RwandaPin["type"]) {
  const color =
    type === "red" ? "oklch(0.55 0.16 22)" : type === "white" ? "#ffffff" : "oklch(0.65 0 0)";
  const border = type === "white" ? "#1a1a1a" : "rgba(0,0,0,0.15)";
  return L.divIcon({
    className: "",
    html: `<div style="width:18px;height:18px;border-radius:9999px;background:${color};border:2px solid ${border};box-shadow:0 2px 8px rgba(0,0,0,.25)"></div>`,
    iconSize: [18, 18],
    iconAnchor: [9, 9],
  });
}

function FlyTo({ center }: { center: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (center) map.flyTo(center, 12, { duration: 1.2 });
  }, [center, map]);
  return null;
}

export function MapView() {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["key"]>("all");
  const [flyCenter, setFlyCenter] = useState<[number, number] | null>(null);

  const filtered = PINS.filter((p) => {
    const matchesSearch =
      !search ||
      p.label.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === "all" || p.type === filter;
    return matchesSearch && matchesFilter;
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (filtered.length > 0) {
      setFlyCenter([filtered[0].lat, filtered[0].lng]);
    }
  };

  return (
    <div className="relative h-full w-full overflow-hidden">
      {/* Search bar overlay */}
      <div className="absolute top-3 left-3 right-3 z-[500]">
        <form onSubmit={handleSearchSubmit} className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search Rwanda — Kigali, Nyamata, schools..."
            className="w-full bg-card text-foreground text-sm pl-9 pr-9 py-2.5 rounded-full border border-border shadow-sm focus:outline-none focus:border-memorial placeholder:text-muted-foreground"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
            >
              <X size={16} />
            </button>
          )}
        </form>

        <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
          {FILTERS.map((f) => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all shadow-sm ${
                filter === f.key
                  ? "bg-memorial text-memorial-foreground"
                  : "bg-card text-foreground border border-border"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <MapContainer
        center={[-1.9403, 29.8739]}
        zoom={8}
        scrollWheelZoom
        className="h-full w-full"
        zoomControl={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <FlyTo center={flyCenter} />
        {filtered.map((pin) => (
          <Marker key={pin.id} position={[pin.lat, pin.lng]} icon={makeIcon(pin.type)}>
            <Popup>
              <div className="min-w-[180px]">
                <div className="flex items-center gap-2">
                  <div className={`pin-${pin.type} w-2.5 h-2.5 rounded-full`} />
                  <strong className="text-foreground">{pin.label}</strong>
                </div>
                <p className="mt-1 text-muted-foreground">{pin.description}</p>
                <button className="mt-2 inline-flex items-center gap-1 text-memorial font-medium">
                  <MapPin size={11} /> View story
                </button>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
