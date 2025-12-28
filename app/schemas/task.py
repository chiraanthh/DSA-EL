from datetime import datetime
from typing import Optional
from pydantic import BaseModel


# -------------------------
# Task schemas
# -------------------------

class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None
    deadline: Optional[datetime] = None


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    deadline: Optional[datetime] = None
    is_completed: Optional[bool] = None


from pydantic import BaseModel, ConfigDict
from datetime import datetime

class TaskOut(TaskBase):
    id: int
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


# -------------------------
# User stats output
# -------------------------

class UserStatsOut(BaseModel):
    total_tasks: int
    completed_tasks: int
    pending_tasks: int
    completion_rate: float
