'use client'

import { getSupabaseBrowserClient } from "@kit/supabase/browser-client";
import type { TaskCounts } from "../../_lib/types/count.types";
import { useEffect, useMemo, useState } from "react";
import { TaskCounter } from "./task-counter";
import type { PostgrestError, AuthError } from "@supabase/supabase-js";

type SupaErr = PostgrestError | AuthError;

type Props = {
    accountId: string;
    initialCounts: TaskCounts;
}

export function TaskCounterClient({ accountId, initialCounts }: Props) {

    const supabase = useMemo(() => getSupabaseBrowserClient(), [])
    const [counts, setCounts] = useState(initialCounts);
    const [loading, setLoading] = useState(false);

    

    useEffect(() => {
        async function refreshCounts() {
        setLoading(true);

        const { data: { session }} = await supabase.auth.getSession();
        if (!session) {
            console.warn('[TodosCounterClient] No session found, skipping RPC');
            setLoading(false);
            return;
        }

        try {
            const { data } = await supabase
                .rpc('tasks_counts', { p_account: accountId })
                .single()
                .throwOnError();

            if (data) setCounts(data);
        } catch (error: unknown) {
            const err = error as SupaErr;
            if ('code' in err) {
                console.error('[TodosCounterClient] refresh error', { message: err.message });
            } else if (error instanceof Error) {
                console.error('[TodosCounterClient] refresh error', { message: error.message, name: error.name });
            } else {
                console.error('[TodosCounterClient] refresh unknown error', { message: String(error) });
            }

        } finally {
            setLoading(false);
        }
    }


        const channel = supabase
            .channel('task-counts')
            .on(
                'postgres_changes', {
                    event: '*',
                    schema: 'public',
                    table: 'tasks',
                    filter: `account_id=eq.${accountId}`,
                },
                refreshCounts
            )
            .subscribe((status) => {
                if(status === 'SUBSCRIBED') refreshCounts();
            });

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase, accountId]);

    return (
        <TaskCounter 
        counts={counts} 
        loading={loading} />
    );
}