'use server';

import { cache } from "react";
import { getSupabaseServerClient } from '@kit/supabase/server-client';
import { loadTeamWorkspace } from "~/home/[account]/_lib/server/team-account-workspace.loader";
import { unstable_noStore as noStore } from "next/cache";

export const loadTeamProjectsPage = cache(async (accountSlug: string) => {
    noStore();

    const client = getSupabaseServerClient();
    const workspace = await loadTeamWorkspace(accountSlug);
    const accountId: string = workspace.account.id;

    const { data: membership } = await client
        .from('accounts_memberships')
        .select('account_role')
        .eq('account_id', accountId)
        .eq('user_id', workspace.user.id)
        .single();

    const roleName = membership?.account_role ?? 'member';

    const {data: roleMeta} = await client
        .from('roles')
        .select('hierarchy_level')
        .eq('name', roleName)
        .single();

    const canViewAll = roleName === 'owner' || roleMeta?.hierarchy_level === 1;

    return {
        account: workspace.account,
        user: {
            id: workspace.user.id,
            email: workspace.user.email
        },
        canViewAll,
        roleName,
    }

});