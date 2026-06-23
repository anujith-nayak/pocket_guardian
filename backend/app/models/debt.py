from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, func, Boolean
from app.core.database import Base


class Debt(Base):
    __tablename__ = "debts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False, index=True)
    person_name = Column(String, nullable=False)
    amount = Column(Float, nullable=False)
    is_owed_to_me = Column(Boolean, default=True)  # True = they owe me, False = I owe them
    due_date = Column(DateTime(timezone=True), nullable=True)
    notes = Column(String, nullable=True)
    is_settled = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now())
