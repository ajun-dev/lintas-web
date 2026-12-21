import type { RailLineId } from "@/domain/transit/types";

const LINE_STYLE_MAP: Record<RailLineId, { bg: string; label: string }> = {
  MRT: { bg: "bg-[#0052A5] text-white", label: "MRT" },
  KRL: { bg: "bg-[#C81E1E] text-white", label: "KRL" },
  LRT: { bg: "bg-[#B45309] text-white", label: "LRT" },
  Whoosh: { bg: "bg-[#0F6E56] text-white", label: "WHOOSH" },
};

interface LineBadgeProps {
  readonly line: RailLineId;
  readonly compact?: boolean;
}

export function LineBadge({ line, compact = false }: LineBadgeProps) {
  const style = LINE_STYLE_MAP[line];
  return (
    <span
      className={`inline-flex items-center justify-center rounded-md font-semibold tracking-wide ${style.bg} ${
        compact ? "px-2 py-0.5 text-[11px]" : "px-2.5 py-1 text-xs"
      }`}
    >
      {style.label}
    </span>
  );
}
