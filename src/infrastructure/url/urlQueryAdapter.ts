import type { RouteMode } from "@/domain/transit/types";
import { routeQuerySchema } from "@/infrastructure/validation/transitSchemas";

export interface RouteQueryParams {
  readonly asal?: string | undefined;
  readonly tujuan?: string | undefined;
  readonly mode?: RouteMode | undefined;
}

export function readRouteQuery(search: string): RouteQueryParams {
  const params = new URLSearchParams(search);
  const raw = {
    asal: params.get("asal") ?? undefined,
    tujuan: params.get("tujuan") ?? undefined,
    mode: params.get("mode") ?? undefined,
  };
  const parsed = routeQuerySchema.safeParse(raw);
  return parsed.success ? parsed.data : {};
}

export function syncRouteQueryToUrl(
  originId: string,
  destinationId: string,
  mode: RouteMode,
): void {
  if (typeof window === "undefined") return;
  const params = new URLSearchParams(window.location.search);
  params.set("asal", originId);
  params.set("tujuan", destinationId);
  params.set("mode", mode);
  const nextUrl = `${window.location.pathname}?${params.toString()}`;
  window.history.replaceState(null, "", nextUrl);
}
