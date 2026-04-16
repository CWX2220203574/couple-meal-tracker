import { NextResponse } from "next/server";
import { buildStats, listRecords } from "@/lib/store";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const all = listRecords().filter((r) => r.spaceCode === session.spaceCode);
  if (all.length === 0) {
    return NextResponse.json({ monthlySpending: [], scoreTrend: [], topRestaurants: [] });
  }
  return NextResponse.json(buildStats(all));
}
