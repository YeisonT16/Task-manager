import { Task } from "./task.types";

export type Subtask = Omit<Task, 'due_date' | 'priority' | 'account_id' | 'status' | 'project_id'> & {
    task_id: string;
    completed: boolean;
}

export type DbSubtask = {
    id: string;
    task_id: string,
    user_id: string;
    title: string;
    description: string | null;
    completed: boolean | null;
    position: number;
    created_at: string | null;
    updated_at: string | null;
}

