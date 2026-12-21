export type RailLineId = "MRT" | "KRL" | "LRT" | "Whoosh";

export type RouteMode = "tercepat" | "termurah";

export type LineStatusKind = "normal" | "congested" | "disrupted";

export type CrowdLevel = "lancar" | "sedang" | "padat";

export interface LineInfo {
  readonly id: RailLineId;
  readonly name: string;
  readonly shortName: string;
  readonly corridor: string;
  readonly color: string;
  readonly status: LineStatusKind;
  readonly statusLabel: string;
  readonly headwayMinutes: number;
  readonly advisory: string;
}

export interface Station {
  readonly id: string;
  readonly code: string;
  readonly name: string;
  readonly lines: readonly RailLineId[];
  readonly isInterchange: boolean;
  readonly x: number;
  readonly y: number;
  readonly labelDx?: number | undefined;
  readonly labelDy?: number | undefined;
  readonly labelAnchor?: "start" | "middle" | "end" | undefined;
  readonly platformInfo: string;
}

export interface RailEdge {
  readonly from: string;
  readonly to: string;
  readonly line: RailLineId;
  readonly durationMinutes: number;
  readonly fareIdr: number;
  readonly stops: number;
  readonly isTransfer?: boolean | undefined;
  readonly transferNote?: string | undefined;
  readonly platformHint?: string | undefined;
}

export interface CarOccupancy {
  readonly carNumber: number;
  readonly occupancyPercent: number;
}

export interface DepartureItem {
  readonly id: string;
  readonly line: RailLineId;
  readonly destination: string;
  readonly platform: string;
  readonly departureTimeWib: string;
  readonly etaMinutes: number;
}

export interface StationSchedule {
  readonly stationId: string;
  readonly trainTitle: string;
  readonly line: RailLineId;
  readonly platformNote: string;
  readonly cars: readonly CarOccupancy[];
  readonly departures: readonly DepartureItem[];
}

export interface TransitNetwork {
  readonly version: string;
  readonly updatedAtWib: string;
  readonly lines: readonly LineInfo[];
  readonly stations: readonly Station[];
  readonly edges: readonly RailEdge[];
  readonly schedules: Readonly<Record<string, StationSchedule>>;
}

export interface RouteSegment {
  readonly line: RailLineId;
  readonly fromStationId: string;
  readonly toStationId: string;
  readonly stationIds: readonly string[];
  readonly durationMinutes: number;
  readonly fareIdr: number;
  readonly stops: number;
  readonly isTransfer: boolean;
  readonly note: string;
}

export interface ComputedRoute {
  readonly mode: RouteMode;
  readonly originId: string;
  readonly destinationId: string;
  readonly stationPath: readonly string[];
  readonly segments: readonly RouteSegment[];
  readonly linesUsed: readonly RailLineId[];
  readonly totalDurationMinutes: number;
  readonly totalFareIdr: number;
  readonly transferCount: number;
  readonly totalStops: number;
}

export interface TicketRecord {
  readonly id: string;
  readonly code: string;
  readonly originId: string;
  readonly originName: string;
  readonly destinationId: string;
  readonly destinationName: string;
  readonly primaryLine: RailLineId;
  readonly fareIdr: number;
  readonly durationMinutes: number;
  readonly purchasedAtWib: string;
  readonly status: "aktif" | "selesai";
}

export interface FavoriteRoute {
  readonly id: string;
  readonly label: string;
  readonly originId: string;
  readonly destinationId: string;
  readonly primaryLine: RailLineId;
}

export interface DepartureReminder {
  readonly id: string;
  readonly timeWib: string;
  readonly title: string;
  readonly subtitle: string;
  readonly enabled: boolean;
}

export interface WalletState {
  readonly balanceIdr: number;
  readonly tickets: readonly TicketRecord[];
  readonly favorites: readonly FavoriteRoute[];
  readonly reminders: readonly DepartureReminder[];
}

export interface ProblemDetails {
  readonly type: string;
  readonly title: string;
  readonly status: number;
  readonly detail?: string | undefined;
  readonly instance?: string | undefined;
}
