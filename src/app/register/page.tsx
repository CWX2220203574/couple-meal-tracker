"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RegisterPage() {
  const router = useRouter();
  const [spaceCode, setSpaceCode] = useState("");
  const [role, setRole] = useState<"blue" | "pink">("blue");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit() {
    if (password !== confirmPassword) {
      setError("两次密码不一致");
      return;
    }
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ spaceCode, role, username, password })
    });
    setLoading(false);
    if (!res.ok) {
      const data = await res.json();
      setError(data.error ?? "注册失败");
      return;
    }
    router.push("/");
    router.refresh();
  }

  return (
    <div className="space-y-4 pt-10">
      <h1 className="text-2xl font-bold">注册</h1>
      <section className="card space-y-3 p-4">
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">情侣空间码（两个人填同一个）</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            value={spaceCode}
            onChange={(e) => setSpaceCode(e.target.value)}
            placeholder="例如：cao-tang-2026"
          />
        </label>
        <div className="space-y-1">
          <span className="text-xs text-neutral-700">选择你的颜色位</span>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              className={`rounded-md border px-3 py-2 text-sm ${
                role === "blue" ? "border-sky-300 bg-sky-50 text-sky-900" : "border-amber-200 bg-white text-neutral-600"
              }`}
              onClick={() => setRole("blue")}
            >
              蓝色（我）
            </button>
            <button
              type="button"
              className={`rounded-md border px-3 py-2 text-sm ${
                role === "pink" ? "border-pink-300 bg-pink-50 text-pink-900" : "border-amber-200 bg-white text-neutral-600"
              }`}
              onClick={() => setRole("pink")}
            >
              粉红（TA）
            </button>
          </div>
        </div>
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">用户名</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="例如：caowenxue"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">密码（至少 6 位）</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="输入密码"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs text-neutral-700">确认密码</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            placeholder="再次输入密码"
          />
        </label>
        {error ? <p className="text-sm text-red-600">{error}</p> : null}
        <button className="primary-btn w-full" disabled={loading} onClick={submit}>
          {loading ? "注册中..." : "注册并登录"}
        </button>
        <button className="w-full text-sm text-amber-800" onClick={() => router.push("/login")}>
          已有账号？去登录
        </button>
      </section>
    </div>
  );
}
