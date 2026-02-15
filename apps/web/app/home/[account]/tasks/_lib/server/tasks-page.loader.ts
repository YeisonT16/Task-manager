'use server';

import { loadTeamWorkspace } from "~/home/[account]/_lib/server/team-account-workspace.loader"; 
import { cache } from 'react';
import { unstable_noStore as noStore } from "next/cache";
import { getSupabaseServerClient } from '@kit/supabase/server-client';
import { requireUserInServerComponent } from "~/lib/server/require-user-in-server-component";

import { getProjectsForTask, getTaskCountsForUser, getTasksForDragDropForUser } from "../types/core/tasks/task.service";
import type { TaskCounts } from "../types/count.types";

export const loadTaskPage = cache(async (accountSlug: string) => {
    noStore();
    //cuenta personal
    const client = getSupabaseServerClient();
    const user = await requireUserInServerComponent();

    const { data: personalAccount } = await client
        .from('accounts')
        .select('*')
        .eq('primary_owner_user_id', user.id)
        .eq('is_personal_account', true)
        .single();
   if (accountSlug === 'tasks' || (personalAccount && accountSlug === personalAccount.slug)) {
        if (!personalAccount) {
            throw new Error('Personal account not found for user');
        }

       const accountId: string = personalAccount.id;
       const counts: TaskCounts = await getTaskCountsForUser(accountId);

        return {
            account: {
                id: accountId,
                name: personalAccount?.name || 'Personal',
                is_personal_account: true,
            },
            user: {
                id: user.id,
                email: user.email
            },
            canViewAll: true,
            counts,
        }
    }
    //cuenta de equipo
    const workspace = await loadTeamWorkspace(accountSlug);
    const accountId: string = workspace.account.id;

    //Trae el usuario en la membresia (accounts_memberships)

    const { data: membership } = await client
    .from('accounts_memberships')
    .select('account_role')
    .eq('account_id', accountId)
    .eq('user_id', user.id)
    .single();

    const roleName = membership?.account_role ?? 'member';
    
    const { data: roleMeta } = await client
    .from('roles')
    .select('hierarchy_level')
    .eq('name', roleName)
    .single();

    const canViewAll = roleName === 'owner' || roleMeta?.hierarchy_level === 1;
    
    const counts: TaskCounts = await getTaskCountsForUser(accountId);
    const taskDnd = await getTasksForDragDropForUser(accountId, user.id, canViewAll);
    const projects = await getProjectsForTask(accountId);
    return {
        account: workspace.account,
        user: {
            id: workspace.user.id,
            email: workspace.user.email
        },
        roleName,
        canViewAll,
        counts,
        taskDnd,
        projects
    };
});