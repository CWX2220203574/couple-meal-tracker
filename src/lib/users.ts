import { randomUUID, scryptSync, timingSafeEqual } from "crypto";
import { loadJsonFile, saveJsonFile } from "@/lib/persistence";

type User = {
  id: string;
  username: string;
  passwordHash: string;
  spaceCode: string;
  role: "blue" | "pink";
  createdAt: string;
};

const users: User[] = loadJsonFile<User[]>("users.json", []);

function persistUsers() {
  saveJsonFile("users.json", users);
}

function hashPassword(password: string, salt?: string) {
  const realSalt = salt ?? randomUUID().replace(/-/g, "");
  const key = scryptSync(password, realSalt, 64).toString("hex");
  return `${realSalt}:${key}`;
}

function verifyPassword(password: string, passwordHash: string) {
  const [salt, key] = passwordHash.split(":");
  if (!salt || !key) return false;
  const hashed = scryptSync(password, salt, 64).toString("hex");
  return timingSafeEqual(Buffer.from(hashed), Buffer.from(key));
}

export function createUser(username: string, password: string, spaceCode: string, role: "blue" | "pink") {
  const normalized = username.trim().toLowerCase();
  const space = spaceCode.trim();
  if (!space) return { ok: false as const, error: "情侣空间码不能为空" };
  if (!normalized) return { ok: false as const, error: "用户名不能为空" };
  if (password.length < 6) return { ok: false as const, error: "密码至少 6 位" };
  if (users.some((u) => u.username === normalized)) {
    return { ok: false as const, error: "用户名已存在" };
  }
  if (users.some((u) => u.spaceCode === space && u.role === role)) {
    return { ok: false as const, error: `该空间的${role === "blue" ? "蓝色" : "粉红"}位已被占用` };
  }

  const user: User = {
    id: `u_${randomUUID()}`,
    username: normalized,
    passwordHash: hashPassword(password),
    spaceCode: space,
    role,
    createdAt: new Date().toISOString()
  };
  users.push(user);
  persistUsers();
  return { ok: true as const, user };
}

export function loginUser(username: string, password: string) {
  const normalized = username.trim().toLowerCase();
  const user = users.find((u) => u.username === normalized);
  if (!user) return { ok: false as const, error: "用户名或密码错误" };
  if (!verifyPassword(password, user.passwordHash)) {
    return { ok: false as const, error: "用户名或密码错误" };
  }
  return { ok: true as const, user };
}
