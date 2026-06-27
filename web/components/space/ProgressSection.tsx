"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  Target,
  TrendingUp,
} from "lucide-react";
import SpaceSectionHeader from "@/components/space/SpaceSectionHeader";
import TopicMasteryCard from "@/components/space/TopicMasteryCard";
import ProgressTrendChart from "@/components/space/ProgressTrendChart";
import { useProgressStats } from "@/hooks/useProgressStats";
import { getTopicTrend, type TopicTrendPoint } from "@/lib/progress-api";
import { listNotebookEntries, type NotebookEntry } from "@/lib/notebook-api";

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Target;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--border)] bg-[var(--card)] px-4 py-3">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--muted)] text-[var(--foreground)]">
        <Icon size={15} strokeWidth={1.6} />
      </span>
      <div>
        <div className="text-[16px] font-semibold leading-tight text-[var(--foreground)]">
          {value}
        </div>
        <div className="text-[11px] text-[var(--muted-foreground)]">{label}</div>
      </div>
    </div>
  );
}

export default function ProgressSection() {
  const { t } = useTranslation();
  const { summary, topics, loading, error, refresh } = useProgressStats();
  const [selectedTopic, setSelectedTopic] = useState<string | null>(null);
  const [trend, setTrend] = useState<TopicTrendPoint[]>([]);
  const [trendLoading, setTrendLoading] = useState(false);
  const [recent, setRecent] = useState<NotebookEntry[]>([]);

  useEffect(() => {
    if (topics.length > 0 && !selectedTopic) {
      setSelectedTopic(topics[0].topic);
    }
  }, [topics, selectedTopic]);

  useEffect(() => {
    if (!selectedTopic) return;
    let cancelled = false;
    setTrendLoading(true);
    void getTopicTrend(selectedTopic)
      .then((points) => {
        if (!cancelled) setTrend(points);
      })
      .finally(() => {
        if (!cancelled) setTrendLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedTopic]);

  useEffect(() => {
    void listNotebookEntries({ limit: 8 })
      .then((res) => setRecent(res.items))
      .catch(() => undefined);
  }, []);

  const handleSelectTopic = useCallback((topic: string) => {
    setSelectedTopic(topic);
  }, []);

  return (
    <div className="space-y-6">
      <SpaceSectionHeader
        icon={TrendingUp}
        title={t("Progress")}
        description={t(
          "Track quiz and flashcard accuracy by topic over time, so you can see what's mastered and what needs more review.",
        )}
        action={
          <button
            onClick={() => void refresh(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)]/50 px-3 py-1.5 text-[12px] font-medium text-[var(--muted-foreground)] transition-colors hover:border-[var(--border)] hover:text-[var(--foreground)]"
          >
            {t("Refresh")}
          </button>
        }
      />

      {loading ? (
        <div className="flex min-h-[320px] items-center justify-center">
          <Loader2 className="h-5 w-5 animate-spin text-[var(--muted-foreground)]" />
        </div>
      ) : error ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-red-300 text-center dark:border-red-900">
          <div className="mb-3 rounded-xl bg-red-50 p-2.5 text-red-500 dark:bg-red-950/30">
            <AlertTriangle size={18} />
          </div>
          <p className="text-[14px] font-medium text-[var(--foreground)]">
            {t("Failed to load progress")}
          </p>
          <p className="mt-1.5 max-w-xs text-[13px] text-[var(--muted-foreground)]">
            {error}
          </p>
          <button
            onClick={() => void refresh(true)}
            className="mt-3 rounded-lg bg-[var(--primary)] px-4 py-1.5 text-[12px] font-medium text-white"
          >
            {t("Retry")}
          </button>
        </div>
      ) : !summary || summary.total_attempts === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border)] text-center">
          <div className="mb-3 rounded-xl bg-[var(--muted)] p-2.5 text-[var(--muted-foreground)]">
            <TrendingUp size={18} />
          </div>
          <p className="text-[14px] font-medium text-[var(--foreground)]">
            {t("No progress yet")}
          </p>
          <p className="mt-1.5 max-w-xs text-[13px] text-[var(--muted-foreground)]">
            {t("Take a quiz or review flashcards and your accuracy will show up here.")}
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <StatCard
              icon={CheckCircle2}
              label={t("Overall accuracy")}
              value={`${summary.accuracy_pct}%`}
            />
            <StatCard
              icon={Target}
              label={t("Questions answered")}
              value={String(summary.total_attempts)}
            />
            <StatCard
              icon={TrendingUp}
              label={t("Topics tracked")}
              value={String(summary.topics_tracked)}
            />
          </div>

          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[280px_1fr]">
            <div className="space-y-2">
              <h2 className="text-[12px] font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                {t("Topic Mastery")}
              </h2>
              <div className="space-y-2">
                {topics.map((topic) => (
                  <TopicMasteryCard
                    key={topic.topic}
                    topic={topic}
                    active={selectedTopic === topic.topic}
                    onSelect={() => handleSelectTopic(topic.topic)}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--card)] p-4">
              <h2 className="mb-3 text-[12px] font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                {selectedTopic
                  ? t("Accuracy trend: {{topic}}", { topic: selectedTopic })
                  : t("Accuracy trend")}
              </h2>
              {trendLoading ? (
                <div className="flex h-[220px] items-center justify-center">
                  <Loader2 className="h-4 w-4 animate-spin text-[var(--muted-foreground)]" />
                </div>
              ) : trend.length === 0 ? (
                <div className="flex h-[220px] items-center justify-center text-[12px] text-[var(--muted-foreground)]">
                  {t("Not enough data for a trend yet.")}
                </div>
              ) : (
                <ProgressTrendChart points={trend} />
              )}
            </div>
          </div>

          {recent.length > 0 && (
            <div>
              <h2 className="mb-2 text-[12px] font-medium uppercase tracking-wide text-[var(--muted-foreground)]">
                {t("Recent Activity")}
              </h2>
              <ul className="divide-y divide-[var(--border)]/60 rounded-xl border border-[var(--border)] bg-[var(--card)]">
                {recent.map((item) => (
                  <li
                    key={item.id}
                    className="flex items-center justify-between gap-3 px-4 py-2.5 text-[13px]"
                  >
                    <span className="min-w-0 flex-1 truncate text-[var(--foreground)]">
                      {item.question}
                    </span>
                    <span
                      className={`shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        item.is_correct
                          ? "bg-green-100 text-green-700 dark:bg-green-950/30 dark:text-green-400"
                          : "bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400"
                      }`}
                    >
                      {item.is_correct ? t("Correct") : t("Incorrect")}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}
