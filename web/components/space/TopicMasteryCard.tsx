"use client";

import { useTranslation } from "react-i18next";
import type { TopicStat } from "@/lib/progress-api";

interface TopicMasteryCardProps {
  topic: TopicStat;
  active: boolean;
  onSelect: () => void;
}

function masteryColor(accuracyPct: number): string {
  if (accuracyPct >= 80) return "bg-green-500";
  if (accuracyPct >= 50) return "bg-amber-500";
  return "bg-red-500";
}

export default function TopicMasteryCard({
  topic,
  active,
  onSelect,
}: TopicMasteryCardProps) {
  const { t } = useTranslation();

  return (
    <button
      onClick={onSelect}
      className={`w-full rounded-xl border px-4 py-3 text-left transition-colors ${
        active
          ? "border-[var(--border)] bg-[var(--card)] shadow-sm ring-1 ring-[var(--border)]/80"
          : "border-[var(--border)]/60 bg-transparent hover:bg-[var(--muted)]/30"
      }`}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <span className="truncate text-[13px] font-medium text-[var(--foreground)]">
          {topic.topic}
        </span>
        <span className="shrink-0 text-[11px] text-[var(--muted-foreground)]">
          {topic.attempts} {t("attempts")}
        </span>
      </div>
      {topic.enough_data ? (
        <>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--muted)]">
            <div
              className={`h-full rounded-full ${masteryColor(topic.accuracy_pct)}`}
              style={{ width: `${Math.min(100, topic.accuracy_pct)}%` }}
            />
          </div>
          <div className="mt-1 text-[11px] text-[var(--muted-foreground)]">
            {topic.accuracy_pct}% {t("accuracy")}
          </div>
        </>
      ) : (
        <div className="text-[11px] text-[var(--muted-foreground)]">
          {t("Not enough data yet")}
        </div>
      )}
    </button>
  );
}
