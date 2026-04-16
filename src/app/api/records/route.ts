import { NextRequest, NextResponse } from "next/server";
import { createRecord, deleteRecord, listRecords, submitMyScore, updateRecord } from "@/lib/store";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return NextResponse.json(listRecords().filter((r) => r.spaceCode === session.spaceCode));
}

export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const taste = Number(body.tasteScore);
  const environment = Number(body.environmentScore);
  const service = Number(body.serviceScore);
  const blueScores =
    session.role === "blue"
      ? { blueTasteScore: taste, blueEnvironmentScore: environment, blueServiceScore: service }
      : { blueTasteScore: null, blueEnvironmentScore: null, blueServiceScore: null };
  const pinkScores =
    session.role === "pink"
      ? { pinkTasteScore: taste, pinkEnvironmentScore: environment, pinkServiceScore: service }
      : { pinkTasteScore: null, pinkEnvironmentScore: null, pinkServiceScore: null };

  const created = createRecord({
    spaceCode: session.spaceCode,
    mealDate: body.mealDate,
    restaurantName: body.restaurantName,
    address: body.address,
    amountTotal: body.amountTotal,
    ...blueScores,
    ...pinkScores,
    note: body.note,
    createdBy: session.username
  });
  return NextResponse.json(created);
}

export async function PATCH(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const body = await req.json();
  const id = body.id as string;
  let updated = null;
  if (body.action === "submit_my_score") {
    updated = submitMyScore(id, session.role, {
      tasteScore: Number(body.tasteScore),
      environmentScore: Number(body.environmentScore),
      serviceScore: Number(body.serviceScore)
    });
  } else {
    updated = updateRecord(id, { note: body.note });
  }
  if (!updated) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "missing_id" }, { status: 400 });
  const ok = deleteRecord(id);
  return NextResponse.json({ ok });
}
