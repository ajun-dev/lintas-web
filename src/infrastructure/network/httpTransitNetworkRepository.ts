import type {
  TransitNetworkLoadResult,
  TransitNetworkRepository,
} from "@/domain/transit/ports";
import type { ProblemDetails } from "@/domain/transit/types";
import { transitNetworkSchema } from "@/infrastructure/validation/transitSchemas";
import { FALLBACK_TRANSIT_NETWORK } from "./fallbackTransitNetwork";

const DEFAULT_API_ENDPOINT = "/api/v1/transit-network.json";

function createProblemDetails(
  status: number,
  title: string,
  detail: string,
  instance: string,
): ProblemDetails {
  return {
    type: "https://lintas-web.vercel.app/problems/transit-network-unavailable",
    title,
    status,
    detail,
    instance,
  };
}

export class HttpTransitNetworkRepository implements TransitNetworkRepository {
  private readonly endpoint: string;

  constructor(endpoint = DEFAULT_API_ENDPOINT) {
    this.endpoint = endpoint;
  }

  async load(signal?: AbortSignal): Promise<TransitNetworkLoadResult> {
    try {
      const init: RequestInit = {
        headers: { Accept: "application/json" },
        ...(signal ? { signal } : {}),
      };
      const response = await fetch(this.endpoint, init);
      if (!response.ok) {
        return {
          network: FALLBACK_TRANSIT_NETWORK,
          source: "fallback",
          warning: createProblemDetails(
            response.status,
            "Data jaringan utama sedang tidak tersedia",
            `Endpoint mengembalikan status HTTP ${response.status}. Menampilkan salinan peta offline.`,
            this.endpoint,
          ),
        };
      }

      const rawJson: unknown = await response.json();
      const parsed = transitNetworkSchema.safeParse(rawJson);
      if (!parsed.success) {
        return {
          network: FALLBACK_TRANSIT_NETWORK,
          source: "fallback",
          warning: createProblemDetails(
            422,
            "Format data jaringan tidak valid",
            "Skema data rel gagal validasi Zod. Menggunakan salinan jaringan offline.",
            this.endpoint,
          ),
        };
      }

      return { network: parsed.data, source: "api" };
    } catch (error: unknown) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw error;
      }
      return {
        network: FALLBACK_TRANSIT_NETWORK,
        source: "fallback",
        warning: createProblemDetails(
          503,
          "Koneksi jaringan terputus",
          "Gagal memuat data jaringan terbaru. Aplikasi berjalan dengan peta cadangan lokal.",
          this.endpoint,
        ),
      };
    }
  }
}
