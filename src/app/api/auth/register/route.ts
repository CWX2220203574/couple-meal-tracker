import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/auth";
import { createUser } from "@/lib/users";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const username = String(body.username ?? "");
  const password = String(body.password ?? "");
  const spaceCode = String(body.spaceCode ?? "");
  const role = (body.role === "pink" ? "pink" : "blue") as "blue" | "pink";

  const result = createUser(username, password, spaceCode, role);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 400 });
  }

  await setSession({
    userId: result.user.id,
    username: result.user.username,
    spaceCode: result.user.spaceCode,
    role: result.user.role,
    nickname: result.user.username
  });
  return NextResponse.json({ ok: true });
}
