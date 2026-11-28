import mongoose from "mongoose";
import { db } from "./db";
import { decimals, isoDate, round } from "./money";
import { Account, JournalEntry, Receipt } from "./models";

export function openingTargetId(journalId: string) {
  return `opening:${journalId}`;
}

export function parseOpeningTarget(id: string) {
  if (!id.startsWith("opening:")) return null;
  const journalId = id.slice("opening:".length);
  return mongoose.isValidObjectId(journalId) ? journalId : null;
}

export function isOpeningJournal(entry: { source?: string; memo?: string; lines?: { label?: string }[] }) {
  if (entry.source === "opening") return true;
  if (`${entry.memo || ""}`.toLowerCase().includes("opening")) return true;
  return (entry.lines || []).some((line) => `${line.label || ""}`.toLowerCase().includes("opening"));
}

type OpeningLine = {
  accountId?: unknown;
  partnerId?: unknown;
  debit?: number;
  credit?: number;
  amountCurrency?: number;
  currency?: string;
  rate?: number;
};

export function openingLineParts(kind: "receivable" | "payable", line: OpeningLine) {
  const lc = round(
    kind === "receivable" ? (line.debit || 0) - (line.credit || 0) : (line.credit || 0) - (line.debit || 0),
    3,
  );
  const currency = line.currency || "KWD";
  const rate = line.rate && line.rate > 0 ? line.rate : 1;
  const positive = kind === "receivable" ? (line.debit || 0) >= (line.credit || 0) : (line.credit || 0) >= (line.debit || 0);
  const fc = currency === "KWD" ? lc : round((positive ? 1 : -1) * (line.amountCurrency || 0), decimals(currency));
  return { lc, fc, currency, rate };
}

export async function openingTakenMap() {
  await db();
  const [receipts, accounts] = await Promise.all([
    Receipt.find({ status: "posted", "allocations.journalId": { $exists: true } }).select("lines allocations").lean(),
    Account.find({ $or: [{ code: { $in: ["11000", "21000"] } }, { subtype: { $in: ["receivable", "payable", "prepayment"] } }] })
      .select("_id code subtype")
      .lean(),
  ]);
  const accountOf = new Map(accounts.map((account) => [String(account._id), account]));
  const taken = new Map<string, { fc: number; lc: number }>();
  for (const receipt of receipts) {
    let partnerId = "";
    for (const line of receipt.lines || []) {
      const account = accountOf.get(String(line.accountId));
      if (!account || !line.partnerId) continue;
      if ((account.subtype === "payable" || account.subtype === "prepayment") && line.debit > 0) partnerId = String(line.partnerId);
      if ((account.subtype === "receivable" || account.code === "21000") && line.credit > 0) partnerId = String(line.partnerId);
    }
    if (!partnerId) continue;
    for (const alloc of receipt.allocations || []) {
      if (!alloc.journalId) continue;
      const key = `${String(alloc.journalId)}:${partnerId}`;
      const prev = taken.get(key) || { fc: 0, lc: 0 };
      prev.fc = round(prev.fc + (alloc.amount || 0), 3);
      prev.lc = round(prev.lc + (alloc.amountLc || 0), 3);
      taken.set(key, prev);
    }
  }
  return taken;
}

export async function openingAllocationRows(partnerId: string, side: "customer" | "supplier") {
  await db();
  if (!mongoose.isValidObjectId(partnerId)) return [];
  const kind = side === "customer" ? "receivable" : "payable";
  const code = kind === "receivable" ? "11000" : "20000";
  const account = await Account.findOne({ code }).select("_id").lean();
  if (!account) return [];
  const journals = await JournalEntry.find({
    source: { $in: ["manual", "opening"] },
    lines: { $elemMatch: { accountId: account._id, partnerId } },
  })
    .sort({ date: 1, ref: 1 })
    .lean();
  const opening = journals.filter((entry) => isOpeningJournal(entry));
  const taken = await openingTakenMap();
  const rows: { id: string; number: string; currency: string; rate: number; residual: number; residualLc: number; dueDate: string }[] = [];
  for (const entry of opening) {
    let fc = 0;
    let lc = 0;
    let currency = "KWD";
    let rate = 1;
    for (const line of entry.lines) {
      if (String(line.accountId) !== String(account._id) || String(line.partnerId) !== partnerId) continue;
      const part = openingLineParts(kind, line);
      currency = part.currency;
      rate = part.rate;
      fc = round(fc + part.fc, decimals(currency));
      lc = round(lc + part.lc, 3);
    }
    const used = taken.get(`${String(entry._id)}:${partnerId}`) || { fc: 0, lc: 0 };
    const residual = round(fc - used.fc, decimals(currency));
    const residualLc = round(lc - used.lc, 3);
    if (residual <= 10 ** -decimals(currency) / 2 || residualLc <= 0.0005) continue;
    rows.push({
      id: openingTargetId(String(entry._id)),
      number: opening.length > 1 ? `Opening balance · ${entry.ref}` : "Opening balance",
      currency,
      rate,
      residual,
      residualLc,
      dueDate: isoDate(entry.date),
    });
  }
  return rows;
}
