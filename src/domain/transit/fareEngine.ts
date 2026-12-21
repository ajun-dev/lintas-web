const MIN_TOPUP_IDR = 10_000;
const MAX_TOPUP_IDR = 1_000_000;
const CODE_MODULUS = 9_000;
const CODE_BASE = 1_000;

export const ALLOWED_TOPUP_AMOUNTS = [25_000, 50_000, 100_000, 200_000] as const;

export function formatIdr(amountIdr: number): string {
  const safeInteger = Math.round(amountIdr);
  const formatted = new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 0,
  }).format(Math.abs(safeInteger));
  return safeInteger < 0 ? `-Rp${formatted}` : `Rp${formatted}`;
}

export function canAffordFare(balanceIdr: number, fareIdr: number): boolean {
  return Number.isInteger(fareIdr) && fareIdr >= 0 && balanceIdr >= fareIdr;
}

export function deductFare(balanceIdr: number, fareIdr: number): number {
  if (!canAffordFare(balanceIdr, fareIdr)) {
    throw new Error("Saldo Kartu Lintas tidak mencukupi untuk tarif ini.");
  }
  return balanceIdr - fareIdr;
}

export function addTopUp(balanceIdr: number, amountIdr: number): number {
  if (
    !Number.isInteger(amountIdr) ||
    amountIdr < MIN_TOPUP_IDR ||
    amountIdr > MAX_TOPUP_IDR
  ) {
    throw new Error("Nominal isi saldo harus antara Rp10.000 hingga Rp1.000.000.");
  }
  return balanceIdr + amountIdr;
}

export function generateTicketCode(seedKey: string, year = 2026): string {
  let hash = 0;
  for (let i = 0; i < seedKey.length; i += 1) {
    hash = (hash * 31 + seedKey.charCodeAt(i)) >>> 0;
  }
  const suffix = CODE_BASE + (hash % CODE_MODULUS);
  return `#LN-${year}-${suffix}`;
}
