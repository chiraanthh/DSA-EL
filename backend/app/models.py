from typing import Optional, List
from datetime import datetime
from sqlmodel import Field, SQLModel, Relationship

class UserBase(SQLModel):
    username: str = Field(index=True, unique=True)
    email: str = Field(index=True, unique=True)

class User(UserBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    hashed_password: str
    
    tasks: List["Task"] = Relationship(back_populates="user")

class UserCreate(UserBase):
    password: str

class UserRead(UserBase):
    id: int

class TaskBase(SQLModel):
    title: str
    description: str = ""
    importance: int = 1 # 1-10
    urgency: int = 1 # 1-10
    
    estimated_minutes: int = 30
    deadline: Optional[datetime] = None
    scheduled_for: Optional[datetime] = None
    
    status: str = "todo" # todo, in-progress, completed
    
    preferred_time_of_day: str = "morning"
    priority_score: float = 0.0
    calendar_event_id: Optional[str] = None

class Task(TaskBase, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    created_at: datetime = Field(default_factory=datetime.utcnow)
    completed_at: Optional[datetime] = None
    
    user_id: Optional[int] = Field(default=None, foreign_key="user.id")
    user: Optional[User] = Relationship(back_populates="tasks")

class TaskCreate(TaskBase):
    pass

class TaskRead(TaskBase):
    id: int
    created_at: datetime
    completed_at: Optional[datetime]
    user_id: int

class TaskUpdate(SQLModel):
    title: Optional[str] = None
    description: Optional[str] = None
    importance: Optional[int] = None
    urgency: Optional[int] = None
    status: Optional[str] = None
    deadline: Optional[datetime] = None
    completed_at: Optional[datetime] = None
