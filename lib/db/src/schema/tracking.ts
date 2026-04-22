import {
  pgTable,
  text,
  serial,
  timestamp,
  integer,
  doublePrecision,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const trackingTable = pgTable("tracking", {
  id: text("id").primaryKey(),
  nomor_target: text("nomor_target").notNull(),
  password: text("password").notNull(),
  status_link: text("status_link").notNull().default("belum_dibuka"),
  status_lokasi: text("status_lokasi").notNull().default("belum"),
  hit_count: integer("hit_count").notNull().default(0),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const logsTable = pgTable("logs", {
  id: serial("id").primaryKey(),
  tracking_id: text("tracking_id").notNull(),
  ip_address: text("ip_address"),
  user_agent: text("user_agent"),
  latitude: doublePrecision("latitude"),
  longitude: doublePrecision("longitude"),
  waktu_klik: text("waktu_klik"),
  created_at: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const passwordAttemptsTable = pgTable("password_attempts", {
  id: serial("id").primaryKey(),
  tracking_id: text("tracking_id").notNull(),
  attempt_count: integer("attempt_count").notNull().default(0),
  last_attempt: timestamp("last_attempt", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTrackingSchema = createInsertSchema(trackingTable).omit({
  hit_count: true,
  created_at: true,
  status_link: true,
  status_lokasi: true,
});
export type InsertTracking = z.infer<typeof insertTrackingSchema>;
export type Tracking = typeof trackingTable.$inferSelect;
export type Log = typeof logsTable.$inferSelect;
