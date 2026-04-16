"use client";

import { useEffect, useState } from "react";
import { StatsCharts } from "@/components/stats-charts";
import type { StatsPayload } from "@/lib/types";

export default function StatsPage() {
  const [data, setData] = useState<StatsPayload>({
    monthlySpending: [],
    scoreTrend: [],
    topRestaurants: []
  });

  useEffect(() => {
    fetch("/api/stats", { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d) setData(d as StatsPayload);
      });
  }, []);

  return (
    <div className="space-y-4">
      <header>
        <h1 className="text-2xl font-bold">统计看板</h1>
        <p className="text-sm text-neutral-600">月度消费、评分趋势、常去餐厅</p>
      </header>
      <StatsCharts data={data} />
    </div>
  );
}
