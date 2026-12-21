import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { LintasApp } from "@/App";
import type { TransitNetworkRepository } from "@/domain/transit/ports";
import { FALLBACK_TRANSIT_NETWORK } from "@/infrastructure/network/fallbackTransitNetwork";
import { InMemoryWalletRepository } from "@/infrastructure/storage/localWalletRepository";

function createStaticNetworkRepo(): TransitNetworkRepository {
  return {
    async load() {
      return { network: FALLBACK_TRANSIT_NETWORK, source: "api" };
    },
  };
}

describe("LintasApp — End-to-End Commuter Integration Flows", () => {
  it("loads the network map, switches Fastest vs Cheapest, and buys a ticket into Pass QR", async () => {
    const user = userEvent.setup();
    render(
      <LintasApp
        networkRepo={createStaticNetworkRepo()}
        walletRepo={new InMemoryWalletRepository()}
      />,
    );

    expect(
      await screen.findByRole("heading", { name: /Perencana Rute Multi-Moda/i }),
    ).toBeInTheDocument();

    // Change destination to Manggarai so Tercepat vs Termurah differs cleanly
    const destSelect = screen.getByRole("combobox", {
      name: /Stasiun Tujuan/i,
    });
    await user.selectOptions(destSelect, "manggarai");

    const cheapestRadio = screen.getByRole("radio", { name: /Termurah/i });
    await user.click(cheapestRadio);
    expect(cheapestRadio).toHaveAttribute("aria-checked", "true");

    // Buy ticket for active route
    const buyBtn = screen.getByRole("button", {
      name: /Beli Tiket & Terbitkan Pass QR/i,
    });
    await user.click(buyBtn);

    // Lands on Tiket & Pass Tap-In view with Vector QR and reduced balance
    expect(
      await screen.findByRole("heading", {
        name: /Tiket & Pass Tap-In Digital/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByRole("img", { name: /Kode QR vektor/i })).toBeInTheDocument();

    // Open Top-Up modal and add Rp100.000
    await user.click(screen.getByRole("button", { name: /\+ Isi Saldo Kartu/i }));
    const dialog = screen.getByRole("dialog", {
      name: /Isi Saldo Kartu Lintas/i,
    });
    await user.click(
      within(dialog).getByRole("button", {
        name: /Tambahkan Rp100\.000 ke Saldo/i,
      }),
    );

    expect(
      screen.getByText(/Saldo Kartu Lintas bertambah Rp100\.000/i),
    ).toBeInTheDocument();
  });

  it("navigates to 6-Car Occupancy schedule and Operational Status board", async () => {
    const user = userEvent.setup();
    render(
      <LintasApp
        networkRepo={createStaticNetworkRepo()}
        walletRepo={new InMemoryWalletRepository()}
      />,
    );

    await screen.findByRole("heading", { name: /Perencana Rute Multi-Moda/i });

    await user.click(screen.getByRole("button", { name: /Jadwal & Gerbong/i }));
    expect(
      await screen.findByRole("heading", { name: /Kepadatan 6 Gerbong/i }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("progressbar")).toHaveLength(6);

    await user.click(screen.getByRole("button", { name: /Status Jalur/i }));
    expect(
      await screen.findByRole("heading", {
        name: /Status Operasional 4 Jaringan Rel/i,
      }),
    ).toBeInTheDocument();
    expect(screen.getByText(/MRT Jakarta Utara–Selatan/i)).toBeInTheDocument();
    expect(screen.getByText(/Kereta Cepat Jakarta–Bandung/i)).toBeInTheDocument();
  });
});
