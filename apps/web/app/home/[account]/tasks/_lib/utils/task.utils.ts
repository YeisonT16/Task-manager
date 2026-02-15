import { BaseTaskSchema } from "../schemas/task";
import { TaskDnd, TaskDndFromDb } from "../types/drag-drop.types";
import { Task, TaskWithProject, TaskDbMaybeWithProject, TaskNormalized } from "../types/task.types";
import { Priority } from "../schemas/task";
import { normalizeProject } from "~/home/[account]/projects/_lib/utils/project.utils";
export const PRIORITY_OPTIONS = ['low', 'medium', 'high'] as const;

export const STATUS_OPTIONS = ['to_do', 'in_progress', 'completed'] as const;

export type TaskStatus = typeof STATUS_OPTIONS[number];

export const PRIORITY_COLORS = {
    low: 'bg-blue-100 text-blue-800',
    medium: 'bg-yellow-100 text-yellow-800',
    high: 'bg-red-100 text-red-800',
} as const;

export const STATUS_COLORS: Record<TaskStatus, string > = {
    'to_do': 'bg-gray-100 text-gray-800',
    'in_progress': 'bg-yellow-100 text-yellow-800',
    'completed': 'bg-green-100 text-green-800',
} as const;

export const PRIORITY_LABELS = {
    low: 'Low',
    medium: 'Medium',
    high: 'High',  
} as const;

export const formatDate = (dateString: string | null) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString( 'es-ES',{
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
    })
};

const isValidPriority = (priority:string | null): priority is Priority => {
    return Boolean(priority && PRIORITY_OPTIONS.includes(priority as Priority))
}


export const isValidTask = (task: unknown): task is Task => {
    return BaseTaskSchema.safeParse(task).success;
}

export const hasProjectJoin = (row: TaskDbMaybeWithProject): row is TaskWithProject => {
    return 'project' in row
}

export const normalizeTask = (row: TaskDbMaybeWithProject | null | undefined): TaskNormalized | null => {
    if(!row) return null;

    if(!row.id || !row.title || !row?.account_id || !row.user_id) {
        return null;
}

const status = row.status as TaskStatus;
const priority = isValidPriority(row.priority) ? (row.priority as Priority): PRIORITY_OPTIONS[1];
const description = row.description ?? null;
const project_id = row.project_id ?? null;
const due_date = row.due_date ? new Date(row.due_date).toISOString() : null;
const created_at = row.created_at ? new Date(row.created_at).toISOString() : new Date().toISOString();
const updated_at = row.updated_at ? new Date(row.updated_at).toISOString() : created_at;

const project = hasProjectJoin(row) ? normalizeProject(row.project) : null

    return {
        account_id: row.account_id,
        user_id: row.user_id,
        id: row.id,
        title: row.title,
        description,
        project_id,
        project,
        status,
        priority,
        due_date,
        created_at,
        updated_at
};
}


export const normalizeTasks = (rows: unknown): TaskNormalized[] => {
    if(!Array.isArray(rows)) return [];
    return rows.map((row) => normalizeTask(row as TaskDbMaybeWithProject)).filter((t): t is TaskNormalized => Boolean(t));
}

const isValidStatus = (status: string): status is TaskStatus => {
    return Boolean(status && STATUS_OPTIONS.includes(status as TaskStatus))
}

export const normalizeDndTask = (row: TaskDndFromDb | null | undefined): TaskDnd | null => {
    if(!row) return null;

    if(!row.id || !row.title) {
        return null;
    }

    const title = row.title;
    const status = isValidStatus(row.status) ? row.status : 'to_do';


    return {
        id: row.id,
        title: title,
        status: status
    };
}

export const normalizeDndTasks = (rows: TaskDndFromDb[] | unknown): TaskDnd[] => {
    if(!Array.isArray(rows)) return [];
    return rows.map((row) => normalizeDndTask(row as TaskDndFromDb)).filter(Boolean) as TaskDnd[];
}
