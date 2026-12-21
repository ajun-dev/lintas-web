import type { TransitNetwork } from "@/domain/transit/types";
import { LineBadge } from "@/presentation/components/LineBadge";

interface NetworkStatusViewProps {
  readonly network: TransitNetwork;
  readonly onGoToSchedule: () => void;
}

export function NetworkStatusView({ network, onGoToSchedule }: NetworkStatusViewProps) {
  const normalCount = network.lines.filter((l) => l.status === "normal").length;
  const alertCount = network.lines.length - normalCount;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">
            Status Operasional 4 Jaringan Rel
          </h1>
          <p className="mt-1 text-sm text-[#4E5563]">
            Pemantauan headway, kepadatan lintas, dan pengumuman operasional ·
            Diperbarui {network.updatedAtWib}
          </p>
        </div>
        <span
          className={`rounded-full px-4 py-2 text-xs font-semibold ${
            alertCount > 0
              ? "bg-[#FEF3C7] text-[#B45309]"
              : "bg-[#E7F5EE] text-[#156547]"
          }`}
        >
          {normalCount} Jaringan Normal
          {alertCount > 0 ? ` · ${alertCount} Antrean Padat` : ""}
        </span>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {network.lines.map((line) => {
          const isNormal = line.status === "normal";
          return (
            <article
              key={line.id}
              className="flex flex-col justify-between gap-4 rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <LineBadge line={line.id} />
                    <div>
                      <h2 className="text-base font-bold text-[#111318]">
                        {line.name}
                      </h2>
                      <p className="text-xs text-[#4E5563]">{line.corridor}</p>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
                      isNormal
                        ? "bg-[#E7F5EE] text-[#156547]"
                        : "bg-[#FEF3C7] text-[#B45309]"
                    }`}
                  >
                    {line.statusLabel}
                  </span>
                </div>

                <div className="rounded-xl bg-[#F4F5F7] px-4 py-2.5 text-sm">
                  <span className="font-semibold text-[#111318]">
                    Headway {line.headwayMinutes} menit
                  </span>
                  <span className="ml-2 text-xs text-[#4E5563]">
                    · Update {network.updatedAtWib}
                  </span>
                </div>

                <p className="text-sm leading-relaxed text-[#4E5563]">
                  {line.advisory}
                </p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={onGoToSchedule}
                  className="min-h-11 rounded-xl border border-[#CBD2DB] bg-white px-4 py-2 text-sm font-semibold text-[#111318] hover:bg-[#F4F5F7]"
                >
                  Lihat Jadwal &amp; Gerbong →
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
