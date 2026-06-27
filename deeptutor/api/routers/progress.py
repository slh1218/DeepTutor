"""
Progress / grade tracking API — aggregates quiz and flashcard performance
by topic (concentration) from notebook_entries.
"""

from __future__ import annotations

import logging

from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel

from deeptutor.services.session import get_sqlite_session_store

logger = logging.getLogger(__name__)

router = APIRouter()


class ProgressSummary(BaseModel):
    total_attempts: int
    correct_count: int
    accuracy_pct: float
    topics_tracked: int
    last_practiced: float | None = None


class TopicStat(BaseModel):
    topic: str
    attempts: int
    correct_count: int
    accuracy_pct: float
    last_practiced: float | None = None
    enough_data: bool


class TopicTrendPoint(BaseModel):
    bucket: str
    attempts: int
    correct_count: int
    accuracy_pct: float


class FlashcardRatingRequest(BaseModel):
    session_id: str
    card_id: str
    front: str
    back: str
    concentration: str = ""
    knew_it: bool


@router.get("/summary", response_model=ProgressSummary)
async def get_summary() -> ProgressSummary:
    store = get_sqlite_session_store()
    summary = await store.get_progress_summary()
    return ProgressSummary(**summary)


@router.get("/topics", response_model=list[TopicStat])
async def get_topics(
    min_attempts: int = Query(default=3, ge=0, le=50),
) -> list[TopicStat]:
    store = get_sqlite_session_store()
    topics = await store.list_topic_stats(min_attempts=min_attempts)
    return [TopicStat(**t) for t in topics]


@router.get("/topics/{topic}/trend", response_model=list[TopicTrendPoint])
async def get_topic_trend(topic: str) -> list[TopicTrendPoint]:
    store = get_sqlite_session_store()
    points = await store.get_topic_trend(topic, bucket="day")
    return [TopicTrendPoint(**p) for p in points]


@router.post("/flashcards/rating")
async def rate_flashcard(payload: FlashcardRatingRequest):
    store = get_sqlite_session_store()
    session = await store.get_session(payload.session_id)
    if session is None:
        session = await store.create_session(
            title="Flashcards", session_id=payload.session_id
        )
    item = {
        "question_id": f"flashcard:{payload.card_id}",
        "question": payload.front,
        "question_type": "flashcard",
        "options": {},
        "correct_answer": payload.back,
        "explanation": "",
        "difficulty": "",
        "user_answer": "known" if payload.knew_it else "unknown",
        "is_correct": payload.knew_it,
        "concentration": payload.concentration,
    }
    try:
        await store.upsert_notebook_entries(payload.session_id, [item])
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    return {"recorded": True, "card_id": payload.card_id, "knew_it": payload.knew_it}
