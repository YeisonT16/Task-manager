import { DbSubtask, Subtask } from "../types/subtask.types";

export const mapDbSubtaskToSubTask = (row: DbSubtask ): Subtask => ({
    id: row.id,
    task_id: row.task_id,
    title: row.title,
    description: row.description,
    user_id: row.user_id,
    completed: row.completed ?? false,
    created_at: row.created_at ? new Date(row.created_at).toISOString() : new Date().toDateString(),
    updated_at: row.updated_at ? new Date(row.updated_at).toISOString() : new Date().toISOString(),
})