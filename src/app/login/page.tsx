"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username, password })
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "登录失败");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-4 pt-10">
      <h1 className="text-2xl font-bold">登录</h1>
      <section className="card space-y-3 p-4">
        <p className="text-xs text-neutral-600">登录后会进入你注册时绑定的情侣空间。</p>
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">用户名</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="输入用户名"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">密码</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入密码"
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="primary-btn w-full" disabled={loading} onClick={submit}>
          {loading ? "登录中..." : "登录"}
        </button>
        <button className="w-full text-sm text-amber-800" onClick={() => router.push("/register")}>
          没有账号？去注册
        </button>
      </section>
    </div>
  );
}
