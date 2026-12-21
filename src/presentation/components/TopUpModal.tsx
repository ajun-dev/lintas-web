import { useEffect, useState } from "react";
import { ALLOWED_TOPUP_AMOUNTS, formatIdr } from "@/domain/transit/fareEngine";

interface TopUpModalProps {
  readonly isOpen: boolean;
  readonly currentBalanceIdr: number;
  readonly onClose: () => void;
  readonly onConfirmTopUp: (amountIdr: number) => {
    ok: boolean;
    errorMessage?: string;
  };
}

export function TopUpModal({
  isOpen,
  currentBalanceIdr,
  onClose,
  onConfirmTopUp,
}: TopUpModalProps) {
  const [selectedAmount, setSelectedAmount] = useState<number>(100_000);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = () => {
    const result = onConfirmTopUp(selectedAmount);
    if (!result.ok) {
      setErrorMsg(result.errorMessage ?? "Nominal tidak valid.");
      return;
    }
    setErrorMsg(null);
    onClose();
  };

  return (
    <div
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#111318]/40 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="topup-modal-title"
        className="w-full max-w-lg rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_16px_40px_-8px_rgba(17,19,24,0.18)]"
      >
        <div className="flex items-center justify-between gap-3">
          <h2 id="topup-modal-title" className="text-xl font-bold text-[#111318]">
            Isi Saldo Kartu Lintas
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal isi saldo"
            className="min-h-10 rounded-lg border border-[#E2E5EA] bg-[#F4F5F7] px-3 text-xs font-semibold text-[#4E5563] hover:text-[#111318]"
          >
            Tutup ✕
          </button>
        </div>

        <div className="mt-5 flex items-center justify-between rounded-xl bg-[#F4F5F7] px-4 py-3.5">
          <span className="text-sm text-[#4E5563]">Saldo Kartu Saat Ini</span>
          <span className="tabular-nums text-base font-bold text-[#111318]">
            {formatIdr(currentBalanceIdr)}
          </span>
        </div>

        <div className="mt-5">
          <p className="text-sm font-semibold text-[#111318]">
            Pilih Nominal Isi Saldo
          </p>
          <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {ALLOWED_TOPUP_AMOUNTS.map((amt) => {
              const active = amt === selectedAmount;
              return (
                <button
                  key={amt}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedAmount(amt);
                    setErrorMsg(null);
                  }}
                  className={`tabular-nums min-h-11 rounded-xl border px-3 py-2.5 text-sm font-semibold transition-colors ${
                    active
                      ? "border-[#0F4C81] bg-[#EBF3FA] text-[#0F4C81]"
                      : "border-[#E2E5EA] bg-[#F4F5F7] text-[#111318] hover:border-[#CBD2DB]"
                  }`}
                >
                  {formatIdr(amt)}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 rounded-xl bg-[#EBF3FA] px-4 py-3 text-xs leading-relaxed text-[#0F4C81]">
          Mode Simulasi Frontend · Saldo bertambah seketika secara lokal di browser Anda
          tanpa memproses transaksi uang asli.
        </p>

        {errorMsg && (
          <p role="alert" className="mt-3 text-xs font-semibold text-[#B91C1C]">
            {errorMsg}
          </p>
        )}

        <button
          type="button"
          onClick={handleSubmit}
          className="mt-5 min-h-11 w-full rounded-xl bg-[#0F4C81] px-5 py-3 text-sm font-semibold text-white hover:bg-[#0B3A63]"
        >
          Tambahkan {formatIdr(selectedAmount)} ke Saldo
        </button>
      </div>
    </div>
  );
}
