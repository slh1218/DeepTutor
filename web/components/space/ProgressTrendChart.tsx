"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import type { TopicTrendPoint } from "@/lib/progress-api";

interface ProgressTrendChartProps {
  points: TopicTrendPoint[];
}

export default function ProgressTrendChart({ points }: ProgressTrendChartProps) {
  const { t } = useTranslation();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const chartRef = useRef<{ destroy: () => void } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function render() {
      if (!canvasRef.current) return;
      try {
        const ChartModule = await import("chart.js/auto");
        const Chart = ChartModule.default;

        if (chartRef.current) {
          chartRef.current.destroy();
          chartRef.current = null;
        }
        if (cancelled) return;

        chartRef.current = new Chart(canvasRef.current, {
          type: "line",
          data: {
            labels: points.map((p) => p.bucket),
            datasets: [
              {
                label: t("Accuracy %"),
                data: points.map((p) => p.accuracy_pct),
                borderColor: "#3b82f6",
                backgroundColor: "rgba(59, 130, 246, 0.12)",
                tension: 0.3,
                fill: true,
                pointRadius: 3,
              },
            ],
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
              y: { min: 0, max: 100, ticks: { callback: (v) => `${v}%` } },
            },
            plugins: { legend: { display: false } },
          },
        });
        setError(null);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : t("Failed to render chart"));
        }
      }
    }

    void render();

    return () => {
      cancelled = true;
      if (chartRef.current) {
        chartRef.current.destroy();
        chartRef.current = null;
      }
    };
  }, [points, t]);

  if (error) {
    return (
      <p className="py-6 text-center text-[12px] text-[var(--muted-foreground)]">
        {error}
      </p>
    );
  }

  return (
    <div className="h-[220px] w-full">
      <canvas ref={canvasRef} />
    </div>
  );
}
