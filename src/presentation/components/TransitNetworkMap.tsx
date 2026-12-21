import { useState, type KeyboardEvent } from "react";
import { formatIdr } from "@/domain/transit/fareEngine";
import type {
  ComputedRoute,
  RailLineId,
  Station,
  TransitNetwork,
} from "@/domain/transit/types";
import { LineBadge } from "./LineBadge";

const LINE_HEX: Record<RailLineId, string> = {
  MRT: "#0052A5",
  KRL: "#C81E1E",
  LRT: "#B45309",
  Whoosh: "#0F6E56",
};

interface TransitNetworkMapProps {
  readonly network: TransitNetwork;
  readonly originId: string;
  readonly destinationId: string;
  readonly activeRoute: ComputedRoute | null;
  readonly onPickOrigin: (stationId: string) => void;
  readonly onPickDestination: (stationId: string) => void;
  readonly onOpenRouteDetail: () => void;
}

export function TransitNetworkMap({
  network,
  originId,
  destinationId,
  activeRoute,
  onPickOrigin,
  onPickDestination,
  onOpenRouteDetail,
}: TransitNetworkMapProps) {
  const [pickTarget, setPickTarget] = useState<"origin" | "destination">("destination");

  const stationMap = new Map<string, Station>(network.stations.map((s) => [s.id, s]));

  const activeEdgeKeys = new Set<string>();
  const activeStationSet = new Set<string>(activeRoute?.stationPath ?? []);
  if (activeRoute) {
    for (let i = 0; i < activeRoute.stationPath.length - 1; i += 1) {
      const a = activeRoute.stationPath[i];
      const b = activeRoute.stationPath[i + 1];
      if (a && b) {
        activeEdgeKeys.add(`${a}|${b}`);
        activeEdgeKeys.add(`${b}|${a}`);
      }
    }
  }

  const handleStationSelect = (stationId: string) => {
    if (pickTarget === "origin") {
      if (stationId !== destinationId) onPickOrigin(stationId);
      setPickTarget("destination");
    } else {
      if (stationId !== originId) onPickDestination(stationId);
      setPickTarget("origin");
    }
  };

  const handleKeyDown = (event: KeyboardEvent<SVGGElement>, stationId: string) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      handleStationSelect(stationId);
    }
  };

  return (
    <section
      aria-label="Peta skematik interaktif jaringan rel Jabodetabek dan Bandung"
      className="flex flex-col overflow-hidden rounded-2xl border border-[#E2E5EA] bg-white shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E5EA] px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-sm font-semibold text-[#111318]">
            Peta Skematik Jaringan Rel
          </h2>
          <div
            role="group"
            aria-label="Mode klik stasiun di peta"
            className="inline-flex rounded-full border border-[#D6E6F5] bg-[#EBF3FA] p-0.5 text-xs"
          >
            <button
              type="button"
              onClick={() => setPickTarget("origin")}
              className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                pickTarget === "origin" ? "bg-[#0F4C81] text-white" : "text-[#0F4C81]"
              }`}
            >
              Klik Set Asal
            </button>
            <button
              type="button"
              onClick={() => setPickTarget("destination")}
              className={`rounded-full px-2.5 py-1 font-semibold transition-colors ${
                pickTarget === "destination"
                  ? "bg-[#0F4C81] text-white"
                  : "text-[#0F4C81]"
              }`}
            >
              Klik Set Tujuan
            </button>
          </div>
        </div>

        {activeRoute && (
          <button
            type="button"
            onClick={onOpenRouteDetail}
            className="tabular-nums min-h-10 rounded-xl bg-[#0F4C81] px-4 py-2 text-xs font-semibold text-white hover:bg-[#0B3A63]"
          >
            Rute Aktif · {activeRoute.totalDurationMinutes} mnt ·{" "}
            {formatIdr(activeRoute.totalFareIdr)} →
          </button>
        )}
      </div>

      <div className="relative w-full overflow-x-auto bg-[#FAFBFC] p-2 sm:p-4">
        <svg
          viewBox="0 0 920 620"
          className="h-auto min-w-[680px] w-full select-none"
          role="img"
          aria-label="Diagram jaringan rel MRT, KRL, LRT, dan Whoosh dengan stasiun yang dapat diklik"
        >
          <defs>
            <pattern
              id="swissGrid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#ECEEF2"
                strokeWidth="1"
              />
            </pattern>
          </defs>
          <rect width="920" height="620" fill="url(#swissGrid)" rx="12" />

          {/* Active Route Halo */}
          {network.edges.map((edge) => {
            const from = stationMap.get(edge.from);
            const to = stationMap.get(edge.to);
            if (!from || !to) return null;
            const isHighlighted = activeEdgeKeys.has(`${edge.from}|${edge.to}`);
            if (!isHighlighted) return null;
            return (
              <line
                key={`halo-${edge.from}-${edge.to}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke="#D6E6F5"
                strokeWidth={18}
                strokeLinecap="round"
              />
            );
          })}

          {/* Rail Edges */}
          {network.edges.map((edge) => {
            const from = stationMap.get(edge.from);
            const to = stationMap.get(edge.to);
            if (!from || !to) return null;
            const isHighlighted = activeEdgeKeys.has(`${edge.from}|${edge.to}`);
            return (
              <line
                key={`edge-${edge.from}-${edge.to}-${edge.line}`}
                x1={from.x}
                y1={from.y}
                x2={to.x}
                y2={to.y}
                stroke={LINE_HEX[edge.line]}
                strokeWidth={edge.isTransfer ? 4 : isHighlighted ? 7 : 5}
                strokeDasharray={edge.isTransfer ? "6 5" : undefined}
                strokeLinecap="round"
                opacity={activeRoute && !isHighlighted ? 0.45 : 1}
              />
            );
          })}

          {/* Clickable & Keyboard-Accessible Station Nodes */}
          {network.stations.map((station) => {
            const isOrigin = station.id === originId;
            const isDest = station.id === destinationId;
            const onPath = activeStationSet.has(station.id);
            const primaryColor = LINE_HEX[station.lines[0] ?? "MRT"];
            const dx = station.labelDx ?? 16;
            const dy = station.labelDy ?? 4;
            const anchor = station.labelAnchor ?? "start";
            const roleSuffix = isOrigin
              ? " (Stasiun Asal)"
              : isDest
                ? " (Stasiun Tujuan)"
                : "";

            return (
              <g
                key={station.id}
                role="button"
                tabIndex={0}
                aria-label={`Stasiun ${station.name}, jalur ${station.lines.join(", ")}${roleSuffix}. Klik untuk memilih sebagai ${pickTarget === "origin" ? "stasiun asal" : "stasiun tujuan"}.`}
                onClick={() => handleStationSelect(station.id)}
                onKeyDown={(e) => handleKeyDown(e, station.id)}
                className="cursor-pointer focus:outline-none"
              >
                {/* Invisible 36px hit target for ergonomic clicking */}
                <circle cx={station.x} cy={station.y} r={18} fill="transparent" />

                {(isOrigin || isDest) && (
                  <circle
                    cx={station.x}
                    cy={station.y}
                    r={16}
                    fill="#0F4C81"
                    opacity={0.18}
                  />
                )}

                {station.isInterchange ? (
                  <rect
                    x={station.x - 13}
                    y={station.y - 11}
                    width={26}
                    height={22}
                    rx={7}
                    fill="#FFFFFF"
                    stroke={isOrigin || isDest ? "#0F4C81" : "#111318"}
                    strokeWidth={isOrigin || isDest ? 4 : 3}
                  />
                ) : (
                  <circle
                    cx={station.x}
                    cy={station.y}
                    r={isOrigin || isDest ? 9 : 7}
                    fill={isOrigin || isDest ? "#0F4C81" : "#FFFFFF"}
                    stroke={isOrigin || isDest ? "#FFFFFF" : primaryColor}
                    strokeWidth={3}
                  />
                )}

                {station.isInterchange && (
                  <circle cx={station.x} cy={station.y} r={4} fill={primaryColor} />
                )}

                <text
                  x={station.x + dx}
                  y={station.y + dy}
                  textAnchor={anchor}
                  fill={isOrigin || isDest ? "#0F4C81" : "#111318"}
                  fontSize={isOrigin || isDest || station.isInterchange ? 12.5 : 11.5}
                  fontWeight={
                    isOrigin || isDest || station.isInterchange || onPath ? 700 : 500
                  }
                  style={{ fontFamily: "Inter, sans-serif" }}
                >
                  {station.name}
                  {isOrigin ? " (Asal)" : isDest ? " (Tujuan)" : ""}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E5EA] bg-white px-5 py-3 text-xs text-[#4E5563]">
        <div className="flex flex-wrap items-center gap-3">
          {(["MRT", "KRL", "LRT", "Whoosh"] as const).map((line) => (
            <span key={line} className="inline-flex items-center gap-1.5">
              <LineBadge line={line} compact />
              <span>
                {line === "MRT"
                  ? "Utara–Selatan"
                  : line === "KRL"
                    ? "Bogor–Kota"
                    : line === "LRT"
                      ? "Jabodebek"
                      : "Jakarta–Bandung"}
              </span>
            </span>
          ))}
        </div>
        <span>19 stasiun terhubung · Pembaruan {network.updatedAtWib}</span>
      </div>
    </section>
  );
}
