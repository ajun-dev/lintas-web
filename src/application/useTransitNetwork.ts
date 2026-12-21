import { useEffect, useState } from "react";
import type { TransitNetworkRepository } from "@/domain/transit/ports";
import type { ProblemDetails, TransitNetwork } from "@/domain/transit/types";

export interface UseTransitNetworkState {
  readonly network: TransitNetwork | null;
  readonly isLoading: boolean;
  readonly source: "api" | "fallback" | null;
  readonly warning: ProblemDetails | null;
}

export function useTransitNetwork(
  repository: TransitNetworkRepository,
): UseTransitNetworkState {
  const [state, setState] = useState<UseTransitNetworkState>({
    network: null,
    isLoading: true,
    source: null,
    warning: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    let mounted = true;

    repository
      .load(controller.signal)
      .then((result) => {
        if (!mounted) return;
        setState({
          network: result.network,
          isLoading: false,
          source: result.source,
          warning: result.warning ?? null,
        });
      })
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        if (!mounted) return;
        setState({
          network: null,
          isLoading: false,
          source: null,
          warning: {
            type: "https://lintas-web.vercel.app/problems/load-error",
            title: "Gagal memuat jaringan rel",
            status: 500,
            detail: "Terjadi kendala tak terduga saat memuat data peta.",
          },
        });
      });

    return () => {
      mounted = false;
      controller.abort();
    };
  }, [repository]);

  return state;
}
