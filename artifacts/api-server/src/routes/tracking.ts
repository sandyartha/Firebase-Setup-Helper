import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, trackingTable, logsTable, passwordAttemptsTable } from "@workspace/db";
import {
  CreateTrackingBody,
  GetTrackingParams,
  CollectTrackingDataParams,
  CollectTrackingDataBody,
  UpdateLocationParams,
  UpdateLocationBody,
  UnlockTrackingParams,
  UnlockTrackingBody,
} from "@workspace/api-zod";
import crypto from "crypto";
import bcrypt from "bcryptjs";

const router: IRouter = Router();

function generateId(): string {
  return crypto.randomBytes(8).toString("hex");
}

function generatePassword(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let result = "";
  const bytes = crypto.randomBytes(6);
  for (let i = 0; i < 6; i++) {
    result += chars[bytes[i] % chars.length];
  }
  return result;
}

router.post("/tracking", async (req, res): Promise<void> => {
  const parsed = CreateTrackingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const id = generateId();
  const plainPassword = generatePassword();
  const passwordHash = await bcrypt.hash(plainPassword, 10);

  req.log.info({ id }, "Creating tracking session");

  const [tracking] = await db
    .insert(trackingTable)
    .values({
      id,
      nomor_target: parsed.data.nomor_target,
      password: passwordHash,
    })
    .returning();

  res.status(201).json({
    id: tracking.id,
    nomor_target: tracking.nomor_target,
    password: plainPassword,
    created_at: tracking.created_at.toISOString(),
  });
});

router.get("/tracking/:id", async (req, res): Promise<void> => {
  const params = GetTrackingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [tracking] = await db
    .select()
    .from(trackingTable)
    .where(eq(trackingTable.id, params.data.id));

  if (!tracking) {
    res.status(404).json({ error: "Tracking not found" });
    return;
  }

  res.json({
    id: tracking.id,
    nomor_target: tracking.nomor_target,
    status_link: tracking.status_link,
    status_lokasi: tracking.status_lokasi,
    created_at: tracking.created_at.toISOString(),
    hit_count: tracking.hit_count,
  });
});

router.post("/tracking/:id/collect", async (req, res): Promise<void> => {
  const params = CollectTrackingDataParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = CollectTrackingDataBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tracking] = await db
    .select()
    .from(trackingTable)
    .where(eq(trackingTable.id, params.data.id));

  if (!tracking) {
    res.status(404).json({ error: "Tracking not found" });
    return;
  }

  const ipRaw = req.headers["x-forwarded-for"] ?? req.socket.remoteAddress ?? null;
  const ip = Array.isArray(ipRaw) ? ipRaw[0] : ipRaw ?? null;
  const ipClean = ip ? ip.split(",")[0].trim() : null;

  req.log.info({ id: params.data.id, ip: ipClean }, "Collecting tracking data");

  await db
    .update(trackingTable)
    .set({
      status_link: "sudah_dibuka",
      hit_count: tracking.hit_count + 1,
    })
    .where(eq(trackingTable.id, params.data.id));

  await db.insert(logsTable).values({
    tracking_id: params.data.id,
    ip_address: ipClean,
    user_agent: parsed.data.user_agent,
    waktu_klik: parsed.data.waktu_klik ?? null,
  });

  res.json({ success: true });
});

router.post("/tracking/:id/location", async (req, res): Promise<void> => {
  const params = UpdateLocationParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateLocationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tracking] = await db
    .select()
    .from(trackingTable)
    .where(eq(trackingTable.id, params.data.id));

  if (!tracking) {
    res.status(404).json({ error: "Tracking not found" });
    return;
  }

  req.log.info({ id: params.data.id, status: parsed.data.status_lokasi }, "Updating location");

  await db
    .update(trackingTable)
    .set({ status_lokasi: parsed.data.status_lokasi })
    .where(eq(trackingTable.id, params.data.id));

  if (parsed.data.latitude != null && parsed.data.longitude != null) {
    await db
      .update(logsTable)
      .set({
        latitude: parsed.data.latitude,
        longitude: parsed.data.longitude,
      })
      .where(eq(logsTable.tracking_id, params.data.id));
  }

  res.json({ success: true });
});

router.post("/tracking/:id/unlock", async (req, res): Promise<void> => {
  const params = UnlockTrackingParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UnlockTrackingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [tracking] = await db
    .select()
    .from(trackingTable)
    .where(eq(trackingTable.id, params.data.id));

  if (!tracking) {
    res.status(404).json({ error: "Tracking not found" });
    return;
  }

  const [attempt] = await db
    .select()
    .from(passwordAttemptsTable)
    .where(eq(passwordAttemptsTable.tracking_id, params.data.id));

  const currentCount = attempt?.attempt_count ?? 0;
  const MAX_ATTEMPTS = 5;

  if (currentCount >= MAX_ATTEMPTS) {
    res.status(403).json({ error: "Too many failed attempts. Access locked." });
    return;
  }

  const isMatch = await bcrypt.compare(parsed.data.password, tracking.password);

  if (!isMatch) {
    if (attempt) {
      await db
        .update(passwordAttemptsTable)
        .set({
          attempt_count: currentCount + 1,
          last_attempt: new Date(),
        })
        .where(eq(passwordAttemptsTable.tracking_id, params.data.id));
    } else {
      await db.insert(passwordAttemptsTable).values({
        tracking_id: params.data.id,
        attempt_count: 1,
        last_attempt: new Date(),
      });
    }

    const remaining = MAX_ATTEMPTS - (currentCount + 1);
    req.log.warn({ id: params.data.id, attempts: currentCount + 1 }, "Failed unlock attempt");
    res.status(401).json({ error: "Wrong password", attempts_remaining: remaining });
    return;
  }

  if (attempt) {
    await db
      .update(passwordAttemptsTable)
      .set({ attempt_count: 0 })
      .where(eq(passwordAttemptsTable.tracking_id, params.data.id));
  }

  const [log] = await db
    .select()
    .from(logsTable)
    .where(eq(logsTable.tracking_id, params.data.id))
    .orderBy(logsTable.created_at);

  req.log.info({ id: params.data.id }, "Unlock successful");

  res.json({
    id: tracking.id,
    nomor_target: tracking.nomor_target,
    status_link: tracking.status_link,
    status_lokasi: tracking.status_lokasi,
    created_at: tracking.created_at.toISOString(),
    hit_count: tracking.hit_count,
    ip_address: log?.ip_address ?? null,
    user_agent: log?.user_agent ?? null,
    latitude: log?.latitude ?? null,
    longitude: log?.longitude ?? null,
    waktu_klik: log?.waktu_klik ?? null,
  });
});

export default router;
