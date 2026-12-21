import { useCallback, useState } from "react";
import {
  addTopUp,
  canAffordFare,
  deductFare,
  generateTicketCode,
} from "@/domain/transit/fareEngine";
import type { TransitWalletRepository } from "@/domain/transit/ports";
import type {
  ComputedRoute,
  RailLineId,
  Station,
  TicketRecord,
  WalletState,
} from "@/domain/transit/types";
import { topUpInputSchema } from "@/infrastructure/validation/transitSchemas";

function formatNowWib(): string {
  try {
    const formatter = new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZone: "Asia/Jakarta",
    });
    return `${formatter.format(new Date()).replace(".", ":")} WIB`;
  } catch {
    return "Hari ini · 08:15 WIB";
  }
}

export interface PurchaseResult {
  readonly ok: boolean;
  readonly ticket?: TicketRecord | undefined;
  readonly errorMessage?: string | undefined;
}

export interface UseTransitWalletResult {
  readonly wallet: WalletState;
  readonly activeTicket: TicketRecord | null;
  readonly purchaseTicket: (
    route: ComputedRoute,
    stationMap: ReadonlyMap<string, Station>,
  ) => PurchaseResult;
  readonly topUp: (amountIdr: number) => { ok: boolean; errorMessage?: string };
  readonly toggleFavoriteRoute: (
    origin: Station,
    destination: Station,
    primaryLine: RailLineId,
  ) => void;
  readonly toggleReminder: (reminderId: string) => void;
}

export function useTransitWallet(
  repository: TransitWalletRepository,
): UseTransitWalletResult {
  const [wallet, setWallet] = useState<WalletState>(() => repository.read());

  const persist = useCallback(
    (updater: (prev: WalletState) => WalletState) => {
      setWallet((prev) => {
        const next = updater(prev);
        repository.write(next);
        return next;
      });
    },
    [repository],
  );

  const purchaseTicket = useCallback(
    (
      route: ComputedRoute,
      stationMap: ReadonlyMap<string, Station>,
    ): PurchaseResult => {
      if (!canAffordFare(wallet.balanceIdr, route.totalFareIdr)) {
        return {
          ok: false,
          errorMessage:
            "Saldo Kartu Lintas belum cukup. Silakan isi saldo terlebih dahulu.",
        };
      }

      const originName = stationMap.get(route.originId)?.name ?? route.originId;
      const destName = stationMap.get(route.destinationId)?.name ?? route.destinationId;
      const primaryLine: RailLineId = route.linesUsed[0] ?? "MRT";
      const seed = `${route.originId}-${route.destinationId}-${wallet.tickets.length + 1}`;
      const newTicket: TicketRecord = {
        id: `tkt-${Date.now()}`,
        code: generateTicketCode(seed),
        originId: route.originId,
        originName,
        destinationId: route.destinationId,
        destinationName: destName,
        primaryLine,
        fareIdr: route.totalFareIdr,
        durationMinutes: route.totalDurationMinutes,
        purchasedAtWib: formatNowWib(),
        status: "aktif",
      };

      persist((prev) => ({
        ...prev,
        balanceIdr: deductFare(prev.balanceIdr, route.totalFareIdr),
        tickets: [
          newTicket,
          ...prev.tickets.map((t) => ({ ...t, status: "selesai" as const })),
        ],
      }));

      return { ok: true, ticket: newTicket };
    },
    [wallet.balanceIdr, wallet.tickets.length, persist],
  );

  const topUp = useCallback(
    (amountIdr: number) => {
      const parsed = topUpInputSchema.safeParse({ amountIdr });
      if (!parsed.success) {
        const firstMsg = parsed.error.issues[0]?.message ?? "Nominal tidak valid.";
        return { ok: false, errorMessage: firstMsg };
      }
      persist((prev) => ({
        ...prev,
        balanceIdr: addTopUp(prev.balanceIdr, parsed.data.amountIdr),
      }));
      return { ok: true };
    },
    [persist],
  );

  const toggleFavoriteRoute = useCallback(
    (origin: Station, destination: Station, primaryLine: RailLineId) => {
      persist((prev) => {
        const exists = prev.favorites.some(
          (f) => f.originId === origin.id && f.destinationId === destination.id,
        );
        if (exists) {
          return {
            ...prev,
            favorites: prev.favorites.filter(
              (f) => !(f.originId === origin.id && f.destinationId === destination.id),
            ),
          };
        }
        return {
          ...prev,
          favorites: [
            {
              id: `fav-${Date.now()}`,
              label: `${origin.name} → ${destination.name}`,
              originId: origin.id,
              destinationId: destination.id,
              primaryLine,
            },
            ...prev.favorites,
          ],
        };
      });
    },
    [persist],
  );

  const toggleReminder = useCallback(
    (reminderId: string) => {
      persist((prev) => ({
        ...prev,
        reminders: prev.reminders.map((r) =>
          r.id === reminderId ? { ...r, enabled: !r.enabled } : r,
        ),
      }));
    },
    [persist],
  );

  const activeTicket =
    wallet.tickets.find((t) => t.status === "aktif") ?? wallet.tickets[0] ?? null;

  return {
    wallet,
    activeTicket,
    purchaseTicket,
    topUp,
    toggleFavoriteRoute,
    toggleReminder,
  };
}
