import { useMemo, useState } from "react";
import { useRoutePlanner } from "@/application/useRoutePlanner";
import { useTransitNetwork } from "@/application/useTransitNetwork";
import { useTransitWallet } from "@/application/useTransitWallet";
import { formatIdr } from "@/domain/transit/fareEngine";
import type {
  TransitNetworkRepository,
  TransitWalletRepository,
} from "@/domain/transit/ports";
import type { ComputedRoute, Station } from "@/domain/transit/types";
import { HttpTransitNetworkRepository } from "@/infrastructure/network/httpTransitNetworkRepository";
import { LocalStorageWalletRepository } from "@/infrastructure/storage/localWalletRepository";
import { ErrorBoundary } from "@/presentation/components/ErrorBoundary";
import { TopNav, type ActiveViewTab } from "@/presentation/components/TopNav";
import { TopUpModal } from "@/presentation/components/TopUpModal";
import { FavoritesView } from "@/presentation/views/FavoritesView";
import { NetworkStatusView } from "@/presentation/views/NetworkStatusView";
import { RoutePlannerView } from "@/presentation/views/RoutePlannerView";
import { ScheduleOccupancyView } from "@/presentation/views/ScheduleOccupancyView";
import { TicketWalletView } from "@/presentation/views/TicketWalletView";

const defaultNetworkRepo = new HttpTransitNetworkRepository();
const defaultWalletRepo = new LocalStorageWalletRepository();

interface LintasAppProps {
  readonly networkRepo?: TransitNetworkRepository;
  readonly walletRepo?: TransitWalletRepository;
}

function LoadingSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Memuat peta jaringan kereta"
      className="grid grid-cols-1 gap-6 lg:grid-cols-12"
    >
      <div className="space-y-4 lg:col-span-4">
        <div className="h-72 animate-pulse rounded-2xl bg-[#E2E5EA]" />
        <div className="h-44 animate-pulse rounded-2xl bg-[#E2E5EA]" />
      </div>
      <div className="h-[520px] animate-pulse rounded-2xl bg-[#E2E5EA] lg:col-span-8" />
    </div>
  );
}

export function LintasApp({
  networkRepo = defaultNetworkRepo,
  walletRepo = defaultWalletRepo,
}: LintasAppProps) {
  const [activeTab, setActiveTab] = useState<ActiveViewTab>("rute");
  const [isTopUpOpen, setIsTopUpOpen] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const { network, isLoading, warning } = useTransitNetwork(networkRepo);
  const planner = useRoutePlanner(network);
  const walletApi = useTransitWallet(walletRepo);

  const stationMap = useMemo(
    () => new Map<string, Station>((network?.stations ?? []).map((s) => [s.id, s])),
    [network],
  );

  const handleBuyTicket = (route: ComputedRoute) => {
    const res = walletApi.purchaseTicket(route, stationMap);
    if (!res.ok) {
      setStatusNotice(res.errorMessage ?? "Saldo belum mencukupi.");
      setIsTopUpOpen(true);
      return;
    }
    setStatusNotice(
      `Tiket ${res.ticket?.code ?? ""} berhasil diterbitkan (${formatIdr(route.totalFareIdr)}). Pass QR siap dipakai di gerbang.`,
    );
    setActiveTab("tiket");
  };

  const handleTopUp = (amountIdr: number) => {
    const res = walletApi.topUp(amountIdr);
    if (res.ok) {
      setStatusNotice(`Saldo Kartu Lintas bertambah ${formatIdr(amountIdr)}.`);
    }
    return res;
  };

  const handleToggleFavorite = () => {
    const orig = stationMap.get(planner.originId);
    const dest = stationMap.get(planner.destinationId);
    if (!orig || !dest || !planner.activeRoute) return;
    walletApi.toggleFavoriteRoute(
      orig,
      dest,
      planner.activeRoute.linesUsed[0] ?? "MRT",
    );
  };

  return (
    <ErrorBoundary>
      <div className="flex min-h-screen flex-col bg-[#F4F5F7] text-[#111318]">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[#0F4C81] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white"
        >
          Lewati ke konten utama
        </a>

        <TopNav
          activeTab={activeTab}
          balanceIdr={walletApi.wallet.balanceIdr}
          onSelectTab={setActiveTab}
        />

        <main
          id="konten-utama"
          className="mx-auto w-full max-w-[1360px] flex-1 px-4 py-6 sm:px-6 lg:px-10"
        >
          {warning && (
            <div
              role="status"
              aria-live="polite"
              className="mb-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#FDE68A] bg-[#FEF3C7] px-4 py-3 text-xs font-medium text-[#B45309]"
            >
              <span>
                {warning.title}: {warning.detail}
              </span>
            </div>
          )}

          {statusNotice && (
            <div
              role="status"
              aria-live="polite"
              className="no-print mb-5 flex items-center justify-between gap-3 rounded-xl border border-[#D6E6F5] bg-[#EBF3FA] px-4 py-3 text-sm font-medium text-[#0F4C81]"
            >
              <span>{statusNotice}</span>
              <button
                type="button"
                onClick={() => setStatusNotice(null)}
                aria-label="Tutup pemberitahuan"
                className="rounded-md px-2 py-1 text-xs font-semibold hover:bg-[#D6E6F5]"
              >
                Tutup
              </button>
            </div>
          )}

          {isLoading || !network ? (
            <LoadingSkeleton />
          ) : (
            <>
              {activeTab === "rute" && (
                <RoutePlannerView
                  network={network}
                  originId={planner.originId}
                  destinationId={planner.destinationId}
                  mode={planner.mode}
                  activeRoute={planner.activeRoute}
                  fastestRoute={planner.fastestRoute}
                  cheapestRoute={planner.cheapestRoute}
                  balanceIdr={walletApi.wallet.balanceIdr}
                  favorites={walletApi.wallet.favorites}
                  onOriginChange={planner.setOriginId}
                  onDestinationChange={planner.setDestinationId}
                  onModeChange={planner.setMode}
                  onSwap={planner.swapStations}
                  onApplyFavorite={(o, d) => planner.applyRoutePair(o, d)}
                  onToggleFavorite={handleToggleFavorite}
                  onBuyTicket={handleBuyTicket}
                  onGoToPass={() => setActiveTab("tiket")}
                  onGoToSchedule={() => setActiveTab("jadwal")}
                  onGoToFavorites={() => setActiveTab("favorit")}
                />
              )}

              {activeTab === "jadwal" && <ScheduleOccupancyView network={network} />}

              {activeTab === "tiket" && (
                <TicketWalletView
                  wallet={walletApi.wallet}
                  activeTicket={walletApi.activeTicket}
                  onOpenTopUp={() => setIsTopUpOpen(true)}
                />
              )}

              {activeTab === "status" && (
                <NetworkStatusView
                  network={network}
                  onGoToSchedule={() => setActiveTab("jadwal")}
                />
              )}

              {activeTab === "favorit" && (
                <FavoritesView
                  network={network}
                  favorites={walletApi.wallet.favorites}
                  reminders={walletApi.wallet.reminders}
                  onOpenRoute={(o, d) => {
                    planner.applyRoutePair(o, d);
                    setActiveTab("rute");
                  }}
                  onToggleReminder={walletApi.toggleReminder}
                  onGoToPlanner={() => setActiveTab("rute")}
                />
              )}
            </>
          )}
        </main>

        <footer className="no-print border-t border-[#E2E5EA] bg-white py-4">
          <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-2 px-4 text-xs text-[#4E5563] sm:px-6 lg:px-10">
            <span>
              Lintas Web v1.0.0 · Simulasi Perencana Kereta Urban Indonesia (MRT · KRL ·
              LRT · Whoosh)
            </span>
            <span>Tarif &amp; jadwal simulasi · Waktu Indonesia Barat (WIB)</span>
          </div>
        </footer>

        <TopUpModal
          isOpen={isTopUpOpen}
          currentBalanceIdr={walletApi.wallet.balanceIdr}
          onClose={() => setIsTopUpOpen(false)}
          onConfirmTopUp={handleTopUp}
        />
      </div>
    </ErrorBoundary>
  );
}

export default LintasApp;
