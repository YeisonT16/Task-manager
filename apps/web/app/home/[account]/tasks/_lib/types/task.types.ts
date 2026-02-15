import { Project, ProjectFormDataBase } from '~/home/[account]/projects/_lib/types/project.types';
import { Priority } from '../schemas/task';
import { TaskStatus } from '../schemas/task';

export interface Task {
    readonly id: string;
    title: string;
    description: string | null;
    status: TaskStatus;
    priority: Priority;
    due_date: string | null;
    readonly account_id: string;
    readonly user_id: string;
    readonly project_id: string | null;
    created_at: string;
    updated_at: string;
}

export type TaskFormDataBase = {
    id: string;
    title: string;
    description: string | null;
    priority: string | null;
    due_date: string | null;
    status: string;
    account_id: string;
    user_id: string;
    project_id: string | null;
    created_at: string | null;
    updated_at: string | null;
}

export type TaskDbBase = TaskFormDataBase;

export type TaskDbWithProject = TaskDbBase & {
    project: ProjectFormDataBase | null;
};

export type TaskWithProject = Task & {
    project: Project | null;
}

export type TaskDbMaybeWithProject = TaskDbBase | TaskDbWithProject;

export type TaskNormalized = Task & {
    project: Project | null;
}

export type ProjectsForTaskCreate = Pick<ProjectFormDataBase, 'id' | 'name'>;