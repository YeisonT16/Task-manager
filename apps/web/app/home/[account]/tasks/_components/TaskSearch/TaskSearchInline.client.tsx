'use client'

import { TaskSearchInline } from "./TaskSearchInline"
import { TaskTableClient } from "../task-table"
import { useState, useEffect, useMemo, useCallback, useRef } from 'react'
//import { filterByQuery } from "../../_lib/utils/search.utils";

import { getSupabaseBrowserClient } from "@kit/supabase/browser-client"
import type { TaskFormDataBase, TaskNormalized } from "../../_lib/types/task.types"
import { normalizeTask } from "../../_lib/utils/task.utils"
import { Project } from "~/home/[account]/projects/_lib/types/project.types"


type Props = {
    accountId: string;
    userId: string;
    canViewAllStatus: boolean;
    tasks: TaskNormalized[];
    count: number;
    project: Project[];
}

export function TaskSearchInlineClient({ accountId, userId, canViewAllStatus, tasks, count, project }: Props){
    
    const supabase = useMemo(() => getSupabaseBrowserClient(), [])
    const [value, setValue] = useState('');
    const [items, setItems] = useState<TaskNormalized[]>(tasks)
    const [loading, setLoading] = useState(false)
    const lastTermRef = useRef<string>('')


    const fetchTasks = useCallback(async (term: string) => {
        setLoading(true)
        const safe = term.trim().replace(/,/g,'')
       
        try {
            let data: TaskFormDataBase[] | null = null
            let error: unknown = null

        if(!safe) {

        let q = supabase
        .from('tasks')
        .select('*')
        .eq('account_id', accountId)
        .order('created_at', {ascending: false})
        

            if(!canViewAllStatus) q = q.eq('user_id', userId);

            const res = await q;
            data = res.data as TaskFormDataBase[] | null
            error = res.error
        }
        else {
            const res = await supabase.rpc('search_tasks', {
                term: safe,
                p_account_id: accountId,
                p_user_id: userId,
                p_can_read_all: canViewAllStatus
        })

            console.log('[tasks search][rpc] term=', safe, 'data=', res.data, 'error=', res.error);
            data = res.data as TaskFormDataBase[] | null
            error = res.error
        }

            if (error) {
            console.error('[tasks search]', error);
            setItems([]);
            return;
            }


            const normalized = (data ?? [])
                .map(normalizeTask)
                .filter((t): t is TaskNormalized => t !== null);

                console.log('[tasks search][normalized length]', normalized.length);


            setItems(normalized);
        } catch (err) {
            console.error('[tasks search][exception]', err)
        }
        finally{
            setLoading(false)
        }
        
    }, [accountId, userId, canViewAllStatus, supabase])

    useEffect(() => {
        lastTermRef.current = value
        const handler = setTimeout(() => {
            fetchTasks(lastTermRef.current)
        }, 300)

        return () => clearTimeout(handler)
    }, [value, fetchTasks])

    useEffect(() => {
        const baseFilter = `account_id=eq.${accountId}`
        const userFilter = !canViewAllStatus ? `and=user_id=eq.${userId}`: ''
        const channel = supabase.
            channel(`task-realtime-${accountId}-${canViewAllStatus ? 'all': userId}`)
            .on('postgres_changes', {event: '*', schema: 'public', table: 'tasks', filter: `${baseFilter}${userFilter}`,},
                () => {
                    fetchTasks(lastTermRef.current)
                }
            )
            .subscribe()
            return () => {
                supabase.removeChannel(channel)
            }
    },[accountId, userId, canViewAllStatus, supabase, fetchTasks])

   

        
    

    {/*const filtered = useMemo(
        () => 
            filterByQuery(
                items, filterQuery, [(x) => x.title, (x) => x.description]
            ), 
            [items, filterQuery]
    )
    */}
    return (
    <>
        <TaskSearchInline
        onQueryChange={setValue}
        query={value}
        loading={loading}       
        onClean={() => {
                setValue('')}
        }/>

        <TaskTableClient 
            data={items}
            count={count}
            project={project}
        />
    </>
    
            
    
        
    )
}