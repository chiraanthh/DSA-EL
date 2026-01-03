from datetime import datetime
from app.models import Task

def calculate_priority(task: Task) -> float:
    # 1. Eisenhower Score (0-10)
    # Weighted sum: Importance (60%) + Urgency (40%)
    eisenhower_score = (task.importance * 0.6) + (task.urgency * 0.4)
    
    # 2. Deadline Score (0-10)
    deadline_score = 0
    if task.deadline:
        now = datetime.utcnow()
        time_diff = task.deadline - now
        days_remaining = time_diff.days
        
        if days_remaining < 0:
            deadline_score = 10 # Overdue!
        elif days_remaining == 0:
            deadline_score = 9 # Due today
        elif days_remaining <= 2:
            deadline_score = 7
        elif days_remaining <= 7:
            deadline_score = 4
        else:
            deadline_score = 1
            
    # 3. Effort Score (0-10) - Favor shorter tasks
    # Assume max task duration is 8 hours (480 mins) for normalization
    # Shorter tasks get higher score
    duration = task.estimated_minutes
    if duration <= 15:
        effort_score = 9
    elif duration <= 60:
        effort_score = 7
    elif duration <= 240: # 4 hours
        effort_score = 4
    else:
        effort_score = 2
        
    # Final Weighted Sum
    # Eisenhower: 40%
    # Deadline: 30%
    # Effort: 20%
    # Dependency: 10% (Skipping implementation for now to keep simple)
    
    final_score = (eisenhower_score * 0.4) + \
                  (deadline_score * 0.3) + \
                  (effort_score * 0.2)
                  
    return round(final_score, 2)
