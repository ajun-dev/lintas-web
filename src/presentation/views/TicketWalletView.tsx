import { formatIdr } from "@/domain/transit/fareEngine";
import type { TicketRecord, WalletState } from "@/domain/transit/types";
import { LineBadge } from "@/presentation/components/LineBadge";
import { VectorQrSvg } from "@/presentation/components/VectorQrSvg";

interface TicketWalletViewProps {
  readonly wallet: WalletState;
  readonly activeTicket: TicketRecord | null;
  readonly onOpenTopUp: () => void;
}

export function TicketWalletView({
  wallet,
  activeTicket,
  onOpenTopUp,
}: TicketWalletViewProps) {
  const totalSpent = wallet.tickets.reduce((sum, t) => sum + t.fareIdr, 0);
  const qrPayload = activeTicket
    ? `LINTAS|${activeTicket.code}|${activeTicket.originId}|${activeTicket.destinationId}|${activeTicket.fareIdr}`
    : `LINTAS|WALLET|${wallet.balanceIdr}`;

  return (
    <div className="space-y-6">
      <div className="no-print flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">
            Tiket &amp; Pass Tap-In Digital
          </h1>
          <p className="mt-1 text-sm text-[#4E5563]">
            Pindai QR vektor lokal di gerbang stasiun atau kelola simulasi saldo Kartu
            Lintas.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenTopUp}
          className="min-h-11 rounded-xl bg-[#0F4C81] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A63]"
        >
          + Isi Saldo Kartu
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Graphite Tap-In Pass Card + Actions */}
        <div className="space-y-4 lg:col-span-5">
          <section
            aria-label="Kartu Pass Tap-In QR Digital"
            className="print-ticket rounded-2xl bg-[#14171F] p-6 text-white"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold tracking-wider text-[#CBD2DB]">
                  KARTU LINTAS DIGITAL
                </p>
                <p className="mt-1 text-base font-semibold text-white">
                  {activeTicket
                    ? `${activeTicket.originName} → ${activeTicket.destinationName}`
                    : "Saldo Siap Dipakai"}
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-[#232836] px-3 py-1 text-[11px] font-semibold text-white">
                NFC / QR AKTIF
              </span>
            </div>

            <div className="mt-6 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs text-[#CBD2DB]">Saldo Tersedia</p>
                <p className="tabular-nums mt-0.5 text-3xl font-bold text-white">
                  {formatIdr(wallet.balanceIdr)}
                </p>
                <p className="tabular-nums mt-2 text-xs text-[#CBD2DB]">
                  {activeTicket
                    ? `Kode Tiket ${activeTicket.code}`
                    : "Belum ada tiket aktif"}
                </p>
              </div>
              <VectorQrSvg
                payload={qrPayload}
                sizePx={104}
                label={`Kode QR vektor untuk ${activeTicket ? activeTicket.code : "Kartu Lintas"}`}
              />
            </div>
          </section>

          <section className="no-print rounded-2xl border border-[#E2E5EA] bg-white p-5 shadow-[0_1px_3px_rgba(17,19,24,0.04)]">
            <h2 className="text-sm font-semibold text-[#111318]">
              Aksi Cepat Pass &amp; Tiket
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={onOpenTopUp}
                className="min-h-11 rounded-xl border border-[#D6E6F5] bg-[#EBF3FA] px-4 py-2 text-sm font-semibold text-[#0F4C81] hover:bg-[#D6E6F5]"
              >
                Isi Saldo
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="min-h-11 rounded-xl border border-[#CBD2DB] bg-white px-4 py-2 text-sm font-semibold text-[#111318] hover:bg-[#F4F5F7]"
              >
                Cetak Tiket
              </button>
            </div>
          </section>

          <section className="no-print rounded-2xl border border-[#E2E5EA] bg-white p-5">
            <h2 className="text-sm font-semibold text-[#111318]">
              Catatan Simulasi Dompet Lokal
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E5563]">
              Saldo, pembelian tiket, dan riwayat perjalanan tersimpan di browser Anda
              (localStorage). Demo frontend ini tidak memproses pembayaran uang asli
              atau kartu bank.
            </p>
          </section>
        </div>

        {/* Right: Active Ticket Metadata + History Table */}
        <div className="space-y-5 lg:col-span-7">
          {activeTicket && (
            <section className="grid grid-cols-2 gap-4 rounded-2xl border border-[#E2E5EA] bg-white p-5 sm:grid-cols-4">
              <div>
                <p className="text-xs text-[#4E5563]">Kode Tiket Aktif</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-[#111318]">
                  {activeTicket.code}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4E5563]">Rute Perjalanan</p>
                <p className="mt-1 text-sm font-semibold text-[#111318]">
                  {activeTicket.originName} → {activeTicket.destinationName}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4E5563]">Waktu Terbit</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-[#111318]">
                  {activeTicket.purchasedAtWib}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#4E5563]">Tarif Dibayar</p>
                <p className="tabular-nums mt-1 text-sm font-semibold text-[#111318]">
                  {formatIdr(activeTicket.fareIdr)}
                </p>
              </div>
            </section>
          )}

          <section
            aria-labelledby="history-heading"
            className="no-print rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 id="history-heading" className="text-lg font-semibold text-[#111318]">
                Riwayat Perjalanan
              </h2>
              <span className="tabular-nums text-xs font-semibold text-[#4E5563]">
                {wallet.tickets.length} perjalanan · Total {formatIdr(totalSpent)}
              </span>
            </div>

            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[540px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E2E5EA] bg-[#F4F5F7] text-xs font-semibold text-[#4E5563]">
                    <th className="rounded-l-lg px-3 py-2.5">Waktu (WIB)</th>
                    <th className="px-3 py-2.5">Rute Perjalanan</th>
                    <th className="px-3 py-2.5">Moda</th>
                    <th className="px-3 py-2.5">Tarif</th>
                    <th className="rounded-r-lg px-3 py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E5EA]">
                  {wallet.tickets.map((t) => (
                    <tr key={t.id}>
                      <td className="tabular-nums px-3 py-3 text-xs text-[#4E5563]">
                        {t.purchasedAtWib}
                      </td>
                      <td className="px-3 py-3 font-semibold text-[#111318]">
                        {t.originName} → {t.destinationName}
                      </td>
                      <td className="px-3 py-3">
                        <LineBadge line={t.primaryLine} compact />
                      </td>
                      <td className="tabular-nums px-3 py-3 font-semibold text-[#111318]">
                        {formatIdr(t.fareIdr)}
                      </td>
                      <td className="px-3 py-3">
                        <span
                          className={`text-xs font-semibold ${
                            t.status === "aktif" ? "text-[#0F4C81]" : "text-[#156547]"
                          }`}
                        >
                          {t.status === "aktif" ? "Aktif" : "Selesai"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
