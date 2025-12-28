from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import date

from app.db.session import get_db
from app.db.models import Task, TaskHistory, UserStats, Notification, User
from app.schemas.task import TaskCreate, TaskUpdate, TaskOut, UserStatsOut
from app.api.deps import get_current_user
from app.services.notifications import schedule_task_notifications

router = APIRouter(tags=["Tasks"])


# -------------------------------------------------------------------
# Helpers
# -------------------------------------------------------------------

def log_task_history(db: Session, task_id: int, user_id: int, action: str):
    db.add(
        TaskHistory(
            task_id=task_id,
            user_id=user_id,
            action=action,
        )
    )


def update_user_stats(db: Session, user_id: int):
    total = db.query(Task).filter(Task.user_id == user_id).count()
    completed = db.query(Task).filter(
        Task.user_id == user_id,
        Task.is_completed.is_(True),
    ).count()

    stats = db.query(UserStats).filter(UserStats.user_id == user_id).first()

    if not stats:
        db.add(
            UserStats(
                user_id=user_id,
                total_tasks=total,
                completed_tasks=completed,
                pending_tasks=total - completed,
            )
        )
    else:
        stats.total_tasks = total
        stats.completed_tasks = completed
        stats.pending_tasks = total - completed


# -------------------------------------------------------------------
# Create task
# -------------------------------------------------------------------

@router.post("/tasks", response_model=TaskOut)
def create_task(
    data: TaskCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    today = date.today()

    if data.deadline and data.deadline.date() < today:
        raise HTTPException(
            status_code=400,
            detail="Cannot create tasks for past dates",
        )

    task = Task(
        user_id=current_user.id,
        title=data.title,
        description=data.description,
        deadline=data.deadline,
    )

    db.add(task)
    db.flush()

    log_task_history(db, task.id, current_user.id, "created")
    update_user_stats(db, current_user.id)
    schedule_task_notifications(db, task)

    db.commit()
    db.refresh(task)
    return task


# -------------------------------------------------------------------
# List tasks
# -------------------------------------------------------------------

@router.get("/tasks", response_model=list[TaskOut])
def list_tasks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return db.query(Task).filter(Task.user_id == current_user.id).all()


# -------------------------------------------------------------------
# Update task
# -------------------------------------------------------------------

@router.put("/tasks/{task_id}", response_model=TaskOut)
def update_task(
    task_id: int,
    data: TaskUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = (
        db.query(Task)
        .filter(
            Task.id == task_id,
            Task.user_id == current_user.id,
        )
        .first()
    )

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    deadline_changed = (
        data.deadline is not None and data.deadline != task.deadline
    )

    if data.title is not None:
        task.title = data.title
    if data.description is not None:
        task.description = data.description
    if data.deadline is not None:
        task.deadline = data.deadline
    if data.is_completed is not None:
        task.is_completed = data.is_completed

    if deadline_changed:
        db.query(Notification).filter(
            Notification.task_id == task.id,
            Notification.sent.is_(False),
        ).delete()
        schedule_task_notifications(db, task)

    log_task_history(db, task.id, current_user.id, "updated")
    update_user_stats(db, current_user.id)

    db.commit()
    db.refresh(task)
    return task


# -------------------------------------------------------------------
# Delete task
# -------------------------------------------------------------------

@router.delete("/tasks/{task_id}")
def delete_task(
    task_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    task = (
        db.query(Task)
        .filter(
            Task.id == task_id,
            Task.user_id == current_user.id,
        )
        .first()
    )

    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    log_task_history(db, task.id, current_user.id, "deleted")
    db.delete(task)
    update_user_stats(db, current_user.id)

    db.commit()
    return {"message": "Task deleted successfully"}


# -------------------------------------------------------------------
# Dashboard stats
# -------------------------------------------------------------------

@router.get("/dashboard/stats", response_model=UserStatsOut)
def get_overall_stats(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    stats = (
        db.query(UserStats)
        .filter(UserStats.user_id == current_user.id)
        .first()
    )

    if not stats or stats.total_tasks == 0:
        return {
            "total_tasks": 0,
            "completed_tasks": 0,
            "pending_tasks": 0,
            "completion_rate": 0.0,
        }

    rate = (stats.completed_tasks / stats.total_tasks) * 100

    return {
        "total_tasks": stats.total_tasks,
        "completed_tasks": stats.completed_tasks,
        "pending_tasks": stats.pending_tasks,
        "completion_rate": round(rate, 2),
    }
