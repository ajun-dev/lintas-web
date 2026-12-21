import { z } from "zod";

export const railLineIdSchema = z.enum(["MRT", "KRL", "LRT", "Whoosh"]);
export const routeModeSchema = z.enum(["tercepat", "termurah"]);

const lineInfoSchema = z.object({
  id: railLineIdSchema,
  name: z.string().min(1),
  shortName: z.string().min(1),
  corridor: z.string().min(1),
  color: z.string().min(4),
  status: z.enum(["normal", "congested", "disrupted"]),
  statusLabel: z.string().min(1),
  headwayMinutes: z.number().int().positive(),
  advisory: z.string().min(1),
});

const stationSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(2).max(5),
  name: z.string().min(1),
  lines: z.array(railLineIdSchema).min(1),
  isInterchange: z.boolean(),
  x: z.number(),
  y: z.number(),
  labelDx: z.number().optional(),
  labelDy: z.number().optional(),
  labelAnchor: z.enum(["start", "middle", "end"]).optional(),
  platformInfo: z.string().min(1),
});

const edgeSchema = z.object({
  from: z.string().min(1),
  to: z.string().min(1),
  line: railLineIdSchema,
  durationMinutes: z.number().int().positive(),
  fareIdr: z.number().int().nonnegative(),
  stops: z.number().int().nonnegative(),
  isTransfer: z.boolean().optional(),
  transferNote: z.string().optional(),
  platformHint: z.string().optional(),
});

const stationScheduleSchema = z.object({
  stationId: z.string().min(1),
  trainTitle: z.string().min(1),
  line: railLineIdSchema,
  platformNote: z.string().min(1),
  cars: z
    .array(
      z.object({
        carNumber: z.number().int().min(1).max(6),
        occupancyPercent: z.number().int().min(0).max(100),
      }),
    )
    .length(6),
  departures: z.array(
    z.object({
      id: z.string().min(1),
      line: railLineIdSchema,
      destination: z.string().min(1),
      platform: z.string().min(1),
      departureTimeWib: z.string().min(1),
      etaMinutes: z.number().int().nonnegative(),
    }),
  ),
});

export const transitNetworkSchema = z.object({
  version: z.string().min(1),
  updatedAtWib: z.string().min(1),
  lines: z.array(lineInfoSchema).min(1),
  stations: z.array(stationSchema).min(2),
  edges: z.array(edgeSchema).min(1),
  schedules: z.record(z.string(), stationScheduleSchema),
});

export const topUpInputSchema = z.object({
  amountIdr: z
    .number({ invalid_type_error: "Nominal isi saldo harus berupa angka." })
    .int("Nominal isi saldo harus bilangan bulat Rupiah.")
    .min(10_000, "Minimal isi saldo adalah Rp10.000.")
    .max(1_000_000, "Maksimal isi saldo per transaksi adalah Rp1.000.000."),
});

const ticketRecordSchema = z.object({
  id: z.string().min(1),
  code: z.string().min(1),
  originId: z.string().min(1),
  originName: z.string().min(1),
  destinationId: z.string().min(1),
  destinationName: z.string().min(1),
  primaryLine: railLineIdSchema,
  fareIdr: z.number().int().nonnegative(),
  durationMinutes: z.number().int().positive(),
  purchasedAtWib: z.string().min(1),
  status: z.enum(["aktif", "selesai"]),
});

const favoriteRouteSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
  originId: z.string().min(1),
  destinationId: z.string().min(1),
  primaryLine: railLineIdSchema,
});

const departureReminderSchema = z.object({
  id: z.string().min(1),
  timeWib: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  enabled: z.boolean(),
});

export const walletStateSchema = z.object({
  balanceIdr: z.number().int().nonnegative(),
  tickets: z.array(ticketRecordSchema),
  favorites: z.array(favoriteRouteSchema),
  reminders: z.array(departureReminderSchema),
});

export const routeQuerySchema = z.object({
  asal: z.string().min(1).optional(),
  tujuan: z.string().min(1).optional(),
  mode: routeModeSchema.optional(),
});
