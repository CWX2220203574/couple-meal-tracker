"use client";

import { useMemo, useState } from "react";
import { calcFinalScore } from "@/lib/score";
import type { MealRecord } from "@/lib/types";

type Props = {
  onSaved: (record: MealRecord) => void;
  role: "blue" | "pink";
};

export function MealRecordForm({ onSaved, role }: Props) {
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    mealDate: new Date().toISOString().slice(0, 10),
    restaurantName: "",
    address: "",
    amountTotal: "0",
    tasteScore: "4.5",
    environmentScore: "4.5",
    serviceScore: "4.5",
    note: ""
  });

  const myFinal = useMemo(
    () =>
      calcFinalScore(
        Number(form.tasteScore || 0),
        Number(form.environmentScore || 0),
        Number(form.serviceScore || 0)
      ),
    [form.tasteScore, form.environmentScore, form.serviceScore]
  );

  async function submit() {
    if (!form.restaurantName.trim()) return;
    setLoading(true);
    const res = await fetch("/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        amountTotal: Number(form.amountTotal),
        tasteScore: Number(form.tasteScore),
        environmentScore: Number(form.environmentScore),
        serviceScore: Number(form.serviceScore)
      })
    });
    setLoading(false);
    if (!res.ok) return;
    const data = (await res.json()) as MealRecord;
    onSaved(data);
    setForm((s) => ({ ...s, restaurantName: "", address: "", note: "" }));
  }

  return (
    <section className="card p-4">
      <h2 className="mb-3 text-lg font-semibold">新增记录</h2>
      <p className="mb-3 text-xs text-neutral-600">带 * 为必填，评分范围 0~5 分。</p>
      <div className="grid grid-cols-2 gap-3">
        <label className="space-y-1">
          <span className="text-xs text-neutral-700">* 用餐日期</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            type="date"
            value={form.mealDate}
            onChange={(e) => setForm((s) => ({ ...s, mealDate: e.target.value }))}
          />
        </label>
        <label className="space-y-1">
          <span className="text-xs text-neutral-700">* 餐厅名称</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            placeholder="例如：牛味香天（星光大道店）"
            value={form.restaurantName}
            onChange={(e) => setForm((s) => ({ ...s, restaurantName: e.target.value }))}
          />
        </label>
        <label className="col-span-2 space-y-1">
          <span className="text-xs text-neutral-700">用餐地点</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            placeholder="例如：鄞州区天童南路..."
            value={form.address}
            onChange={(e) => setForm((s) => ({ ...s, address: e.target.value }))}
          />
        </label>

        <label className="space-y-1">
          <span className="text-xs text-neutral-700">* 总价（元）</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            type="number"
            step="0.01"
            min="0"
            placeholder="例如：138"
            value={form.amountTotal}
            onChange={(e) => setForm((s) => ({ ...s, amountTotal: e.target.value }))}
          />
        </label>
        <div
          className={`col-span-2 card p-3 ${
            role === "blue" ? "border border-sky-100 bg-sky-50/60" : "border border-pink-100 bg-pink-50/60"
          }`}
        >
          <div className="mb-2 flex items-center justify-between">
            <h3 className={`font-semibold ${role === "blue" ? "text-sky-900" : "text-pink-900"}`}>
              {role === "blue" ? "蓝色（你）评分" : "粉红（你）评分"}
            </h3>
            <span className={`text-sm ${role === "blue" ? "text-sky-900" : "text-pink-900"}`}>我的综合分：{myFinal}</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <label className="space-y-1">
              <span className={`text-xs ${role === "blue" ? "text-sky-900" : "text-pink-900"}`}>口味</span>
              <input
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm ${
                  role === "blue" ? "border-sky-200" : "border-pink-200"
                }`}
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="0~5"
                value={form.tasteScore}
                onChange={(e) => setForm((s) => ({ ...s, tasteScore: e.target.value }))}
              />
            </label>
            <label className="space-y-1">
              <span className={`text-xs ${role === "blue" ? "text-sky-900" : "text-pink-900"}`}>环境</span>
              <input
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm ${
                  role === "blue" ? "border-sky-200" : "border-pink-200"
                }`}
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="0~5"
                value={form.environmentScore}
                onChange={(e) => setForm((s) => ({ ...s, environmentScore: e.target.value }))}
              />
            </label>
            <label className="space-y-1">
              <span className={`text-xs ${role === "blue" ? "text-sky-900" : "text-pink-900"}`}>服务</span>
              <input
                className={`w-full rounded-md border bg-white px-3 py-2 text-sm ${
                  role === "blue" ? "border-sky-200" : "border-pink-200"
                }`}
                type="number"
                min="0"
                max="5"
                step="0.1"
                placeholder="0~5"
                value={form.serviceScore}
                onChange={(e) => setForm((s) => ({ ...s, serviceScore: e.target.value }))}
              />
            </label>
          </div>
        </div>

        <div className="col-span-2 rounded-md bg-amber-50 px-3 py-2 text-xs text-amber-900">
          综合分规则：0.6*口味 + 0.2*环境 + 0.2*服务。你只需填写自己的评分，另一方用 TA 的账号填写。
        </div>

        <label className="col-span-2 space-y-1">
          <span className="text-xs text-neutral-700">备注（推荐菜/体验）</span>
          <input
            className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
            placeholder="例如：花生酱很香，牛吊龙口感好"
            value={form.note}
            onChange={(e) => setForm((s) => ({ ...s, note: e.target.value }))}
          />
        </label>
      </div>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm text-neutral-700">我的综合分：{myFinal}</span>
        <button className="primary-btn text-sm" disabled={loading} onClick={submit}>
          {loading ? "保存中..." : "保存"}
        </button>
      </div>
    </section>
  );
}
