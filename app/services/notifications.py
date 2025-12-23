from datetime import timedelta
from app.db.models import Notification

ALERT_OFFSETS = [
    timedelta(hours=1),
    timedelta(minutes=15),
    timedelta(minutes=0),  # deadline reached
]

def schedule_task_notifications(db, task):
    for offset in ALERT_OFFSETS:
        notify_time = task.deadline - offset

        if notify_time <= task.created_at:
            continue  # skip past times

        notification = Notification(
            user_id=task.user_id,
            task_id=task.id,
            message=f"Task '{task.title}' due in {offset}",
            scheduled_for=notify_time,
        )
        db.add(notification)

