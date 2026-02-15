import { z } from "zod";
import { TASK_STATUSES, type TaskStatus } from "../../constants/task.status";

export const PrioritySchema = z.enum(['low', 'medium', 'high']);
export type Priority = z.infer<typeof PrioritySchema>;


export const TaskStatusSchema = z.enum([
    TASK_STATUSES.TO_DO,
    TASK_STATUSES.IN_PROGRESS,
    TASK_STATUSES.COMPLETED,
]);


export const BaseTaskSchema = z.object({
    title: z.string().min(2, 'Title is required'),
    description: z.string().nullable(),
    due_date: z.string().nullable(),
    priority: PrioritySchema,
    status: TaskStatusSchema,
    project_id: z.string().uuid().nullable(),
})

export const TaskSchema = BaseTaskSchema.extend({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
    created_at: z.string(),
    updated_at: z.string(),
})

export type Task = z.infer<typeof TaskSchema>;
export type { TaskStatus }


