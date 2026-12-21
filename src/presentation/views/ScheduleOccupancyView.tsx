import { useState } from "react";
import {
  classifyOccupancy,
  getRecommendedCarNumbers,
} from "@/domain/transit/occupancyEngine";
import type { TransitNetwork } from "@/domain/transit/types";
import { CrowdIndicator } from "@/presentation/components/CrowdIndicator";
import { LineBadge } from "@/presentation/components/LineBadge";

const FEATURED_STATIONS = ["dukuh-atas", "lebak-bulus", "manggarai", "halim"] as const;

const BAR_COLOR = {
  lancar: "bg-[#156547]",
  sedang: "bg-[#B45309]",
  padat: "bg-[#B91C1C]",
};

const TEXT_COLOR = {
  lancar: "text-[#156547]",
  sedang: "text-[#B45309]",
  padat: "text-[#B91C1C]",
};

interface ScheduleOccupancyViewProps {
  readonly network: TransitNetwork;
}

export function ScheduleOccupancyView({ network }: ScheduleOccupancyViewProps) {
  const [stationId, setStationId] = useState<string>("dukuh-atas");
  const schedule = network.schedules[stationId] ?? Object.values(network.schedules)[0];
  const station = network.stations.find((s) => s.id === stationId);

  if (!schedule) {
    return (
      <section className="rounded-2xl border border-[#E2E5EA] bg-white p-8 text-center">
        <p className="text-sm text-[#4E5563]">Data jadwal stasiun belum tersedia.</p>
      </section>
    );
  }

  const recommended = new Set(getRecommendedCarNumbers(schedule.cars));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">
            Stasiun {station?.name ?? schedule.stationId}
          </h1>
          <p className="mt-1 text-sm text-[#4E5563]">
            {station?.platformInfo} · Diperbarui {network.updatedAtWib}
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih stasiun untuk jadwal dan kepadatan gerbong"
          className="flex flex-wrap gap-2"
        >
          {FEATURED_STATIONS.map((id) => {
            const st = network.stations.find((s) => s.id === id);
            const active = id === stationId;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStationId(id)}
                className={`min-h-11 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? "bg-[#0F4C81] text-white"
                    : "border border-[#E2E5EA] bg-white text-[#4E5563] hover:text-[#111318]"
                }`}
              >
                {st?.name ?? id}
              </button>
            );
          })}
        </div>
      </div>

      {/* 6-Car Train Occupancy Diagram */}
      <section
        aria-labelledby="occupancy-heading"
        className="rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="occupancy-heading" className="text-lg font-semibold text-[#111318]">
              Kepadatan 6 Gerbong · {schedule.trainTitle}
            </h2>
            <p className="mt-0.5 text-xs text-[#4E5563]">{schedule.platformNote}</p>
          </div>
          <LineBadge line={schedule.line} />
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          {schedule.cars.map((car) => {
            const level = classifyOccupancy(car.occupancyPercent);
            const isBest = recommended.has(car.carNumber);
            return (
              <div
                key={car.carNumber}
                className={`rounded-xl border p-4 ${
                  isBest
                    ? "border-[#156547] bg-[#E7F5EE]"
                    : "border-[#E2E5EA] bg-[#F4F5F7]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-[#111318]">
                    Gerbong {car.carNumber}
                  </span>
                  <span
                    className={`tabular-nums text-sm font-bold ${TEXT_COLOR[level]}`}
                  >
                    {car.occupancyPercent}%
                  </span>
                </div>

                <div
                  className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-[#E2E5EA]"
                  role="progressbar"
                  aria-label={`Kepadatan Gerbong ${car.carNumber}`}
                  aria-valuenow={car.occupancyPercent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <div
                    className={`h-full rounded-full ${BAR_COLOR[level]}`}
                    style={{ width: `${car.occupancyPercent}%` }}
                  />
                </div>

                <div className="mt-3 flex items-center justify-between gap-1">
                  <CrowdIndicator level={level} />
                  {isBest && (
                    <span className="text-[11px] font-semibold text-[#156547]">
                      Terbaik
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Live Station Departure Table */}
      <section
        aria-labelledby="departures-heading"
        className="rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
      >
        <h2 id="departures-heading" className="text-base font-semibold text-[#111318]">
          Papan Keberangkatan Langsung (WIB)
        </h2>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
          {schedule.departures.map((dep) => {
            const isUrgent = dep.etaMinutes <= 4;
            return (
              <div
                key={dep.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E5EA] bg-white px-4 py-3.5"
              >
                <div className="flex items-center gap-3">
                  <LineBadge line={dep.line} />
                  <div>
                    <p className="text-sm font-semibold text-[#111318]">
                      {dep.destination}
                    </p>
                    <p className="tabular-nums text-xs text-[#4E5563]">
                      {dep.platform} · Berangkat {dep.departureTimeWib}
                    </p>
                  </div>
                </div>
                <span
                  className={`tabular-nums shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold ${
                    isUrgent
                      ? "bg-[#E7F5EE] text-[#156547]"
                      : "bg-[#ECEEF2] text-[#4E5563]"
                  }`}
                >
                  {dep.etaMinutes} mnt
                </span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
