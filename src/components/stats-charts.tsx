"use client";

import { useEffect, useRef } from "react";
import * as echarts from "echarts";
import type { StatsPayload } from "@/lib/types";

type Props = {
  data: StatsPayload;
};

export function StatsCharts({ data }: Props) {
  const spendRef = useRef<HTMLDivElement>(null);
  const scoreRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!spendRef.current || !scoreRef.current) return;
    const spendChart = echarts.init(spendRef.current);
    const scoreChart = echarts.init(scoreRef.current);

    spendChart.setOption({
      xAxis: { type: "category", data: data.monthlySpending.map((i) => i.month) },
      yAxis: { type: "value" },
      series: [{ data: data.monthlySpending.map((i) => i.total), type: "bar", smooth: true }]
    });

    scoreChart.setOption({
      xAxis: { type: "category", data: data.scoreTrend.map((i) => i.month) },
      yAxis: { type: "value", min: 0, max: 5 },
      series: [{ name: "总体评分", data: data.scoreTrend.map((i) => i.score), type: "line", smooth: true }]
    });

    return () => {
      spendChart.dispose();
      scoreChart.dispose();
    };
  }, [data]);

  return (
    <div className="space-y-4">
      <section className="card p-4">
        <h3 className="mb-2 font-semibold">月度消费</h3>
        <div ref={spendRef} className="h-56 w-full" />
      </section>
      <section className="card p-4">
        <h3 className="mb-2 font-semibold">评分趋势</h3>
        <div ref={scoreRef} className="h-56 w-full" />
      </section>
      <section className="card p-4">
        <h3 className="mb-2 font-semibold">餐厅 Top</h3>
        <div className="space-y-2 text-sm">
          {data.topRestaurants.map((r) => (
            <div key={r.name} className="flex items-center justify-between">
              <span>{r.name}</span>
              <span>
                {r.count} 次 / 均分 {r.avgScore}
              </span>
            </div>
          ))}
          {data.topRestaurants.length === 0 ? <p className="text-neutral-600">暂无数据</p> : null}
        </div>
      </section>
    </div>
  );
}
