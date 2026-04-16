import { NextRequest, NextResponse } from "next/server";
import { setSession } from "@/lib/auth";
import { loginUser } from "@/lib/users";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const username = String(body.username ?? "");
  const password = String(body.password ?? "");

  const result = loginUser(username, password);
  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: 401 });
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
