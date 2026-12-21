import type { CarOccupancy, CrowdLevel } from "./types";

const LOW_CROWD_THRESHOLD = 40;
const HIGH_CROWD_THRESHOLD = 75;
const MAX_RECOMMENDED_CARS = 2;

export function classifyOccupancy(percent: number): CrowdLevel {
  if (percent <= LOW_CROWD_THRESHOLD) return "lancar";
  if (percent >= HIGH_CROWD_THRESHOLD) return "padat";
  return "sedang";
}

export function getCrowdLabel(level: CrowdLevel): string {
  switch (level) {
    case "lancar":
      return "Lancar";
    case "sedang":
      return "Sedang";
    case "padat":
      return "Padat";
  }
}

export function getCrowdBarCount(level: CrowdLevel): 1 | 2 | 3 {
  switch (level) {
    case "lancar":
      return 1;
    case "sedang":
      return 2;
    case "padat":
      return 3;
  }
}

export function getRecommendedCarNumbers(
  cars: readonly CarOccupancy[],
): readonly number[] {
  return [...cars]
    .sort((a, b) => a.occupancyPercent - b.occupancyPercent)
    .slice(0, MAX_RECOMMENDED_CARS)
    .map((car) => car.carNumber)
    .sort((a, b) => a - b);
}
