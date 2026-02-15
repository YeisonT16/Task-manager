'use server'

import { Suspense } from "react";
import { normalizeProjects } from "../_lib/utils/project.utils";
import { Spinner } from "@kit/ui/spinner";
import { Trans } from "@kit/ui/trans";
import { getSupabaseServerClient } from "@kit/supabase/server-client";
import { getPaginationRange } from "~/lib/utils/page.utils";
import { ProjectsTableClient } from "./projects-table/projects-table.client";

export async function ProjectsPage({
    account_id,
    user_id,
    page,
    canViewAllStatus
}:{
    account_id:string;
    user_id: string;
    page: number;
    canViewAllStatus: boolean;
}) {

    const client = getSupabaseServerClient();

    const { from, to } = getPaginationRange(page);

    let q = client
        .from('projects')
        .select('*')
        .eq('account_id', account_id)
        .order('created_at', {ascending: false})
        .range(from, to);

    if(!canViewAllStatus) {
        q = q.eq('user_id', user_id)
    }

    const { data: projectsData, error: projectsError } = await q

    if(projectsError){
        console.error('Error loading projects', projectsError)
          return (
        <div className="flex flex-col space-y-8">
            <p>Hubo un error cargando los projectos</p>
        </div>
        );
    }

    const normalized = normalizeProjects(projectsData || [])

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
                            <Trans i18nKey={'projects:loadProjectsError'} defaults={'Error loading tasks'}/>
                        </p>
            </div>
            <ProjectsTableClient 
                data={normalized}
            />
        </Suspense>
    </>
    )    
}
