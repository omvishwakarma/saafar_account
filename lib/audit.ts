import { currentUser } from "./current-user";
import { db } from "./db";
import { AuditLog, Voucher } from "./models";

export async function recordAudit(entry: { username: string; name: string; summary: string; target?: string }) {
  try {
    await db();
    await AuditLog.create({
      at: new Date(),
      username: entry.username,
      name: entry.name,
      action: "change",
      summary: entry.summary,
      target: entry.target || "",
    });
  } catch (error) {
    console.error("audit", error);
  }
}

export async function auditChange(summary: string, target = "") {
  const user = await currentUser();
  if (!user) return;
  await recordAudit({ username: user.username, name: user.name, summary, target });
}

export async function listAudit(limit?: number) {
  await db();
  const query = AuditLog.find().sort({ at: -1 });
  if (limit) query.limit(limit);
  const rows = await query.lean();
  return rows.map((row) => ({
    id: String(row._id),
    at: row.at.toISOString(),
    username: row.username,
    name: row.name || row.username,
    summary: row.summary,
  }));
}

export async function actorsFor(ids: string[]) {
  const unique = [...new Set(ids.map(String).filter((id) => id && id !== "undefined"))];
  const names = new Map<string, string>();
  if (!unique.length) return names;
  await db();
  const rows = await AuditLog.find({ target: { $in: unique } }).sort({ at: -1 }).select("target name username at").lean();
  for (const row of rows) {
    const key = row.target || "";
    if (!key || names.has(key)) continue;
    const when = new Date(row.at).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kuwait" });
    names.set(key, `${row.name || row.username} · ${when}`);
  }
  return names;
}

export async function moveActors(moveIds: string[]) {
  const ids = [...new Set(moveIds.filter(Boolean))];
  if (!ids.length) return new Map<string, string>();
  await db();
  const vouchers = await Voucher.find({ $or: [{ invoiceId: { $in: ids } }, { billId: { $in: ids } }] }).select("invoiceId billId").lean();
  const names = await actorsFor([...ids, ...vouchers.map((row) => String(row._id))]);
  const byMove = new Map<string, string>();
  for (const id of ids) {
    const name = names.get(id);
    if (name) byMove.set(id, name);
  }
  for (const voucher of vouchers) {
    const name = names.get(String(voucher._id));
    if (!name) continue;
    if (voucher.invoiceId && !byMove.has(String(voucher.invoiceId))) byMove.set(String(voucher.invoiceId), name);
    if (voucher.billId && !byMove.has(String(voucher.billId))) byMove.set(String(voucher.billId), name);
  }
  return byMove;
}
