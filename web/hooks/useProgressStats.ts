"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getProgressSummary,
  getTopicStats,
  type ProgressSummary,
  type TopicStat,
} from "@/lib/progress-api";

export function useProgressStats() {
  const [summary, setSummary] = useState<ProgressSummary | null>(null);
  const [topics, setTopics] = useState<TopicStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async (force = false) => {
    setError(null);
    try {
      const [summaryRes, topicsRes] = await Promise.all([
        getProgressSummary({ force }),
        getTopicStats({ force }),
      ]);
      setSummary(summaryRes);
      setTopics(topicsRes);
    } catch (err) {
      setError(String(err instanceof Error ? err.message : err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { summary, topics, loading, error, refresh };
}
