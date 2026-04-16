import { calcFinalScore } from "@/lib/score";
import { loadJsonFile, saveJsonFile } from "@/lib/persistence";
import type { MealRecord, StatsPayload } from "@/lib/types";

type RawRecord = MealRecord & { couponAmount?: number };

function normalizeRecord(raw: RawRecord): MealRecord {
  return {
    ...raw,
    amountTotal: Number(raw.amountTotal ?? 0),
    blueTasteScore: raw.blueTasteScore ?? null,
    blueEnvironmentScore: raw.blueEnvironmentScore ?? null,
    blueServiceScore: raw.blueServiceScore ?? null,
    blueFinalScore: raw.blueFinalScore ?? null,
    pinkTasteScore: raw.pinkTasteScore ?? null,
    pinkEnvironmentScore: raw.pinkEnvironmentScore ?? null,
    pinkServiceScore: raw.pinkServiceScore ?? null,
    pinkFinalScore: raw.pinkFinalScore ?? null
  };
}

const records: MealRecord[] = loadJsonFile<RawRecord[]>("records.json", []).map(normalizeRecord);

function persistRecords() {
  saveJsonFile("records.json", records);
}

type CreateRecordInput = Omit<
  MealRecord,
  "id" | "blueFinalScore" | "pinkFinalScore" | "finalScore" | "createdAt" | "updatedAt"
>;
type UpdateRecordInput = Partial<CreateRecordInput>;
type ScoreInput = { tasteScore: number; environmentScore: number; serviceScore: number };

function createId() {
  return `meal_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function calcMaybeFinal(taste: number | null, environment: number | null, service: number | null) {
  if (taste == null || environment == null || service == null) return null;
  return calcFinalScore(taste, environment, service);
}

function calcCombinedFinal(blue: number | null, pink: number | null) {
  if (blue == null && pink == null) return 0;
  if (blue == null) return pink ?? 0;
  if (pink == null) return blue;
  return Number(((blue + pink) / 2).toFixed(2));
}

export function listRecords() {
  return [...records].sort((a, b) => (a.mealDate < b.mealDate ? 1 : -1));
}

export function createRecord(input: CreateRecordInput) {
  const now = new Date().toISOString();
  const blueFinal = calcMaybeFinal(input.blueTasteScore, input.blueEnvironmentScore, input.blueServiceScore);
  const pinkFinal = calcMaybeFinal(input.pinkTasteScore, input.pinkEnvironmentScore, input.pinkServiceScore);
  const finalScore = calcCombinedFinal(blueFinal, pinkFinal);
  const record: MealRecord = {
    ...input,
    id: createId(),
    blueFinalScore: blueFinal,
    pinkFinalScore: pinkFinal,
    finalScore,
    createdAt: now,
    updatedAt: now
  };
  records.push(record);
  persistRecords();
  return record;
}

export function updateRecord(id: string, input: UpdateRecordInput) {
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const old = records[idx];
  const merged = { ...old, ...input };
  const blueFinal = calcMaybeFinal(merged.blueTasteScore, merged.blueEnvironmentScore, merged.blueServiceScore);
  const pinkFinal = calcMaybeFinal(merged.pinkTasteScore, merged.pinkEnvironmentScore, merged.pinkServiceScore);
  const finalScore = calcCombinedFinal(blueFinal, pinkFinal);
  const updated = {
    ...merged,
    blueFinalScore: blueFinal,
    pinkFinalScore: pinkFinal,
    finalScore,
    updatedAt: new Date().toISOString()
  };
  records[idx] = updated;
  persistRecords();
  return updated;
}

export function deleteRecord(id: string) {
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return false;
  records.splice(idx, 1);
  persistRecords();
  return true;
}

export function submitMyScore(id: string, role: "blue" | "pink", score: ScoreInput) {
  const idx = records.findIndex((r) => r.id === id);
  if (idx === -1) return null;
  const old = records[idx];
  const patch =
    role === "blue"
      ? {
          blueTasteScore: score.tasteScore,
          blueEnvironmentScore: score.environmentScore,
          blueServiceScore: score.serviceScore
        }
      : {
          pinkTasteScore: score.tasteScore,
          pinkEnvironmentScore: score.environmentScore,
          pinkServiceScore: score.serviceScore
        };
  return updateRecord(id, patch);
}

export function buildStats(data: MealRecord[] = records): StatsPayload {
  const byMonthSpend = new Map<string, number>();
  const byMonthScore = new Map<string, { sum: number; count: number }>();
  const byRestaurant = new Map<string, { count: number; scoreSum: number }>();

  for (const rec of data) {
    const month = rec.mealDate.slice(0, 7);
    byMonthSpend.set(month, (byMonthSpend.get(month) ?? 0) + rec.amountTotal);
    const prevScore = byMonthScore.get(month) ?? { sum: 0, count: 0 };
    byMonthScore.set(month, { sum: prevScore.sum + rec.finalScore, count: prevScore.count + 1 });
    const prevRes = byRestaurant.get(rec.restaurantName) ?? { count: 0, scoreSum: 0 };
    byRestaurant.set(rec.restaurantName, { count: prevRes.count + 1, scoreSum: prevRes.scoreSum + rec.finalScore });
  }

  const monthlySpending = [...byMonthSpend.entries()]
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([month, total]) => ({ month, total: Number(total.toFixed(2)) }));

  const scoreTrend = [...byMonthScore.entries()]
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([month, v]) => ({ month, score: Number((v.sum / Math.max(1, v.count)).toFixed(2)) }));

  const topRestaurants = [...byRestaurant.entries()]
    .map(([name, v]) => ({ name, count: v.count, avgScore: Number((v.scoreSum / v.count).toFixed(2)) }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  return { monthlySpending, scoreTrend, topRestaurants };
}
