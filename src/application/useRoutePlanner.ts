import { useCallback, useEffect, useMemo, useState } from "react";
import { solveRoute } from "@/domain/transit/routeSolver";
import type { ComputedRoute, RouteMode, TransitNetwork } from "@/domain/transit/types";
import {
  readRouteQuery,
  syncRouteQueryToUrl,
} from "@/infrastructure/url/urlQueryAdapter";

const DEFAULT_ORIGIN_ID = "lebak-bulus";
const DEFAULT_DESTINATION_ID = "dukuh-atas";

export interface UseRoutePlannerResult {
  readonly originId: string;
  readonly destinationId: string;
  readonly mode: RouteMode;
  readonly activeRoute: ComputedRoute | null;
  readonly fastestRoute: ComputedRoute | null;
  readonly cheapestRoute: ComputedRoute | null;
  readonly setOriginId: (id: string) => void;
  readonly setDestinationId: (id: string) => void;
  readonly setMode: (mode: RouteMode) => void;
  readonly swapStations: () => void;
  readonly applyRoutePair: (origin: string, destination: string) => void;
}

export function useRoutePlanner(network: TransitNetwork | null): UseRoutePlannerResult {
  const initialQuery = useMemo(
    () => readRouteQuery(typeof window !== "undefined" ? window.location.search : ""),
    [],
  );

  const [originId, setOriginId] = useState<string>(
    initialQuery.asal ?? DEFAULT_ORIGIN_ID,
  );
  const [destinationId, setDestinationId] = useState<string>(
    initialQuery.tujuan ?? DEFAULT_DESTINATION_ID,
  );
  const [mode, setMode] = useState<RouteMode>(initialQuery.mode ?? "tercepat");

  useEffect(() => {
    if (!network) return;
    const validIds = new Set(network.stations.map((s) => s.id));
    if (!validIds.has(originId)) setOriginId(DEFAULT_ORIGIN_ID);
    if (!validIds.has(destinationId)) setDestinationId(DEFAULT_DESTINATION_ID);
  }, [network, originId, destinationId]);

  useEffect(() => {
    syncRouteQueryToUrl(originId, destinationId, mode);
  }, [originId, destinationId, mode]);

  const fastestRoute = useMemo(
    () => (network ? solveRoute(network, originId, destinationId, "tercepat") : null),
    [network, originId, destinationId],
  );

  const cheapestRoute = useMemo(
    () => (network ? solveRoute(network, originId, destinationId, "termurah") : null),
    [network, originId, destinationId],
  );

  const activeRoute = mode === "tercepat" ? fastestRoute : cheapestRoute;

  const swapStations = useCallback(() => {
    setOriginId(destinationId);
    setDestinationId(originId);
  }, [originId, destinationId]);

  const applyRoutePair = useCallback((origin: string, destination: string) => {
    setOriginId(origin);
    setDestinationId(destination);
  }, []);

  return {
    originId,
    destinationId,
    mode,
    activeRoute,
    fastestRoute,
    cheapestRoute,
    setOriginId,
    setDestinationId,
    setMode,
    swapStations,
    applyRoutePair,
  };
}
