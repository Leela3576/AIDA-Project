# app/models/dataset.py
from sqlalchemy import Column, Integer, String, Float, DateTime
from sqlalchemy.sql import func
from app.database import Base


class Dataset(Base):
    __tablename__ = "datasets"

    id = Column(Integer, primary_key=True, index=True)
    filename = Column(String, nullable=False)
    rows = Column(Integer)
    columns = Column(Integer)
    quality_score = Column(Float)
    uploaded_at = Column(DateTime(timezone=True), server_default=func.now())