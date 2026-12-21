import QRCode from "qrcode";
import type { QrMatrix, QrMatrixGenerator } from "@/domain/transit/ports";

export class LocalQrMatrixAdapter implements QrMatrixGenerator {
  generate(payload: string): QrMatrix {
    const safePayload = payload.trim() || "LINTAS-PASS";
    const qr = QRCode.create(safePayload, { errorCorrectionLevel: "M" });
    const size = qr.modules.size;
    const cells: boolean[] = [];

    for (let i = 0; i < size * size; i += 1) {
      cells.push(Boolean(qr.modules.data[i]));
    }

    return { size, cells };
  }
}
