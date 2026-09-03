# app/main.py
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import engine, Base
from app.models import dataset, sales_record, product, customer, user, audit_log

from app.routers import upload, dashboard, analytics, predictions, ai_analyst, recommendations, alerts, auth, users,logs,reports,ws

Base.metadata.create_all(bind=engine)

app = FastAPI(title="AIDA API")

import os
from dotenv import load_dotenv

load_dotenv()
ALLOWED_ORIGINS = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(upload.router)
app.include_router(dashboard.router)
app.include_router(analytics.router)
app.include_router(predictions.router)
app.include_router(ai_analyst.router)
app.include_router(recommendations.router)
app.include_router(alerts.router)
app.include_router(auth.router)
app.include_router(users.router)
app.include_router(logs.router)
app.include_router(reports.router)
app.include_router(ws.router)


@app.get("/")
def read_root():
    return {"message": "AIDA backend is running"}