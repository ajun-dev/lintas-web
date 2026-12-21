import { useMemo } from "react";
import type { QrMatrix } from "@/domain/transit/ports";
import { LocalQrMatrixAdapter } from "@/infrastructure/qr/qrMatrixAdapter";

const defaultQrAdapter = new LocalQrMatrixAdapter();

interface VectorQrSvgProps {
  readonly payload: string;
  readonly sizePx?: number;
  readonly label: string;
}

export function VectorQrSvg({ payload, sizePx = 104, label }: VectorQrSvgProps) {
  const matrix: QrMatrix = useMemo(() => defaultQrAdapter.generate(payload), [payload]);
  const quietZone = 2;
  const viewBoxSize = matrix.size + quietZone * 2;

  return (
    <svg
      width={sizePx}
      height={sizePx}
      viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
      role="img"
      aria-label={label}
      className="shrink-0 rounded-lg bg-white"
    >
      <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
      {matrix.cells.map((filled, idx) => {
        if (!filled) return null;
        const row = Math.floor(idx / matrix.size);
        const col = idx % matrix.size;
        return (
          <rect
            key={`${row}-${col}`}
            x={col + quietZone}
            y={row + quietZone}
            width={1}
            height={1}
            fill="#111318"
          />
        );
      })}
    </svg>
  );
}
