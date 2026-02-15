import type { TaskCounts } from "../../count.types";
import { ProjectsForTaskCreate } from "../../task.types";
import { getProjectsForTaskCreate, getTaskCountsByUser } from "./task.repo";
import { getTasksForDragDrop } from "./task.repo";

export async function getTaskCountsForUser(accountId: string): Promise<TaskCounts> {
    // Hoy: 1 fuente; mañana: Promise.all([...]) para más métricas/agregados
    const counts = await getTaskCountsByUser(accountId);
    return counts;
}

export async function getTasksForDragDropForUser(accountId: string, userId: string, canViewAll: boolean) {
    const tasks = await getTasksForDragDrop(accountId, userId, canViewAll);
    return tasks;
}

export async function getProjectsForTask(accountId: string): Promise<ProjectsForTaskCreate[]> {
    const projects = await getProjectsForTaskCreate(accountId);
    return projects;
}