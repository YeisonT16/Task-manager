import type { Task } from "~/home/[account]/tasks/_lib/types/task.types";

export interface Project {
    readonly id: string;
    name: string;
    description: string | null;
    readonly account_id: string;
    readonly user_id: string;
    created_at: string;
    updated_at: string;
}

export type ProjectFormDataBase = {
    id: string;
    name: string;
    description: string | null;
    account_id: string;
    user_id: string;
    created_at: string | null;
    updated_at: string | null; 
};

export type TaskForProject = Omit<Task, 'priority' | 'completed'>