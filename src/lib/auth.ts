import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import type { UserSession } from "@/lib/types";

const COOKIE_KEY = "meal_user";

export async function getSession(): Promise<UserSession | null> {
  const cookieStore = await cookies();
  const raw = cookieStore.get(COOKIE_KEY)?.value;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<UserSession>;
    if (!parsed.userId || !parsed.username || !parsed.spaceCode || (parsed.role !== "blue" && parsed.role !== "pink")) {
      return null;
    }
    return parsed as UserSession;
  } catch {
    return null;
  }
}

export async function setSession(user: UserSession) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_KEY, JSON.stringify(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 30
  });
}

export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_KEY);
}

export function isAllowedOpenid(openid: string) {
  const allowed = (process.env.WECHAT_ALLOWED_OPENIDS ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return allowed.length === 0 || allowed.includes(openid);
}

export async function requireLogin() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
