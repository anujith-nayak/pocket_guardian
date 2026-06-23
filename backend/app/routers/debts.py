from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from app.core.database import get_db
from app.core.security import get_current_user
from app.models.debt import Debt
from app.models.user import User
from app.schemas.schemas import DebtCreate, DebtUpdate, DebtOut

router = APIRouter(prefix="/debts", tags=["debts"])


@router.post("/", response_model=DebtOut, status_code=201)
def create_debt(
    data: DebtCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debt = Debt(**data.model_dump(), user_id=current_user.id)
    db.add(debt)
    db.commit()
    db.refresh(debt)
    return debt


@router.get("/", response_model=List[DebtOut])
def get_debts(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Debt).filter(Debt.user_id == current_user.id).order_by(Debt.created_at.desc()).all()


@router.put("/{debt_id}", response_model=DebtOut)
def update_debt(
    debt_id: int,
    data: DebtUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debt = db.query(Debt).filter(Debt.id == debt_id, Debt.user_id == current_user.id).first()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    
    for key, value in data.model_dump(exclude_none=True).items():
        setattr(debt, key, value)
    
    db.commit()
    db.refresh(debt)
    return debt


@router.delete("/{debt_id}", status_code=204)
def delete_debt(
    debt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    debt = db.query(Debt).filter(Debt.id == debt_id, Debt.user_id == current_user.id).first()
    if not debt:
        raise HTTPException(status_code=404, detail="Debt not found")
    db.delete(debt)
    db.commit()
