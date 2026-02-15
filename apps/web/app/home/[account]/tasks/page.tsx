'use server';

import { Suspense } from 'react';
import Link from 'next/link';

import { getSupabaseServerClient } from '@kit/supabase/server-client';

import { createI18nServerInstance } from '~/lib/i18n/i18n.server';
import { withI18n } from '~/lib/i18n/with-i18n';

import { Heading } from '@kit/ui/heading';

import { TaskSearchInlineClient } from './_components/TaskSearch/TaskSearchInline.client';
import { PageBody } from '@kit/ui/page';
import { Trans } from '@kit/ui/trans';

import { Spinner } from '@kit/ui/spinner';
import { CreateTask } from './_components/create-task';


import { loadTaskPage } from './_lib/server/tasks-page.loader';
import { normalizeDndTasks, normalizeTasks } from './_lib/utils/task.utils';


import { TaskCounterClient } from './_components/task-counter';
import { ProgressiveTasks } from '~/components/progress';
import { TaskDragDropClient } from './_components/kanban';
import { getPaginationRange, parsePageFromObject } from '~/lib/utils/page.utils';
//import { TaskTableClient } from './_components/task-table';


export const generateMetadata = async () => {
    const i18n = await createI18nServerInstance();
    const title = i18n.t('common:routes.tasks');

    return { title };
};

async function TasksServerList({
    accountId,
    page,
    canViewAllStatus,
    userId
}: {
    accountId: string;
    page: number;
    query:string;
    userId:string
    canViewAllStatus: boolean
}){
    const client = getSupabaseServerClient();
    
    const { from, to } = getPaginationRange(page)
    

    let q = client
    .from('tasks')
    .select(`*, project:projects!tasks_project_fk( * )`, {count: 'exact'})  
    .eq('account_id', accountId)
    .order('created_at', {ascending: false})
    .range(from, to);

    if(!canViewAllStatus){
        q = q.eq('user_id', userId);
    }

    const { data: taskData, error: taskError, count: taskCount } = await q

    

    if(taskError){
        console.error('Error loading tasks:', taskError)
        return (
        <div className="flex flex-col space-y-8">
            <p>Hubo un error cargando las tareas.</p>
        </div>
        );
    }

    const normalized = normalizeTasks(taskData || []);

    const projects = Array.from(
        new Map(
            normalized.flatMap(task => {
                const project = task.project
                if (!project) return []
                return [[project.id, project]]
            })
        ).values()
    );

    return (
        <>
        <Suspense 
            fallback={
                <div className='flex justify-center py-8'>
                    <Spinner />
                </div> 
            }
        >
        <div className='flex flex-col space-y-8'>
            <p>
                <Trans i18nKey={'tasks:loadTasksError'} defaults={'Error loading tasks'}/>
            </p>
        </div>
            <TaskSearchInlineClient
                accountId={accountId}
                userId={userId}
                project={projects}
                canViewAllStatus={canViewAllStatus}
                tasks={normalized}
                count={taskCount ?? normalized.length}
        />

                
                    {/* <div className={'flex flex-col space-y-8'}>
                        {(!count || count === 0 ) ? (
                        <div className='flex flex-col space-y-2.5'>
                                <p>
                                    <Trans i18nKey={'tasks:noTasksFound'} values={{query}}/>
                                </p>
                        </div>
                        ) : null}             
                        
                        <TaskTableClient 
                            data={normalized}
                            count={count ?? normalized.length}
                        />
                    </div>                        */}
                
            
        
        </Suspense>
    </>
    )
}

async function AccountHomeTasks({ 
    params,
    searchParams 
}:{ 
    params: Promise<{account: string}>; 
    searchParams?: Promise<{page?: string | string[]; query?: string | string[]; view?: string | string[]}>;
}) {
    //cargar datos del usuario
    const p = await params;
    const sp = await searchParams;
    
    
    const { user, account, counts, canViewAll, taskDnd, projects } = await loadTaskPage(p.account);

    if (!user || !account || !account.id) {
        return <div>Unauthorized</div>;
    }
    const normalizedTasksForDnd = normalizeDndTasks(taskDnd || []);

    //controlar paginacion y busqueda
    //normalizar page
    const page = parsePageFromObject(sp);


    //normalizar query
    const rawQuery = (Array.isArray(sp?.query) ? sp?.query[0] : sp?.query) ?? ''
    const query = `${rawQuery}`.trim();

    const rawView = (Array.isArray(sp?.view) ? sp?.view[0] : sp?.view) ?? ''
    const view: 'tasks' | 'dashboard' = rawView === 'dashboard' ? 'dashboard' : 'tasks';

    const basePath = `/home/${p.account}/tasks`;

    const baseQuery: Record<string, string> = {};
    if (query) baseQuery.query = query;
    if (page && page !== 1) baseQuery.page = String(page);

    const tasksHref = { pathname: basePath, query: { ...baseQuery } };
    const dashboardHref = { pathname: basePath, query: { ...baseQuery, view: 'dashboard' } };

    const tabBase = 'px-2 pb-2 border-b-2 text-sm';
    const active = 'border-blue-600 text-blue-600';
    const inactive = 'border-transparent text-muted-foreground';

    return (

    
        <PageBody className={'space-y-4'}>
            <div className='border-b mb-4 mt-4'>
                <div className="flex gap-4">
                    <Link
                        href={dashboardHref}
                        className={`${tabBase} ${view === 'dashboard' ? active : inactive}`}
                    >
                        <Trans i18nKey={'tasks:tasksTabLe'} defaults={'Tasks'}/>
                    </Link>
                    <Link
                        href={tasksHref}
                        className={`${tabBase} ${view === 'tasks' ? active : inactive}`}
                    >
                        <Trans i18nKey={'tasks:dashboard'} defaults={'Dashboard'}/>
                    </Link>
                </div>
            </div>

            {view === 'dashboard' ? (
            <>
                <div>
                <Heading>
                    <Trans i18nKey={'tasks:tasksTabLe'} defaults={'Tasks'}/>
                </Heading>

                <CreateTask 
                    accountId={account.id}
                    userId={user.id}
                    projects={projects ?? []}
                />
            </div>
            <ProgressiveTasks 
            
                total={counts.total}
                completed={counts.completed}
                className='w-[60%] h-3'
            />

            <TaskCounterClient 
            initialCounts={counts}
            accountId={account.id}
            />

            <TasksServerList 
            accountId={account.id}
            page={page}
            query={query}
            userId={user.id}
            canViewAllStatus={canViewAll}
        />
            </>
            ) : (
        <div className="space-y-4">
          <Heading>
            <Trans i18nKey={"task:dashboard"} defaults={"Dashboard"} />
          </Heading>
          <TaskDragDropClient 
            tasks={normalizedTasksForDnd} 
            accountId={account.id} />
        </div>
            )}
            
    </PageBody>
    );
}

export default  withI18n(AccountHomeTasks);