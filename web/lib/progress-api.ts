import { apiUrl } from "@/lib/api";
import { withClientCache } from "@/lib/client-cache";

export interface ProgressSummary {
  total_attempts: number;
  correct_count: number;
  accuracy_pct: number;
  topics_tracked: number;
  last_practiced: number | null;
}

export interface TopicStat {
  topic: string;
  attempts: number;
  correct_count: number;
  accuracy_pct: number;
  last_practiced: number | null;
  enough_data: boolean;
}

export interface TopicTrendPoint {
  bucket: string;
  attempts: number;
  correct_count: number;
  accuracy_pct: number;
}

async function expectJson<T>(response: Response): Promise<T> {
  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }
  return response.json() as Promise<T>;
}

export async function getProgressSummary(
  options: { force?: boolean } = {},
): Promise<ProgressSummary> {
  return withClientCache(
    "progress:summary",
    async () => {
      const response = await fetch(apiUrl("/api/v1/progress/summary"), {
        cache: "no-store",
      });
      return expectJson<ProgressSummary>(response);
    },
    { force: options.force, ttlMs: 15_000 },
  );
}

export async function getTopicStats(
  options: { minAttempts?: number; force?: boolean } = {},
): Promise<TopicStat[]> {
  const minAttempts = options.minAttempts ?? 3;
  return withClientCache(
    `progress:topics:${minAttempts}`,
    async () => {
      const response = await fetch(
        apiUrl(`/api/v1/progress/topics?min_attempts=${minAttempts}`),
        { cache: "no-store" },
      );
      return expectJson<TopicStat[]>(response);
    },
    { force: options.force, ttlMs: 15_000 },
  );
}

export async function getTopicTrend(
  topic: string,
  options: { force?: boolean } = {},
): Promise<TopicTrendPoint[]> {
  return withClientCache(
    `progress:trend:${topic}`,
    async () => {
      const response = await fetch(
        apiUrl(`/api/v1/progress/topics/${encodeURIComponent(topic)}/trend`),
        { cache: "no-store" },
      );
      return expectJson<TopicTrendPoint[]>(response);
    },
    { force: options.force, ttlMs: 15_000 },
  );
}

export async function rateFlashcard(data: {
  session_id: string;
  card_id: string;
  front: string;
  back: string;
  concentration?: string;
  knew_it: boolean;
}): Promise<void> {
  const response = await fetch(apiUrl("/api/v1/progress/flashcards/rating"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, concentration: data.concentration || "" }),
  });
  await expectJson<{ recorded: boolean }>(response);
}
