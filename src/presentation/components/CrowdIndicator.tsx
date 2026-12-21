import { getCrowdBarCount, getCrowdLabel } from "@/domain/transit/occupancyEngine";
import type { CrowdLevel } from "@/domain/transit/types";

const LEVEL_STYLES: Record<CrowdLevel, { pill: string; activeBar: string }> = {
  lancar: { pill: "bg-[#E7F5EE] text-[#156547]", activeBar: "bg-[#156547]" },
  sedang: { pill: "bg-[#FEF3C7] text-[#B45309]", activeBar: "bg-[#B45309]" },
  padat: { pill: "bg-[#FEECEE] text-[#B91C1C]", activeBar: "bg-[#B91C1C]" },
};

interface CrowdIndicatorProps {
  readonly level: CrowdLevel;
}

export function CrowdIndicator({ level }: CrowdIndicatorProps) {
  const bars = getCrowdBarCount(level);
  const label = getCrowdLabel(level);
  const styles = LEVEL_STYLES[level];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${styles.pill}`}
    >
      <span className="inline-flex items-end gap-0.5" aria-hidden="true">
        {[1, 2, 3].map((idx) => (
          <span
            key={idx}
            className={`w-[3px] rounded-xs ${
              idx <= bars ? styles.activeBar : "bg-[#CBD2DB]"
            }`}
            style={{ height: `${5 + idx * 3}px` }}
          />
        ))}
      </span>
      <span>{label}</span>
    </span>
  );
}
