import type { ProblemDetails, TransitNetwork, WalletState } from "./types";

export interface TransitNetworkLoadResult {
  readonly network: TransitNetwork;
  readonly source: "api" | "fallback";
  readonly warning?: ProblemDetails | undefined;
}

export interface TransitNetworkRepository {
  load(signal?: AbortSignal): Promise<TransitNetworkLoadResult>;
}

export interface TransitWalletRepository {
  read(): WalletState;
  write(state: WalletState): void;
}

export interface QrMatrix {
  readonly size: number;
  readonly cells: readonly boolean[];
}

export interface QrMatrixGenerator {
  generate(payload: string): QrMatrix;
}
