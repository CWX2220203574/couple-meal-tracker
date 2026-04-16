"use client";

import { useEffect, useState } from "react";
import { MealRecordForm } from "@/components/meal-record-form";
import { MealRecordList } from "@/components/meal-record-list";
import type { MealRecord, UserSession } from "@/lib/types";

export default function HomePage() {
  const [records, setRecords] = useState<MealRecord[]>([]);
  const [session, setSession] = useState<UserSession | null>(null);

  async function loadRecords() {
    const res = await fetch("/api/records", { cache: "no-store" });
    if (!res.ok) return;
    setRecords((await res.json()) as MealRecord[]);
  }

  async function deleteRecord(id: string) {
    await fetch(`/api/records?id=${id}`, { method: "DELETE" });
    await loadRecords();
  }

  useEffect(() => {
    loadRecords();
    fetch("/api/session")
      .then((r) => r.json())
      .then((d) => setSession((d.session ?? null) as UserSession | null));
  }, []);

  return (
    <div className="space-y-4 pb-4">
      <header className="px-1 pt-1">
        <h1 className="text-2xl font-bold">吃饭记录</h1>
        <p className="text-sm text-neutral-600">更方便地管理你们的每一次约饭</p>
      </header>
      <MealRecordForm
        role={session?.role ?? "blue"}
        onSaved={(newItem) => {
          setRecords((prev) => [newItem, ...prev]);
        }}
      />
      <MealRecordList records={records} role={session?.role ?? "blue"} onDelete={deleteRecord} onUpdated={loadRecords} />
    </div>
  );
}
