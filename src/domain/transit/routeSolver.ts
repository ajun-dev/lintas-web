import type {
  ComputedRoute,
  RailEdge,
  RailLineId,
  RouteMode,
  RouteSegment,
  TransitNetwork,
} from "./types";

const LINE_TRANSFER_PENALTY_MINUTES = 4;
const CHEAPEST_DURATION_TIEBREAKER = 0.01;
const FASTEST_FARE_TIEBREAKER = 0.00001;

interface DirectedEdge {
  readonly from: string;
  readonly to: string;
  readonly line: RailLineId;
  readonly durationMinutes: number;
  readonly fareIdr: number;
  readonly stops: number;
  readonly isTransfer: boolean;
  readonly note: string;
}

interface SearchState {
  readonly key: string;
  readonly stationId: string;
  readonly line: RailLineId | null;
  readonly cost: number;
  readonly totalMinutes: number;
  readonly totalFare: number;
}

interface PrevStep {
  readonly prevKey: string;
  readonly edge: DirectedEdge;
  readonly addedTransferMinutes: number;
}

function addDirected(map: Map<string, DirectedEdge[]>, edge: DirectedEdge): void {
  const existing = map.get(edge.from);
  if (existing) existing.push(edge);
  else map.set(edge.from, [edge]);
}

function buildAdjacency(
  edges: readonly RailEdge[],
): Map<string, readonly DirectedEdge[]> {
  const map = new Map<string, DirectedEdge[]>();
  for (const edge of edges) {
    const base = {
      line: edge.line,
      durationMinutes: edge.durationMinutes,
      fareIdr: edge.fareIdr,
      stops: edge.stops,
      isTransfer: Boolean(edge.isTransfer),
      note: edge.transferNote ?? edge.platformHint ?? `Jalur ${edge.line}`,
    };
    addDirected(map, { ...base, from: edge.from, to: edge.to });
    addDirected(map, { ...base, from: edge.to, to: edge.from });
  }
  return map;
}

function calculateEdgeCost(
  edge: DirectedEdge,
  addedTransferMinutes: number,
  mode: RouteMode,
): number {
  const stepMinutes = edge.durationMinutes + addedTransferMinutes;
  if (mode === "tercepat") {
    return stepMinutes + edge.fareIdr * FASTEST_FARE_TIEBREAKER;
  }
  return edge.fareIdr + stepMinutes * CHEAPEST_DURATION_TIEBREAKER;
}

function runDijkstra(
  adj: Map<string, readonly DirectedEdge[]>,
  originId: string,
  destinationId: string,
  mode: RouteMode,
): { bestEnd: SearchState; prevMap: Map<string, PrevStep> } | null {
  const startKey = `${originId}|NONE`;
  const dist = new Map<string, number>([[startKey, 0]]);
  const prevMap = new Map<string, PrevStep>();
  const queue: SearchState[] = [
    {
      key: startKey,
      stationId: originId,
      line: null,
      cost: 0,
      totalMinutes: 0,
      totalFare: 0,
    },
  ];

  while (queue.length > 0) {
    queue.sort((a, b) => a.cost - b.cost);
    const cur = queue.shift();
    if (!cur || (dist.get(cur.key) ?? Infinity) < cur.cost) continue;
    if (cur.stationId === destinationId) return { bestEnd: cur, prevMap };

    for (const edge of adj.get(cur.stationId) ?? []) {
      const switching = cur.line !== null && cur.line !== edge.line && !edge.isTransfer;
      const transferMin = switching ? LINE_TRANSFER_PENALTY_MINUTES : 0;
      const nextKey = `${edge.to}|${edge.line}`;
      const nextCost = cur.cost + calculateEdgeCost(edge, transferMin, mode);
      if (nextCost < (dist.get(nextKey) ?? Infinity)) {
        dist.set(nextKey, nextCost);
        prevMap.set(nextKey, {
          prevKey: cur.key,
          edge,
          addedTransferMinutes: transferMin,
        });
        queue.push({
          key: nextKey,
          stationId: edge.to,
          line: edge.line,
          cost: nextCost,
          totalMinutes: cur.totalMinutes + edge.durationMinutes + transferMin,
          totalFare: cur.totalFare + edge.fareIdr,
        });
      }
    }
  }
  return null;
}

function reconstructSteps(
  endKey: string,
  prevMap: Map<string, PrevStep>,
): readonly PrevStep[] {
  const steps: PrevStep[] = [];
  let cursor = endKey;
  while (prevMap.has(cursor)) {
    const step = prevMap.get(cursor);
    if (!step) break;
    steps.push(step);
    cursor = step.prevKey;
  }
  steps.reverse();
  return steps;
}

function collapseToSegments(steps: readonly PrevStep[]): readonly RouteSegment[] {
  const segments: RouteSegment[] = [];
  for (const { edge, addedTransferMinutes } of steps) {
    const prev = segments[segments.length - 1];
    const canMerge =
      prev !== undefined &&
      !prev.isTransfer &&
      !edge.isTransfer &&
      prev.line === edge.line;
    if (canMerge) {
      segments[segments.length - 1] = {
        ...prev,
        toStationId: edge.to,
        stationIds: [...prev.stationIds, edge.to],
        durationMinutes:
          prev.durationMinutes + edge.durationMinutes + addedTransferMinutes,
        fareIdr: prev.fareIdr + edge.fareIdr,
        stops: prev.stops + edge.stops,
      };
    } else {
      segments.push({
        line: edge.line,
        fromStationId: edge.from,
        toStationId: edge.to,
        stationIds: [edge.from, edge.to],
        durationMinutes: edge.durationMinutes + addedTransferMinutes,
        fareIdr: edge.fareIdr,
        stops: edge.stops,
        isTransfer: edge.isTransfer,
        note: edge.note,
      });
    }
  }
  return segments;
}

function assembleRoute(
  originId: string,
  destinationId: string,
  mode: RouteMode,
  bestEnd: SearchState,
  segments: readonly RouteSegment[],
): ComputedRoute {
  const stationPath: string[] = [originId];
  const linesSet = new Set<RailLineId>();
  let totalStops = 0;

  for (const seg of segments) {
    if (!seg.isTransfer) linesSet.add(seg.line);
    totalStops += seg.stops;
    for (let i = 1; i < seg.stationIds.length; i += 1) {
      const stationId = seg.stationIds[i];
      if (stationId) stationPath.push(stationId);
    }
  }

  const rideSegments = segments.filter((seg) => !seg.isTransfer);
  return {
    mode,
    originId,
    destinationId,
    stationPath,
    segments,
    linesUsed: [...linesSet],
    totalDurationMinutes: bestEnd.totalMinutes,
    totalFareIdr: bestEnd.totalFare,
    transferCount: Math.max(0, rideSegments.length - 1),
    totalStops,
  };
}

export function solveRoute(
  network: TransitNetwork,
  originId: string,
  destinationId: string,
  mode: RouteMode,
): ComputedRoute | null {
  if (originId === destinationId) return null;
  const adj = buildAdjacency(network.edges);
  if (!adj.has(originId) || !adj.has(destinationId)) return null;

  const result = runDijkstra(adj, originId, destinationId, mode);
  if (!result) return null;

  const steps = reconstructSteps(result.bestEnd.key, result.prevMap);
  const segments = collapseToSegments(steps);
  return assembleRoute(originId, destinationId, mode, result.bestEnd, segments);
}
