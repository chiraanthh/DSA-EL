from datetime import timedelta
from app.db.models import Notification

ALERT_OFFSETS = [
    timedelta(hours=1),
    timedelta(minutes=15),
    timedelta(minutes=0),  # deadline reached
]

def schedule_task_notifications(db, task):
    # 🔑 If no deadline, no notifications
    if task.deadline is None:
        return

    for offset in ALERT_OFFSETS:
        notify_time = task.deadline - offset
        if notify_time <= datetime.utcnow():
            continue
        ...

