from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List, Optional
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.budget import Budget, CategoryBudget
from app.models.user import User
from app.schemas.schemas import BudgetCreate, BudgetOut, CategoryBudgetCreate, CategoryBudgetOut

router = APIRouter(prefix="/budgets", tags=["budgets"])


@router.post("/", response_model=BudgetOut, status_code=201)
def create_or_update_budget(
    data: BudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == data.month,
        Budget.year == data.year,
    ).first()
    
    if existing:
        existing.total_budget = data.total_budget
        db.commit()
        db.refresh(existing)
        return existing
    
    budget = Budget(**data.model_dump(), user_id=current_user.id)
    db.add(budget)
    db.commit()
    db.refresh(budget)
    return budget


@router.get("/", response_model=List[BudgetOut])
def get_budgets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Budget).filter(Budget.user_id == current_user.id).all()


@router.get("/{month}/{year}", response_model=Optional[BudgetOut])
def get_budget_for_month(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Budget).filter(
        Budget.user_id == current_user.id,
        Budget.month == month,
        Budget.year == year,
    ).first()


# Category budgets
@router.post("/categories/", response_model=CategoryBudgetOut, status_code=201)
def create_or_update_category_budget(
    data: CategoryBudgetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    existing = db.query(CategoryBudget).filter(
        CategoryBudget.user_id == current_user.id,
        CategoryBudget.month == data.month,
        CategoryBudget.year == data.year,
        CategoryBudget.category == data.category,
    ).first()
    
    if existing:
        existing.budget_amount = data.budget_amount
        db.commit()
        db.refresh(existing)
        return existing
    
    cb = CategoryBudget(**data.model_dump(), user_id=current_user.id)
    db.add(cb)
    db.commit()
    db.refresh(cb)
    return cb


@router.get("/categories/{month}/{year}", response_model=List[CategoryBudgetOut])
def get_category_budgets(
    month: int,
    year: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(CategoryBudget).filter(
        CategoryBudget.user_id == current_user.id,
        CategoryBudget.month == month,
        CategoryBudget.year == year,
    ).all()


@router.delete("/categories/{category_budget_id}", status_code=204)
def delete_category_budget(
    category_budget_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    cb = db.query(CategoryBudget).filter(
        CategoryBudget.id == category_budget_id,
        CategoryBudget.user_id == current_user.id,
    ).first()
    if not cb:
        raise HTTPException(status_code=404, detail="Category budget not found")
    db.delete(cb)
    db.commit()
