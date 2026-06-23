from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime


# Auth schemas
class UserRegister(BaseModel):
    name: str
    email: EmailStr
    password: str
    avatar_url: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    avatar_url: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    user: UserOut


class RefreshRequest(BaseModel):
    refresh_token: str


# Expense schemas
class ExpenseCreate(BaseModel):
    amount: float
    category: str
    description: Optional[str] = None
    date: datetime
    is_need: bool = False
    is_impulse: bool = False


class ExpenseUpdate(BaseModel):
    amount: Optional[float] = None
    category: Optional[str] = None
    description: Optional[str] = None
    date: Optional[datetime] = None
    is_need: Optional[bool] = None
    is_impulse: Optional[bool] = None


class ExpenseOut(BaseModel):
    id: int
    user_id: int
    amount: float
    category: str
    description: Optional[str]
    date: datetime
    is_need: bool
    is_impulse: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Budget schemas
class BudgetCreate(BaseModel):
    month: int
    year: int
    total_budget: float


class BudgetOut(BaseModel):
    id: int
    user_id: int
    month: int
    year: int
    total_budget: float

    class Config:
        from_attributes = True


class CategoryBudgetCreate(BaseModel):
    month: int
    year: int
    category: str
    budget_amount: float


class CategoryBudgetOut(BaseModel):
    id: int
    user_id: int
    month: int
    year: int
    category: str
    budget_amount: float

    class Config:
        from_attributes = True


# Goal schemas
class GoalCreate(BaseModel):
    name: str
    target_amount: float
    current_amount: float = 0.0
    deadline: Optional[datetime] = None
    emoji: Optional[str] = None


class GoalUpdate(BaseModel):
    name: Optional[str] = None
    target_amount: Optional[float] = None
    current_amount: Optional[float] = None
    deadline: Optional[datetime] = None
    emoji: Optional[str] = None
    is_completed: Optional[bool] = None


class GoalOut(BaseModel):
    id: int
    user_id: int
    name: str
    target_amount: float
    current_amount: float
    deadline: Optional[datetime]
    is_completed: bool
    emoji: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True


# Debt schemas
class DebtCreate(BaseModel):
    person_name: str
    amount: float
    is_owed_to_me: bool = True
    due_date: Optional[datetime] = None
    notes: Optional[str] = None


class DebtUpdate(BaseModel):
    person_name: Optional[str] = None
    amount: Optional[float] = None
    is_owed_to_me: Optional[bool] = None
    due_date: Optional[datetime] = None
    notes: Optional[str] = None
    is_settled: Optional[bool] = None


class DebtOut(BaseModel):
    id: int
    user_id: int
    person_name: str
    amount: float
    is_owed_to_me: bool
    due_date: Optional[datetime]
    notes: Optional[str]
    is_settled: bool
    created_at: datetime

    class Config:
        from_attributes = True


# Analytics schemas
class MonthlyStats(BaseModel):
    total_spent: float
    total_budget: float
    remaining: float
    needs_total: float
    wants_total: float
    impulse_total: float
    category_breakdown: dict
    budget_percentage: float
