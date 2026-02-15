'use server'
import { getSupabaseServerClient } from "@kit/supabase/server-client";
import { notFound } from "next/navigation";
import { withI18n } from "~/lib/i18n/with-i18n";
import { PageProps } from "~/lib/types/page.types";
import { DeatailProjectTableClient } from "../_components/detail-project/detail-project-table.client";
import { normalizeTasks } from "../../tasks/_lib/utils/task.utils";

async function DetailProjectPage({params}: PageProps){

    const { id } = params;

    const supabase = getSupabaseServerClient();

    const { data: projects, error: errProjects } = await supabase
        .from('projects')
        .select(`*, tasks:tasks!tasks_project_fk( * )`)
        .eq('id', id)
        .single();

    if(errProjects || !projects){
        notFound()
    }


    const taskFromProject = normalizeTasks(projects?.tasks ?? []);

return (
        <>
        <DeatailProjectTableClient 
            project={projects}
            tasks={taskFromProject}
        />
        </>
    )

}

export default withI18n(DetailProjectPage)