import { describe, expect, it } from "vitest";
import {
  addTopUp,
  canAffordFare,
  deductFare,
  formatIdr,
  generateTicketCode,
} from "@/domain/transit/fareEngine";
import {
  classifyOccupancy,
  getRecommendedCarNumbers,
} from "@/domain/transit/occupancyEngine";
import { solveRoute } from "@/domain/transit/routeSolver";
import { FALLBACK_TRANSIT_NETWORK } from "@/infrastructure/network/fallbackTransitNetwork";

describe("Domain — Dijkstra Multi-Modal Route Solver", () => {
  it("computes direct MRT route from Lebak Bulus Grab to Dukuh Atas BNI", () => {
    const fastest = solveRoute(
      FALLBACK_TRANSIT_NETWORK,
      "lebak-bulus",
      "dukuh-atas",
      "tercepat",
    );
    expect(fastest).not.toBeNull();
    expect(fastest?.totalDurationMinutes).toBe(24);
    expect(fastest?.totalFareIdr).toBe(12_000);
    expect(fastest?.linesUsed).toEqual(["MRT"]);
    expect(fastest?.transferCount).toBe(0);
  });

  it("distinguishes cheaper KRL corridor vs faster MRT corridor for Lebak Bulus to Manggarai", () => {
    const fastest = solveRoute(
      FALLBACK_TRANSIT_NETWORK,
      "lebak-bulus",
      "manggarai",
      "tercepat",
    );
    const cheapest = solveRoute(
      FALLBACK_TRANSIT_NETWORK,
      "lebak-bulus",
      "manggarai",
      "termurah",
    );
    expect(fastest).not.toBeNull();
    expect(cheapest).not.toBeNull();
    if (!fastest || !cheapest) {
      throw new Error("Expected valid fastest and cheapest routes");
    }
    expect(cheapest.totalFareIdr).toBeLessThan(fastest.totalFareIdr);
    expect(fastest.totalDurationMinutes).toBeLessThanOrEqual(
      cheapest.totalDurationMinutes,
    );
  });

  it("computes multi-modal MRT + LRT + Whoosh route to Padalarang", () => {
    const route = solveRoute(
      FALLBACK_TRANSIT_NETWORK,
      "lebak-bulus",
      "padalarang",
      "tercepat",
    );
    expect(route).not.toBeNull();
    expect(route?.linesUsed).toContain("Whoosh");
    expect(route?.stationPath[0]).toBe("lebak-bulus");
    expect(route?.stationPath[route.stationPath.length - 1]).toBe("padalarang");
  });

  it("returns null when origin equals destination", () => {
    expect(
      solveRoute(FALLBACK_TRANSIT_NETWORK, "dukuh-atas", "dukuh-atas", "tercepat"),
    ).toBeNull();
  });
});

describe("Domain — Integer IDR Fare Engine", () => {
  it("formats IDR cleanly without fractional drift", () => {
    expect(formatIdr(142_500)).toBe("Rp142.500");
    expect(formatIdr(12_000)).toBe("Rp12.000");
  });

  it("deducts fare and validates insufficient balance", () => {
    expect(canAffordFare(150_000, 12_000)).toBe(true);
    expect(deductFare(150_000, 12_000)).toBe(138_000);
    expect(() => deductFare(5_000, 12_000)).toThrow();
  });

  it("validates top-up bounds and generates deterministic ticket code", () => {
    expect(addTopUp(100_000, 50_000)).toBe(150_000);
    expect(() => addTopUp(100_000, 5_000)).toThrow();
    expect(generateTicketCode("seed-1")).toMatch(/^#LN-2026-\d{4}$/);
  });
});

describe("Domain — 6-Car Occupancy Classifier", () => {
  it("classifies occupancy levels and recommends least crowded cars", () => {
    expect(classifyOccupancy(28)).toBe("lancar");
    expect(classifyOccupancy(60)).toBe("sedang");
    expect(classifyOccupancy(88)).toBe("padat");
    const rec = getRecommendedCarNumbers([
      { carNumber: 1, occupancyPercent: 88 },
      { carNumber: 2, occupancyPercent: 62 },
      { carNumber: 3, occupancyPercent: 28 },
      { carNumber: 4, occupancyPercent: 31 },
      { carNumber: 5, occupancyPercent: 56 },
      { carNumber: 6, occupancyPercent: 84 },
    ]);
    expect(rec).toEqual([3, 4]);
  });
});
