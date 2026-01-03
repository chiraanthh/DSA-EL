export interface Task {
    id: number;
    title: string;
    description: string;
    importance: number;
    urgency: number;
    status: 'todo' | 'in-progress' | 'completed';
    created_at: string;
    priority_score?: number;
    calendar_event_id?: string;
}

export interface TaskCreatePayload {
    title: string;
    description?: string;
    importance?: number;
    urgency?: number;
    status?: string;
}
