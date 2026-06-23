from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import extract, func
from datetime import datetime, timezone
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.expense import Expense
from app.models.budget import Budget
from app.models.user import User
from app.schemas.schemas import MonthlyStats

router = APIRouter(prefix="/analytics", tags=["analytics"])


@router.get("/monthly", response_model=MonthlyStats)
def get_monthly_stats(
    month: int = Query(default=datetime.now(timezone.utc).month),
    year: int = Query(default=datetime.now(timezone.utc).year),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    expenses = db.query(Expense).filter(
        Expense.user_id == current_user.id,
        extract("month", Expense.date) == month,
        extract("year", Expense.date) == year,
    ).all()

    budget = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == month,
        Budget.year == year,
    ).first()

    total_spent = sum(e.amount for e in expenses)
    total_budget = budget.total_budget if budget else 0.0
    remaining = total_budget - total_spent
    needs_total = sum(e.amount for e in expenses if e.is_need)
    wants_total = sum(e.amount for e in expenses if not e.is_need)
    impulse_total = sum(e.amount for e in expenses if e.is_impulse)

    category_breakdown: dict = {}
    for expense in expenses:
        cat = expense.category
        category_breakdown[cat] = category_breakdown.get(cat, 0) + expense.amount

    budget_percentage = (total_spent / total_budget * 100) if total_budget > 0 else 0

    return MonthlyStats(
        total_spent=total_spent,
        total_budget=total_budget,
        remaining=remaining,
        needs_total=needs_total,
        wants_total=wants_total,
        impulse_total=impulse_total,
        category_breakdown=category_breakdown,
        budget_percentage=budget_percentage,
    )


@router.get("/trends")
def get_spending_trends(
    months: int = Query(default=6, le=12),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)
    result = []

    for i in range(months - 1, -1, -1):
        m = now.month - i
        y = now.year
        while m <= 0:
            m += 12
            y -= 1

        spent = db.query(func.sum(Expense.amount)).filter(
            Expense.user_id == current_user.id,
            extract("month", Expense.date) == m,
            extract("year", Expense.date) == y,
        ).scalar() or 0

        budget = db.query(Budget).filter(
            Budget.user_id == current_user.id,
            Budget.month == m,
            Budget.year == y,
        ).first()

        result.append({
            "month": m,
            "year": y,
            "spent": spent,
            "budget": budget.total_budget if budget else 0,
        })

    return result
