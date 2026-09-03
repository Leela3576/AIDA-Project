# app/routers/ai_analyst.py
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel

from app.database import get_db
from app.services.analytics_service import compute_analytics, get_latest_dataset_id
from app.services.ai_service import generate_insights
from app.services.ml_service import predict_next_month_revenue
from app.services.qa_service import answer_question

router = APIRouter()


class QuestionRequest(BaseModel):
    question: str


@router.get("/api/ai-analyst")
def get_ai_insights(dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)
    insights = generate_insights(analytics)
    return {"insights": insights}


@router.post("/api/ai-analyst/ask")
def ask_ai_analyst(payload: QuestionRequest, dataset_id: int = Query(None), db: Session = Depends(get_db)):
    target_id = dataset_id if dataset_id is not None else get_latest_dataset_id(db)
    analytics = compute_analytics(db, target_id)
    prediction = predict_next_month_revenue(db, target_id)
    answer = answer_question(payload.question, analytics, prediction)
    return {"question": payload.question, "answer": answer}