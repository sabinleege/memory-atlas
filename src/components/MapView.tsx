import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, MapPin, Filter } from "lucide-react";

interface MapPin {
  id: string;
  x: number;
  y: number;
  type: "white" | "gray" | "red";
  label: string;
  description: string;
}

const samplePins: MapPin[] = [
  { id: "1", x: 52, y: 35, type: "red", label: "Kigali Genocide Memorial", description: "Over 250,000 victims are buried here" },
  { id: "2", x: 38, y: 52, type: "red", label: "Nyamata Church Memorial", description: "Site where thousands sought refuge" },
  { id: "3", x: 60, y: 28, type: "white", label: "Survivor Story: Jean", description: "A story of resilience from Gasabo" },
  { id: "4", x: 45, y: 65, type: "white", label: "Survivor Story: Marie", description: "Remembering family in Huye" },
  { id: "5", x: 70, y: 45, type: "gray", label: "Community Memory", description: "Shared memories from Rwamagana" },
  { id: "6", x: 30, y: 40, type: "red", label: "Ntarama Church", description: "Memorial site preserving history" },
  { id: "7", x: 55, y: 55, type: "gray", label: "Songs of Remembrance", description: "Musical traditions of healing" },
  { id: "8", x: 48, y: 42, type: "white", label: "Survivor Story: Emmanuel", description: "Finding hope in Kicukiro" },
];

export function MapView() {
  const [search, setSearch] = useState("");
  const [selectedPin, setSelectedPin] = useState<MapPin | null>(null);
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const filteredPins = samplePins.filter((pin) => {
    const matchesSearch = pin.label.toLowerCase().includes(search.toLowerCase()) ||
      pin.description.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = activeFilter === "all" || pin.type === activeFilter;
    return matchesSearch && matchesFilter;
  });

  const filters = [
    { key: "all", label: "All" },
    { key: "white", label: "Survivor Stories" },
    { key: "red", label: "Memorials" },
    { key: "gray", label: "Memories" },
  ];

  return (
    <div className="relative h-full w-full bg-background overflow-hidden">
      {/* Search bar */}
      <div className="absolute top-4 left-4 right-4 z-20">
        <div className="relative">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search locations in Rwanda..."
            className="w-full bg-card text-foreground text-sm pl-9 pr-9 py-2.5 rounded-xl border border-border focus:outline-none focus:border-memorial placeholder:text-muted-foreground"
          />
          {search && (
            <button onClick={() => setSearch("")} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
              <X size={16} />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="mt-2 flex gap-2 overflow-x-auto no-scrollbar">
          {filters.map((f) => (
            <button
              key={f.key}
              onClick={() => setActiveFilter(f.key)}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
                activeFilter === f.key
                  ? "bg-memorial text-memorial-foreground"
                  : "bg-card text-muted-foreground border border-border"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Map area */}
      <div className="absolute inset-0 bg-[oklch(0.12_0_0)]">
        {/* Rwanda shape approximation */}
        <svg viewBox="0 0 100 100" className="w-full h-full opacity-20" preserveAspectRatio="xMidYMid meet">
          <path
            d="M30 20 Q35 15 45 18 Q55 14 65 20 Q75 22 78 30 Q82 40 75 50 Q72 58 68 65 Q60 72 50 75 Q40 72 35 68 Q28 60 25 50 Q22 40 25 30 Q27 24 30 20Z"
            fill="none"
            stroke="oklch(0.3 0 0)"
            strokeWidth="0.5"
          />
          {/* Grid lines */}
          {[20, 30, 40, 50, 60, 70, 80].map((y) => (
            <line key={`h-${y}`} x1="15" y1={y} x2="85" y2={y} stroke="oklch(0.18 0 0)" strokeWidth="0.2" />
          ))}
          {[20, 30, 40, 50, 60, 70, 80].map((x) => (
            <line key={`v-${x}`} x1={x} y1="10" x2={x} y2="85" stroke="oklch(0.18 0 0)" strokeWidth="0.2" />
          ))}
        </svg>

        {/* Pins */}
        {filteredPins.map((pin) => (
          <motion.button
            key={pin.id}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute z-10 -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${pin.x}%`, top: `${pin.y}%` }}
            onClick={() => setSelectedPin(pin)}
          >
            <div className={`pin-${pin.type} w-4 h-4 rounded-full relative`}>
              <div className={`absolute inset-0 rounded-full pin-${pin.type} animate-ping opacity-30`} />
            </div>
          </motion.button>
        ))}
      </div>

      {/* Selected pin popup */}
      <AnimatePresence>
        {selectedPin && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-24 left-4 right-4 z-30"
          >
            <div className="story-card p-4 memorial-glow">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  <div className={`pin-${selectedPin.type} w-3 h-3 rounded-full`} />
                  <h3 className="text-sm font-semibold text-foreground">{selectedPin.label}</h3>
                </div>
                <button onClick={() => setSelectedPin(null)} className="text-muted-foreground">
                  <X size={16} />
                </button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{selectedPin.description}</p>
              <button className="mt-3 flex items-center gap-1.5 text-memorial text-xs font-medium">
                <MapPin size={12} />
                View full story
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
