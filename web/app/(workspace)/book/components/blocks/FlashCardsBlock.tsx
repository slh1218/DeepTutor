"use client";

import { useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, RotateCcw, XCircle } from "lucide-react";
import type { Block } from "@/lib/book-types";
import { rateFlashcard } from "@/lib/progress-api";

interface Card {
  card_id?: string;
  front?: string;
  back?: string;
  hint?: string;
  concentration?: string;
}

export interface FlashCardsBlockProps {
  block: Block;
  bookId?: string;
}

export default function FlashCardsBlock({ block, bookId }: FlashCardsBlockProps) {
  const cards = (block.payload?.cards as Card[] | undefined) || [];
  const [idx, setIdx] = useState(0);
  const [showBack, setShowBack] = useState(false);
  const [rated, setRated] = useState<Record<string, boolean>>({});
  if (cards.length === 0) return null;
  const card = cards[Math.min(idx, cards.length - 1)] || {};
  const cardKey = card.card_id || String(idx);

  const goNext = () => {
    setShowBack(false);
    setIdx((i) => Math.min(cards.length - 1, i + 1));
  };

  const handleRate = (knewIt: boolean) => {
    setRated((r) => ({ ...r, [cardKey]: true }));
    if (bookId && card.card_id) {
      void rateFlashcard({
        session_id: `book:${bookId}`,
        card_id: card.card_id,
        front: card.front || "",
        back: card.back || "",
        concentration: card.concentration || "",
        knew_it: knewIt,
      }).catch(() => undefined);
    }
    if (idx < cards.length - 1) {
      goNext();
    }
  };

  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-4 shadow-sm">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[var(--primary)]">
          Flash Cards
        </span>
        <span className="text-xs text-[var(--muted-foreground)]">
          {idx + 1} / {cards.length}
        </span>
      </div>
      <button
        onClick={() => setShowBack((v) => !v)}
        className="mt-3 flex h-40 w-full flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--background)] px-6 text-center transition hover:border-[var(--primary)]/40"
      >
        <span className="text-[10px] uppercase tracking-wider text-[var(--muted-foreground)]">
          {showBack ? "Answer" : "Question"}
        </span>
        <span className="text-base font-medium text-[var(--foreground)]">
          {showBack ? card.back : card.front}
        </span>
        {!showBack && card.hint && (
          <span className="text-xs italic text-[var(--muted-foreground)]">
            Hint: {card.hint}
          </span>
        )}
      </button>
      {showBack && !rated[cardKey] && (
        <div className="mt-3 flex items-center justify-center gap-2">
          <button
            onClick={() => handleRate(false)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-rose-600 hover:border-rose-400/60 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-500/10"
          >
            <XCircle className="h-3.5 w-3.5" /> Still learning
          </button>
          <button
            onClick={() => handleRate(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border)] px-3 py-1.5 text-xs font-medium text-emerald-600 hover:border-emerald-400/60 hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-500/10"
          >
            <CheckCircle2 className="h-3.5 w-3.5" /> I knew it
          </button>
        </div>
      )}
      <div className="mt-3 flex items-center justify-between">
        <button
          onClick={() => {
            setShowBack(false);
            setIdx((i) => Math.max(0, i - 1));
          }}
          disabled={idx === 0}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-xs disabled:opacity-30"
        >
          <ChevronLeft className="h-3.5 w-3.5" /> Prev
        </button>
        <button
          onClick={() => setShowBack((v) => !v)}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-xs hover:border-[var(--primary)]/40 hover:text-[var(--primary)]"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Flip
        </button>
        <button
          onClick={goNext}
          disabled={idx >= cards.length - 1}
          className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] px-2 py-1 text-xs disabled:opacity-30"
        >
          Next <ChevronRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
