import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json({ error: "disabled_in_production" }, { status: 403 });
  }
  const body = await req.json();
  const username = String(body.username ?? "");
  if (!username) {
    return NextResponse.json({ error: "missing_username" }, { status: 400 });
  }
  const spaceCode = String(body.spaceCode ?? "dev-space");
  const role = (body.role === "pink" ? "pink" : "blue") as "blue" | "pink";
  await setSession({ userId: `dev_${username}`, username, spaceCode, role, nickname: body.nickname ?? username });
  return NextResponse.json({ ok: true });
}
