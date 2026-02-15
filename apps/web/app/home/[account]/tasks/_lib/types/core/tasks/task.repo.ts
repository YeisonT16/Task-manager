'use server'

import { getSupabaseServerClient } from "@kit/supabase/server-client";
import type { TaskCounts } from "../../count.types";
import { PostgrestError } from "@supabase/supabase-js";
import type { TaskDndFromDb } from "../../drag-drop.types";
import { ProjectsForTaskCreate } from "../../task.types";
import { notFound } from "next/navigation";


export async function getTaskCountsByUser(accountId: string): Promise<TaskCounts> {
    const client = getSupabaseServerClient()

    const { data: { session }} = await client.auth.getSession();
    if (!session) {
        console.warn('[tasks.repo] No session in server');
        return { total: 0, to_do: 0, in_progress: 0, completed: 0 };
    }

    const { data, error } = await client
        .rpc('tasks_counts', { p_account: accountId })
        .maybeSingle();

        if (error) {
            const e: PostgrestError = error;
            console.error('[tasks.repo] getTaskCountsByUser RPC error', {
                message: e.message,
                details: e.details,
                hint: e.hint,
                code: e.code,
            });
            return { total: 0, to_do: 0, in_progress: 0, completed: 0 };
        }

        return data!;
}

export async function getTasksForDragDrop(accountId: string, userId: string, canViewAll: boolean): Promise<TaskDndFromDb[]> {
    const client = getSupabaseServerClient();
    let q = client
        .from('tasks')
        .select('id, title, status')
        .eq('account_id', accountId)
        .order('created_at', { ascending: false });

    if (!canViewAll) {
        q = q.eq('user_id', userId);
    }
    const { data, error } = await q;
    if (error) {
        console.error('[tasks.repo] getTasksForDragDrop error', { message: error.message });
        return [];
    }
    console.log('[getTasksForDragDrop]', { accountId, userId, canViewAll, rows: data?.length });

    return (data ?? []) as TaskDndFromDb[];
}

export async function getProjectsForTaskCreate(accountId: string): Promise<ProjectsForTaskCreate[]>{
    const client = getSupabaseServerClient();

    const {data: projects, error: errProjects } = await client
        .from('projects')
        .select('*')
        .eq('account_id', accountId)
        .order('created_at',{ascending: false});

        if(errProjects){
            console.error('Error getting list projects for this account', errProjects)
        }

        if(!projects){
            notFound()
        }

        return (projects ?? []);
}