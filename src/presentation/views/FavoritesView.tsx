import type {
  DepartureReminder,
  FavoriteRoute,
  Station,
  TransitNetwork,
} from "@/domain/transit/types";
import { LineBadge } from "@/presentation/components/LineBadge";

interface FavoritesViewProps {
  readonly network: TransitNetwork;
  readonly favorites: readonly FavoriteRoute[];
  readonly reminders: readonly DepartureReminder[];
  readonly onOpenRoute: (originId: string, destinationId: string) => void;
  readonly onToggleReminder: (id: string) => void;
  readonly onGoToPlanner: () => void;
}

export function FavoritesView({
  network,
  favorites,
  reminders,
  onOpenRoute,
  onToggleReminder,
  onGoToPlanner,
}: FavoritesViewProps) {
  const stationMap = new Map<string, Station>(network.stations.map((s) => [s.id, s]));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#111318]">
            Rute Favorit &amp; Pengingat Komuter
          </h1>
          <p className="mt-1 text-sm text-[#4E5563]">
            Akses satu klik ke rute harian Anda dan atur pengingat jadwal keberangkatan
            rutin.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoToPlanner}
          className="min-h-11 rounded-xl bg-[#0F4C81] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#0B3A63]"
        >
          + Tambah Rute dari Peta
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)] lg:col-span-7">
          <h2 className="text-lg font-semibold text-[#111318]">
            Rute Harian Tersimpan ({favorites.length})
          </h2>

          {favorites.length === 0 ? (
            <p className="mt-4 text-sm text-[#4E5563]">
              Belum ada rute tersimpan. Buka Perencana Rute untuk menambahkan stasiun
              favorit Anda.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {favorites.map((fav) => (
                <li
                  key={fav.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] p-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <LineBadge line={fav.primaryLine} compact />
                      <p className="text-sm font-semibold text-[#111318]">
                        {fav.label}
                      </p>
                    </div>
                    <p className="mt-1 text-xs text-[#4E5563]">
                      {stationMap.get(fav.originId)?.name ?? fav.originId} →{" "}
                      {stationMap.get(fav.destinationId)?.name ?? fav.destinationId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenRoute(fav.originId, fav.destinationId)}
                    className="min-h-11 rounded-xl border border-[#D6E6F5] bg-[#EBF3FA] px-4 py-2 text-xs font-semibold text-[#0F4C81] hover:bg-[#D6E6F5]"
                  >
                    Buka Rute →
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-[#E2E5EA] bg-white p-6 shadow-[0_1px_3px_rgba(17,19,24,0.04)] lg:col-span-5">
          <h2 className="text-lg font-semibold text-[#111318]">
            Pengingat Jadwal Komuter
          </h2>
          <p className="mt-1 text-xs text-[#4E5563]">
            Aktifkan pengingat keberangkatan agar Anda tiba di peron tepat waktu.
          </p>

          <ul className="mt-4 space-y-3">
            {reminders.map((rem) => (
              <li
                key={rem.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#E2E5EA] bg-[#F4F5F7] p-4"
              >
                <div>
                  <p className="tabular-nums text-sm font-semibold text-[#111318]">
                    {rem.timeWib} · {rem.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4E5563]">{rem.subtitle}</p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={rem.enabled}
                  aria-label={`Pengingat ${rem.title} pukul ${rem.timeWib}`}
                  onClick={() => onToggleReminder(rem.id)}
                  className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] ${
                    rem.enabled ? "bg-[#0F4C81]" : "bg-[#CBD2DB]"
                  }`}
                >
                  <span
                    className={`inline-block h-5 w-5 rounded-full bg-white transition-transform ${
                      rem.enabled ? "translate-x-6" : "translate-x-1"
                    }`}
                  />
                </button>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
