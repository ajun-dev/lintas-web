import type { TransitWalletRepository } from "@/domain/transit/ports";
import type { WalletState } from "@/domain/transit/types";
import { walletStateSchema } from "@/infrastructure/validation/transitSchemas";

const STORAGE_KEY = "lintas_web_wallet_v1";

export const INITIAL_WALLET_STATE: WalletState = {
  balanceIdr: 150_000,
  tickets: [
    {
      id: "tkt-seed-1",
      code: "#LN-2026-4819",
      originId: "lebak-bulus",
      originName: "Lebak Bulus Grab",
      destinationId: "dukuh-atas",
      destinationName: "Dukuh Atas BNI",
      primaryLine: "MRT",
      fareIdr: 12_000,
      durationMinutes: 24,
      purchasedAtWib: "21 Des · 08:14 WIB",
      status: "aktif",
    },
    {
      id: "tkt-seed-2",
      code: "#LN-2026-4702",
      originId: "halim",
      originName: "Halim",
      destinationId: "padalarang",
      destinationName: "Padalarang",
      primaryLine: "Whoosh",
      fareIdr: 175_000,
      durationMinutes: 30,
      purchasedAtWib: "19 Des · 09:20 WIB",
      status: "selesai",
    },
    {
      id: "tkt-seed-3",
      code: "#LN-2026-4651",
      originId: "sudirman",
      originName: "Sudirman",
      destinationId: "bogor",
      destinationName: "Bogor",
      primaryLine: "KRL",
      fareIdr: 9_000,
      durationMinutes: 65,
      purchasedAtWib: "18 Des · 17:42 WIB",
      status: "selesai",
    },
  ],
  favorites: [
    {
      id: "fav-1",
      label: "Rumah → Kantor Sudirman",
      originId: "lebak-bulus",
      destinationId: "dukuh-atas",
      primaryLine: "MRT",
    },
    {
      id: "fav-2",
      label: "Kantor → Stasiun Halim",
      originId: "dukuh-atas",
      destinationId: "halim",
      primaryLine: "LRT",
    },
    {
      id: "fav-3",
      label: "Akhir Pekan → Bandung",
      originId: "halim",
      destinationId: "padalarang",
      primaryLine: "Whoosh",
    },
  ],
  reminders: [
    {
      id: "rem-1",
      timeWib: "07:30 WIB",
      title: "Berangkat Pagi",
      subtitle: "MRT Lebak Bulus Grab · Senin–Jumat",
      enabled: true,
    },
    {
      id: "rem-2",
      timeWib: "17:45 WIB",
      title: "Pulang Kantor",
      subtitle: "MRT Dukuh Atas BNI · Senin–Jumat",
      enabled: true,
    },
    {
      id: "rem-3",
      timeWib: "08:45 WIB",
      title: "Kereta Cepat Whoosh",
      subtitle: "Stasiun Halim · Sabtu",
      enabled: false,
    },
  ],
};

export class LocalStorageWalletRepository implements TransitWalletRepository {
  read(): WalletState {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return INITIAL_WALLET_STATE;
      const parsed = walletStateSchema.safeParse(JSON.parse(raw));
      return parsed.success ? parsed.data : INITIAL_WALLET_STATE;
    } catch {
      return INITIAL_WALLET_STATE;
    }
  }

  write(state: WalletState): void {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore private-mode storage quota errors gracefully
    }
  }
}

export class InMemoryWalletRepository implements TransitWalletRepository {
  private state: WalletState;

  constructor(initial: WalletState = INITIAL_WALLET_STATE) {
    this.state = initial;
  }

  read(): WalletState {
    return this.state;
  }

  write(state: WalletState): void {
    this.state = state;
  }
}
