# app/models/sales_record.py
from sqlalchemy import Column, Integer, String, Float, Date, ForeignKey
from app.database import Base


class SalesRecord(Base):
    __tablename__ = "sales_records"

    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    date = Column(Date, nullable=True)
    product = Column(String, nullable=True)
    category = Column(String, nullable=True)
    region = Column(String, nullable=True)
    quantity = Column(Float, nullable=True)
    price = Column(Float, nullable=True)
    cost = Column(Float, nullable=True)       # optional — enables Profit Analysis
    customer = Column(String, nullable=True)  # optional — enables Segmentation/RFM/CLV/Churn