import { useState } from "react";
import { formatIdr } from "@/domain/transit/fareEngine";
import type {
  ComputedRoute,
  FavoriteRoute,
  RouteMode,
  Station,
  TransitNetwork,
} from "@/domain/transit/types";
import { CrowdIndicator } from "@/presentation/components/CrowdIndicator";
import { LineBadge } from "@/presentation/components/LineBadge";
import { TransitNetworkMap } from "@/presentation/components/TransitNetworkMap";

interface RoutePlannerViewProps {
  readonly network: TransitNetwork;
  readonly originId: string;
  readonly destinationId: string;
  readonly mode: RouteMode;
  readonly activeRoute: ComputedRoute | null;
  readonly fastestRoute: ComputedRoute | null;
  readonly cheapestRoute: ComputedRoute | null;
  readonly balanceIdr: number;
  readonly favorites: readonly FavoriteRoute[];
  readonly onOriginChange: (id: string) => void;
  readonly onDestinationChange: (id: string) => void;
  readonly onModeChange: (mode: RouteMode) => void;
  readonly onSwap: () => void;
  readonly onApplyFavorite: (originId: string, destinationId: string) => void;
  readonly onToggleFavorite: () => void;
  readonly onBuyTicket: (route: ComputedRoute) => void;
  readonly onGoToPass: () => void;
  readonly onGoToSchedule: () => void;
  readonly onGoToFavorites: () => void;
}

export function RoutePlannerView({
  network,
  originId,
  destinationId,
  mode,
  activeRoute,
  fastestRoute,
  cheapestRoute,
  balanceIdr,
  favorites,
  onOriginChange,
  onDestinationChange,
  onModeChange,
  onSwap,
  onApplyFavorite,
  onToggleFavorite,
  onBuyTicket,
  onGoToPass,
  onGoToSchedule,
  onGoToFavorites,
}: RoutePlannerViewProps) {
  const [rightPanel, setRightPanel] = useState<"map" | "detail">("map");

  const stationMap = new Map<string, Station>(network.stations.map((s) => [s.id, s]));
  const originStation = stationMap.get(originId);
  const destStation = stationMap.get(destinationId);
  const isSaved = favorites.some(
    (f) => f.originId === originId && f.destinationId === destinationId,
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Sidebar (4 cols on desktop) */}
      <aside className="flex flex-col gap-4 lg:col-span-4">
        <section
          aria-labelledby="planner-heading"
          className="rounded-2xl border border-[#E2E5EA] bg-white p-5 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
        >
          <div className="flex items-center justify-between gap-2">
            <h1 id="planner-heading" className="text-lg font-semibold text-[#111318]">
              Perencana Rute Multi-Moda
            </h1>
            <button
              type="button"
              onClick={onSwap}
              aria-label="Tukar stasiun asal dan tujuan"
              className="min-h-10 shrink-0 whitespace-nowrap rounded-lg border border-[#E2E5EA] bg-[#F4F5F7] px-3 text-xs font-semibold text-[#4E5563] hover:bg-[#ECEEF2] hover:text-[#111318]"
            >
              ⇅ Tukar
            </button>
          </div>

          <div className="mt-4 space-y-3">
            <div>
              <label
                htmlFor="origin-select"
                className="mb-1 block text-xs font-medium text-[#4E5563]"
              >
                Stasiun Asal
              </label>
              <select
                id="origin-select"
                value={originId}
                onChange={(e) => onOriginChange(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] px-3.5 py-2.5 text-sm font-semibold text-[#111318] focus:border-[#0F4C81] focus:bg-white focus:outline-none"
              >
                {network.stations.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.lines.join(" / ")})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="destination-select"
                className="mb-1 block text-xs font-medium text-[#4E5563]"
              >
                Stasiun Tujuan
              </label>
              <select
                id="destination-select"
                value={destinationId}
                onChange={(e) => onDestinationChange(e.target.value)}
                className="min-h-11 w-full rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] px-3.5 py-2.5 text-sm font-semibold text-[#111318] focus:border-[#0F4C81] focus:bg-white focus:outline-none"
              >
                {network.stations.map((st) => (
                  <option key={st.id} value={st.id}>
                    {st.name} ({st.lines.join(" / ")})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Fastest vs Cheapest Mode Toggle */}
          <div
            role="radiogroup"
            aria-label="Prioritas perhitungan rute"
            className="mt-4 grid grid-cols-2 gap-2"
          >
            <button
              type="button"
              role="radio"
              aria-checked={mode === "tercepat"}
              onClick={() => onModeChange("tercepat")}
              className={`min-h-11 rounded-xl border px-3 py-2 text-left transition-colors ${
                mode === "tercepat"
                  ? "border-[#0F4C81] bg-[#EBF3FA] text-[#0F4C81]"
                  : "border-[#E2E5EA] bg-[#F4F5F7] text-[#4E5563] hover:text-[#111318]"
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide">
                Tercepat
              </div>
              <div className="tabular-nums text-xs font-bold text-[#111318]">
                {fastestRoute
                  ? `${fastestRoute.totalDurationMinutes} mnt · ${formatIdr(fastestRoute.totalFareIdr)}`
                  : "Pilih tujuan"}
              </div>
            </button>

            <button
              type="button"
              role="radio"
              aria-checked={mode === "termurah"}
              onClick={() => onModeChange("termurah")}
              className={`min-h-11 rounded-xl border px-3 py-2 text-left transition-colors ${
                mode === "termurah"
                  ? "border-[#0F4C81] bg-[#EBF3FA] text-[#0F4C81]"
                  : "border-[#E2E5EA] bg-[#F4F5F7] text-[#4E5563] hover:text-[#111318]"
              }`}
            >
              <div className="text-[11px] font-semibold uppercase tracking-wide">
                Termurah
              </div>
              <div className="tabular-nums text-xs font-bold text-[#111318]">
                {cheapestRoute
                  ? `${cheapestRoute.totalDurationMinutes} mnt · ${formatIdr(cheapestRoute.totalFareIdr)}`
                  : "Pilih tujuan"}
              </div>
            </button>
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={!activeRoute}
              onClick={() =>
                setRightPanel((prev) => (prev === "map" ? "detail" : "map"))
              }
              className="min-h-11 flex-1 rounded-xl bg-[#0F4C81] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A63] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {rightPanel === "map"
                ? "Lihat Detail & Beli Tiket"
                : "Kembali ke Peta Jaringan"}
            </button>
            <button
              type="button"
              onClick={onToggleFavorite}
              disabled={!activeRoute}
              aria-pressed={isSaved}
              aria-label={
                isSaved
                  ? "Hapus rute ini dari daftar favorit"
                  : "Simpan rute ini ke daftar favorit"
              }
              className={`min-h-11 rounded-xl border px-3.5 text-xs font-semibold transition-colors ${
                isSaved
                  ? "border-[#0F4C81] bg-[#EBF3FA] text-[#0F4C81]"
                  : "border-[#E2E5EA] bg-white text-[#4E5563] hover:text-[#111318]"
              }`}
            >
              {isSaved ? "Tersimpan" : "Simpan"}
            </button>
          </div>

          {!activeRoute && (
            <p
              role="status"
              className="mt-3 rounded-xl bg-[#FEF3C7] px-3.5 py-2.5 text-xs font-medium text-[#B45309]"
            >
              Stasiun asal dan tujuan harus berbeda untuk menghitung rute.
            </p>
          )}
        </section>

        {/* Saved Quick Routes */}
        <section className="rounded-2xl border border-[#E2E5EA] bg-white p-5 shadow-[0_1px_3px_rgba(17,19,24,0.04)]">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#111318]">Rute Tersimpan</h2>
            <button
              type="button"
              onClick={onGoToFavorites}
              className="text-xs font-semibold text-[#0F4C81] hover:underline"
            >
              Kelola →
            </button>
          </div>

          {favorites.length === 0 ? (
            <p className="mt-3 text-xs text-[#4E5563]">
              Belum ada rute favorit. Klik tombol Simpan di atas untuk menambah rute
              harian Anda.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {favorites.slice(0, 3).map((fav) => (
                <li key={fav.id}>
                  <button
                    type="button"
                    onClick={() => {
                      onApplyFavorite(fav.originId, fav.destinationId);
                      setRightPanel("detail");
                    }}
                    className="flex min-h-11 w-full items-center gap-3 rounded-xl bg-[#F4F5F7] px-3 py-2.5 text-left hover:bg-[#ECEEF2]"
                  >
                    <LineBadge line={fav.primaryLine} compact />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-semibold text-[#111318]">
                        {fav.label}
                      </span>
                      <span className="block truncate text-[11px] text-[#4E5563]">
                        {stationMap.get(fav.originId)?.name ?? fav.originId} →{" "}
                        {stationMap.get(fav.destinationId)?.name ?? fav.destinationId}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Dark Graphite Quick Balance Pass */}
        <section className="flex items-center justify-between gap-3 rounded-2xl bg-[#14171F] p-5 text-white">
          <div>
            <p className="text-[11px] font-semibold tracking-wider text-[#CBD2DB]">
              SALDO KARTU LINTAS
            </p>
            <p className="tabular-nums mt-0.5 text-2xl font-bold text-white">
              {formatIdr(balanceIdr)}
            </p>
            <p className="mt-0.5 text-xs text-[#CBD2DB]">
              Pass QR siap dipakai di gerbang
            </p>
          </div>
          <button
            type="button"
            onClick={onGoToPass}
            className="min-h-11 shrink-0 rounded-xl bg-[#232836] px-4 py-2.5 text-xs font-semibold text-white hover:bg-[#31384B]"
          >
            Buka Pass →
          </button>
        </section>
      </aside>

      {/* Right Main Area (8 cols on desktop): Interactive SVG Map OR Step-by-Step Wayfinding Detail */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {rightPanel === "map" ? (
          <TransitNetworkMap
            network={network}
            originId={originId}
            destinationId={destinationId}
            activeRoute={activeRoute}
            onPickOrigin={onOriginChange}
            onPickDestination={onDestinationChange}
            onOpenRouteDetail={() => setRightPanel("detail")}
          />
        ) : null}

        {activeRoute && (
          <section
            aria-labelledby="wayfinding-heading"
            className="rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
          >
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#E2E5EA] pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  {activeRoute.linesUsed.map((ln) => (
                    <LineBadge key={ln} line={ln} compact />
                  ))}
                  <span className="rounded-full bg-[#EBF3FA] px-2.5 py-0.5 text-xs font-semibold text-[#0F4C81]">
                    {mode === "tercepat" ? "Rute Tercepat" : "Rute Termurah"}
                  </span>
                </div>
                <h2
                  id="wayfinding-heading"
                  className="mt-2 text-lg font-bold text-[#111318]"
                >
                  {originStation?.name ?? originId} →{" "}
                  {destStation?.name ?? destinationId}
                </h2>
                <p className="tabular-nums mt-0.5 text-sm text-[#4E5563]">
                  Estimasi {activeRoute.totalDurationMinutes} menit ·{" "}
                  {activeRoute.transferCount === 0
                    ? "Langsung tanpa transit"
                    : `${activeRoute.transferCount} kali transit`}{" "}
                  · {activeRoute.totalStops} pemberhentian
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <CrowdIndicator level="lancar" />
                <button
                  type="button"
                  onClick={onGoToSchedule}
                  className="min-h-10 rounded-xl border border-[#D6E6F5] bg-[#EBF3FA] px-3.5 text-xs font-semibold text-[#0F4C81] hover:bg-[#D6E6F5]"
                >
                  Cek 6 Gerbong →
                </button>
              </div>
            </div>

            <ol className="mt-4 space-y-3">
              {activeRoute.segments.map((seg, idx) => {
                const fromName =
                  stationMap.get(seg.fromStationId)?.name ?? seg.fromStationId;
                const toName = stationMap.get(seg.toStationId)?.name ?? seg.toStationId;
                return (
                  <li
                    key={`${seg.fromStationId}-${seg.toStationId}-${idx}`}
                    className="flex flex-col gap-2 rounded-xl bg-[#F4F5F7] p-4 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <div className="flex items-start gap-3">
                      <span className="tabular-nums mt-0.5 shrink-0 rounded-md bg-white px-2.5 py-1 text-xs font-semibold text-[#0F4C81] border border-[#E2E5EA]">
                        {seg.durationMinutes} mnt
                      </span>
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          {seg.isTransfer ? (
                            <span className="rounded-md bg-[#E7F5EE] px-2 py-0.5 text-[11px] font-semibold text-[#156547]">
                              TRANSIT JALAN KAKI
                            </span>
                          ) : (
                            <LineBadge line={seg.line} compact />
                          )}
                          <p className="text-sm font-semibold text-[#111318]">
                            {fromName} → {toName}
                          </p>
                        </div>
                        <p className="mt-1 text-xs text-[#4E5563]">
                          {seg.note}
                          {!seg.isTransfer && seg.stops > 0
                            ? ` · ${seg.stops} stasiun`
                            : ""}
                        </p>
                      </div>
                    </div>
                    <span className="tabular-nums text-sm font-semibold text-[#111318]">
                      {seg.fareIdr > 0 ? formatIdr(seg.fareIdr) : "Gratis"}
                    </span>
                  </li>
                );
              })}
            </ol>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E5EA] pt-4">
              <div>
                <p className="text-xs text-[#4E5563]">
                  Total Tarif Sekali Jalan (1 Penumpang · Simulasi Dompet Lokal)
                </p>
                <p className="tabular-nums text-2xl font-bold text-[#111318]">
                  {formatIdr(activeRoute.totalFareIdr)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onBuyTicket(activeRoute)}
                className="min-h-11 rounded-xl bg-[#0F4C81] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A63]"
              >
                Beli Tiket &amp; Terbitkan Pass QR →
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
