"use client";

import { useEffect, useState } from "react";
import type { UserSession } from "@/lib/types";

export default function ProfilePage() {
  const [session, setSession] = useState<UserSession | null>(null);

  async function refreshSession() {
    const res = await fetch("/api/session");
    const data = await res.json();
    setSession(data.session);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    await refreshSession();
  }

  useEffect(() => {
    refreshSession();
  }, []);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">我的</h1>
        <p className="text-sm text-neutral-600">账号信息与登录状态</p>
      </header>
      <section className="card space-y-3 p-4 text-sm">
        {session ? (
          <>
            <p>当前用户：{session.username}</p>
            <p className="text-neutral-600">用户ID: {session.userId}</p>
            <p className="text-neutral-600">
              空间码: {session.spaceCode} · 颜色位: {session.role === "blue" ? "蓝色" : "粉红"}
            </p>
            <button className="primary-btn" onClick={logout}>
              退出登录
            </button>
          </>
        ) : (
          <>
            <a className="primary-btn inline-block text-center" href="/login">
              去登录
            </a>
          </>
        )}
      </section>
    </div>
  );
}
