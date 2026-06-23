from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, ForeignKey, func, Enum
from app.core.database import Base
import enum


class ExpenseCategory(str, enum.Enum):
    chocolate = "chocolate"
    chips = "chips"
    snacks = "snacks"
    ice_cream = "ice_cream"
    shopping = "shopping"
    food = "food"
    travel = "travel"
    bills = "bills"
    education = "education"
    medicine = "medicine"
    entertainment = "entertainment"
    other = "other"


class Expense(Base):
    __tablename__ = "expenses"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    amount = Column(Float, nullable=False)
    category = Column(String, nullable=False)
    description = Column(String, nullable=True)
    date = Column(DateTime(timezone=True), nullable=False)
    is_need = Column(Boolean, default=False)
    is_impulse = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
