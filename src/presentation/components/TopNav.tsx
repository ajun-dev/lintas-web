import { formatIdr } from "@/domain/transit/fareEngine";

export type ActiveViewTab = "rute" | "jadwal" | "tiket" | "status" | "favorit";

interface NavItem {
  readonly id: ActiveViewTab;
  readonly label: string;
}

const NAV_ITEMS: readonly NavItem[] = [
  { id: "rute", label: "Perencana Rute" },
  { id: "jadwal", label: "Jadwal & Gerbong" },
  { id: "tiket", label: "Tiket & Saldo" },
  { id: "status", label: "Status Jalur" },
  { id: "favorit", label: "Rute Favorit" },
];

interface TopNavProps {
  readonly activeTab: ActiveViewTab;
  readonly balanceIdr: number;
  readonly onSelectTab: (tab: ActiveViewTab) => void;
}

export function TopNav({ activeTab, balanceIdr, onSelectTab }: TopNavProps) {
  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E2E5EA] bg-white">
      <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-10">
        <button
          type="button"
          onClick={() => onSelectTab("rute")}
          className="flex min-h-11 items-center gap-2.5 rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81]"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 28 28"
            fill="none"
            aria-hidden="true"
          >
            <rect width="28" height="28" rx="7" fill="#0F4C81" />
            <path
              d="M6 19H16.5C19.5 19 21.5 17 21.5 14C21.5 11 19.5 9 16.5 9H11"
              stroke="#FFFFFF"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
            <circle cx="9.5" cy="9" r="2.2" fill="#FFFFFF" />
            <circle cx="7.5" cy="19" r="2.2" fill="#93C5FD" />
          </svg>
          <span className="font-semibold text-lg tracking-tight text-[#111318]">
            Lintas
          </span>
          <span className="rounded-md bg-[#ECEEF2] px-2 py-0.5 text-[11px] font-semibold tracking-wider text-[#4E5563]">
            WEB
          </span>
        </button>

        <nav
          aria-label="Navigasi utama Lintas Web"
          className="no-scrollbar order-3 flex w-full items-center gap-1 overflow-x-auto pb-1 sm:pb-0 lg:order-2 lg:w-auto"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => onSelectTab(item.id)}
                className={`min-h-11 shrink-0 rounded-lg px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F4C81] ${
                  isActive
                    ? "bg-[#EBF3FA] font-semibold text-[#0F4C81]"
                    : "font-medium text-[#4E5563] hover:bg-[#F4F5F7] hover:text-[#111318]"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        <button
          type="button"
          onClick={() => onSelectTab("tiket")}
          aria-label={`Buka dompet Kartu Lintas, saldo saat ini ${formatIdr(balanceIdr)}`}
          className="order-2 flex min-h-11 items-center gap-2 rounded-full border border-[#E2E5EA] bg-[#F4F5F7] px-3.5 py-1.5 text-sm hover:border-[#CBD2DB] lg:order-3"
        >
          <span className="text-xs text-[#4E5563]">Saldo</span>
          <span className="tabular-nums font-semibold text-[#111318]">
            {formatIdr(balanceIdr)}
          </span>
        </button>
      </div>
    </header>
  );
}
