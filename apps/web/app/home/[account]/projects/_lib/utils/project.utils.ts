import { Project, ProjectFormDataBase } from "../types/project.types";

export const normalizeProject = (
  row: ProjectFormDataBase | null | undefined
): Project | null => {
  if (!row) return null;
  if (!row.id || !row.account_id) return null;

  return {
    id: row.id,
    account_id: row.account_id,
    user_id: row.user_id,
    name: row.name,
    description: row.description,
    created_at: row.created_at
      ? new Date(row.created_at).toISOString()
      : new Date().toISOString(),
    updated_at: row.updated_at
      ? new Date(row.updated_at).toISOString()
      : row.created_at
      ? new Date(row.created_at).toISOString()
      : new Date().toISOString(),
  };
};

export const normalizeProjects = (rows: unknown): Project[] => {
    if(!Array.isArray(rows)) return [];
    return rows.map((row) => normalizeProject(row as ProjectFormDataBase)).filter((t): t is Project => Boolean(t));
}