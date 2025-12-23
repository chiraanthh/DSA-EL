from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from datetime import datetime, date
import heapq

from app.db.session import get_db
from app.db.models import Task, TaskEfficiencyStats
from app.api.deps import get_current_user

router = APIRouter(tags=["Scheduler"])

def predict_duration(db: Session, user_id: int) -> float:
    stats = db.query(TaskEfficiencyStats).filter(
        TaskEfficiencyStats.user_id == user_id
    ).first()

    if not stats or stats.count == 0:
        return 1.0  # default 1 hour

    return max(stats.mean_duration, 0.1)

def compute_urgency(deadline: datetime, predicted_time: float) -> float:
    now = datetime.utcnow()
    remaining = (deadline - now).total_seconds() / 3600  # hours

    if remaining <= 0:
        return float("-inf")  # already late → highest priority

    return remaining / predicted_time

@router.get("/schedule")
def get_schedule(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    today = date.today()

    tasks = db.query(Task).filter(
        Task.user_id == user_id,
        Task.deadline.cast(date) == today,
        Task.is_completed == False
    ).all()

    heap = []
    task_map = {}

    predicted_time = predict_duration(db, user_id)

    for task in tasks:
        urgency = compute_urgency(task.deadline, predicted_time)

        heapq.heappush(heap, (urgency, task.id))
        task_map[task.id] = {
            "id": task.id,
            "title": task.title,
            "deadline": task.deadline,
            "urgency": round(urgency, 3),
            "at_risk": urgency < 1
        }

    ordered = []
    while heap:
        _, task_id = heapq.heappop(heap)
        ordered.append(task_map[task_id])

    return {
        "count": len(ordered),
        "schedule": ordered
    }


def update_efficiency_stats(
    db: Session,
    user_id: int,
    actual_duration: float
):
    stats = db.query(TaskEfficiencyStats).filter(
        TaskEfficiencyStats.user_id == user_id
    ).first()

    if not stats:
        stats = TaskEfficiencyStats(
            user_id=user_id,
            mean_duration=actual_duration,
            variance=0.0,
            count=1
        )
        db.add(stats)
        return

    old_mean = stats.mean_duration
    stats.count += 1

    # Welford’s algorithm (O(1))
    new_mean = old_mean + (actual_duration - old_mean) / stats.count
    new_variance = stats.variance + (
        (actual_duration - old_mean) * (actual_duration - new_mean)
    )

    stats.mean_duration = new_mean
    stats.variance = new_variance
@router.get("/stats")
def get_efficiency_stats(
    db: Session = Depends(get_db),
    user_id: int = Depends(get_current_user),
):
    stats = db.query(TaskEfficiencyStats).filter(
        TaskEfficiencyStats.user_id == user_id
    ).first()

    if not stats:
        return {
            "mean_duration": 0,
            "variance": 0,
            "count": 0
        }

    return {
        "mean_duration": round(stats.mean_duration, 2),
        "variance": round(stats.variance, 2),
        "count": stats.count
    }
