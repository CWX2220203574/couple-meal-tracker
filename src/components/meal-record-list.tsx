"use client";

import type { MealRecord } from "@/lib/types";
import { useEffect, useMemo, useState } from "react";

type Props = {
  records: MealRecord[];
  role: "blue" | "pink";
  onDelete: (id: string) => Promise<void>;
  onUpdated: () => Promise<void>;
};

export function MealRecordList({ records, role, onDelete, onUpdated }: Props) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newNote, setNewNote] = useState("");
  const [scoreEditId, setScoreEditId] = useState<string | null>(null);
  const [scoreForm, setScoreForm] = useState({ tasteScore: "4.5", environmentScore: "4.5", serviceScore: "4.5" });
  const [activeMonth, setActiveMonth] = useState<string>("all");
  const [openMonths, setOpenMonths] = useState<Record<string, boolean>>({});

  async function saveEdit(id: string) {
    await fetch("/api/records", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, note: newNote })
    });
    setEditingId(null);
    setNewNote("");
    await onUpdated();
  }

  async function saveMyScore(id: string) {
    await fetch("/api/records", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id,
        action: "submit_my_score",
        tasteScore: Number(scoreForm.tasteScore),
        environmentScore: Number(scoreForm.environmentScore),
        serviceScore: Number(scoreForm.serviceScore)
      })
    });
    setScoreEditId(null);
    await onUpdated();
  }

  const pendingRecords = useMemo(
    () => records.filter((r) => (role === "blue" ? r.blueFinalScore == null : r.pinkFinalScore == null)),
    [records, role]
  );
  const grouped = useMemo(
    () =>
      records.reduce<Record<string, MealRecord[]>>((acc, record) => {
        const month = record.mealDate.slice(0, 7);
        if (!acc[month]) acc[month] = [];
        acc[month].push(record);
        return acc;
      }, {}),
    [records]
  );
  const months = useMemo(() => Object.keys(grouped).sort((a, b) => (a < b ? 1 : -1)), [grouped]);
  const monthsToRender = activeMonth === "all" ? months : months.filter((m) => m === activeMonth);
  const monthsKey = months.join("|");

  useEffect(() => {
    if (months.length === 0) return;
    setOpenMonths((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const m of months) {
        if (next[m] === undefined) {
          next[m] = m === months[0];
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [months, monthsKey]);

  if (!records.length) {
    return <section className="card p-4 text-sm text-neutral-600">还没有记录，先添加第一条吧。</section>;
  }

  return (
    <section className="space-y-4">
      {pendingRecords.length > 0 ? (
        <div className="card p-4">
          <h3 className="font-semibold text-amber-900">待你补评分（{pendingRecords.length}）</h3>
          <p className="mt-1 text-xs text-neutral-600">对方已经创建了记录，你补上自己的评分就完整了。</p>
          <div className="mt-2 space-y-2">
            {pendingRecords.slice(0, 5).map((record) => (
              <button
                key={`pending_${record.id}`}
                className="w-full rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-left text-sm"
                onClick={() => setScoreEditId(record.id)}
              >
                {record.mealDate} · {record.restaurantName}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div className="card p-3">
        <p className="mb-2 text-xs text-neutral-600">按月份检索</p>
        <div className="flex flex-wrap gap-2">
          <button
            className={`rounded-md border px-2 py-1 text-xs ${
              activeMonth === "all" ? "border-amber-300 bg-amber-100 text-amber-900" : "border-amber-200 bg-white"
            }`}
            onClick={() => setActiveMonth("all")}
          >
            全部
          </button>
          {months.map((month) => (
            <button
              key={`filter_${month}`}
              className={`rounded-md border px-2 py-1 text-xs ${
                activeMonth === month ? "border-amber-300 bg-amber-100 text-amber-900" : "border-amber-200 bg-white"
              }`}
              onClick={() => setActiveMonth(month)}
            >
              {month}（{grouped[month].length}）
            </button>
          ))}
        </div>
      </div>

      {monthsToRender.map((month) => (
        <div key={month} className="space-y-3">
          <button
            className="flex w-full items-center justify-between rounded-md bg-amber-50 px-3 py-2 text-left"
            onClick={() => setOpenMonths((prev) => ({ ...prev, [month]: !prev[month] }))}
          >
            <span className="text-base font-semibold text-neutral-700">{month}</span>
            <span className="text-xs text-neutral-600">
              {openMonths[month] ? "收起" : "展开"} · {grouped[month].length} 条
            </span>
          </button>
          {openMonths[month]
            ? grouped[month].map((record) => (
        <article key={record.id} className="card p-4">
          <div className="flex items-start justify-between">
            <div>
              <h3 className="font-semibold">{record.restaurantName}</h3>
              <p className="text-sm text-neutral-600">
                {record.mealDate}
                {record.createdBy ? <span className="ml-2">· 记录人：{record.createdBy}</span> : null}
              </p>
            </div>
            <div className="space-x-2">
              <button
                className="text-sm text-amber-700"
                onClick={() => {
                  setEditingId(record.id);
                  setNewNote(record.note ?? "");
                }}
              >
                编辑
              </button>
              <button className="text-sm text-red-500" onClick={() => onDelete(record.id)}>
                删除
              </button>
            </div>
          </div>
          <p className="mt-2 text-sm">实付：￥{record.amountTotal.toFixed(2)}</p>
          <div className="mt-2 grid grid-cols-2 gap-2 text-sm">
            <div className="rounded-md border border-sky-100 bg-sky-50/60 px-3 py-2">
              <p className="font-semibold text-sky-900">蓝色：{record.blueFinalScore ?? "未评分"}</p>
              <p className="text-sky-900/80">
                口味 {record.blueTasteScore ?? "-"} / 环境 {record.blueEnvironmentScore ?? "-"} / 服务{" "}
                {record.blueServiceScore ?? "-"}
              </p>
            </div>
            <div className="rounded-md border border-pink-100 bg-pink-50/60 px-3 py-2">
              <p className="font-semibold text-pink-900">粉红：{record.pinkFinalScore ?? "未评分"}</p>
              <p className="text-pink-900/80">
                口味 {record.pinkTasteScore ?? "-"} / 环境 {record.pinkEnvironmentScore ?? "-"} / 服务{" "}
                {record.pinkServiceScore ?? "-"}
              </p>
            </div>
          </div>
          <p className="mt-2 text-sm font-semibold text-amber-800">最终均分：{record.finalScore}</p>
          {record.note ? <p className="mt-1 text-sm text-neutral-700">{record.note}</p> : null}
          {scoreEditId === record.id ? (
            <div className="mt-2 space-y-2 rounded-md border border-amber-200 bg-amber-50 p-3">
              <p className="text-xs text-neutral-700">补充我的评分</p>
              <div className="grid grid-cols-3 gap-2">
                <input
                  className="rounded-md border border-amber-200 bg-white px-2 py-1 text-sm"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={scoreForm.tasteScore}
                  onChange={(e) => setScoreForm((s) => ({ ...s, tasteScore: e.target.value }))}
                />
                <input
                  className="rounded-md border border-amber-200 bg-white px-2 py-1 text-sm"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={scoreForm.environmentScore}
                  onChange={(e) => setScoreForm((s) => ({ ...s, environmentScore: e.target.value }))}
                />
                <input
                  className="rounded-md border border-amber-200 bg-white px-2 py-1 text-sm"
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  value={scoreForm.serviceScore}
                  onChange={(e) => setScoreForm((s) => ({ ...s, serviceScore: e.target.value }))}
                />
              </div>
              <div className="space-x-2">
                <button className="primary-btn text-sm" onClick={() => saveMyScore(record.id)}>
                  保存我的评分
                </button>
                <button className="text-sm text-neutral-500" onClick={() => setScoreEditId(null)}>
                  取消
                </button>
              </div>
            </div>
          ) : null}
          {editingId === record.id ? (
            <div className="mt-2 space-y-2">
              <input
                className="w-full rounded-md border border-amber-200 bg-white px-3 py-2 text-sm"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <div className="space-x-2">
                <button className="primary-btn text-sm" onClick={() => saveEdit(record.id)}>
                  保存备注
                </button>
                <button className="text-sm text-neutral-500" onClick={() => setEditingId(null)}>
                  取消
                </button>
              </div>
            </div>
          ) : null}
            </article>
              ))
            : null}
        </div>
      ))}
    </section>
  );
}
