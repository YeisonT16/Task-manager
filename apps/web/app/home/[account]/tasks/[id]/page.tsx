'use server'

import { notFound } from "next/navigation"
import type { Task } from "../_lib/schemas/task"
import { ViewTaskClient } from "../_components/view-task/view-task.client"
import { getSupabaseServerClient } from "@kit/supabase/server-client"
import { withI18n } from "~/lib/i18n/with-i18n"
import { mapDbSubtaskToSubTask } from "../_lib/utils/subtask.utils"
import { Subtask } from "../_lib/types/subtask.types"
import { Project } from "../../projects/_lib/types/project.types"
import { PageProps } from "~/lib/types/page.types"


//error aqui

async function ViewTaskDetail( { params }: PageProps) {
    const { id } = params;

    const supabase = getSupabaseServerClient();
    const { data: task, error: taskErr } = await supabase
        .from('tasks')
        .select('*')
        .eq('id', id)
        .single<Task>();

        if (taskErr || !task) {
            notFound();
        }

        //hacer una sola peticion en el futuro creando la FK y usando embedding

        const { data: subtask, error: subtaskErr } = await supabase
        .from('subtasks')
        .select('*')
        .eq('task_id', id)
        .order('created_at', {ascending: false});

        if (!subtask || subtaskErr) {
            notFound()
        }

        const subtasks: Subtask[] = (subtask ?? []).map(mapDbSubtaskToSubTask)

        if (!task.project_id) {
        notFound()
        }

        const { data: projectData, error: projectError } = await supabase
            .from('projects')
            .select('*')
            .eq('id', task.project_id)
            .single();

            if(!projectData || projectError){
                notFound()
            }

            const project: Project = projectData


    return (
        <ViewTaskClient 
            task={task}
            project={project}
            subtask={subtasks}
        />
    );
}

export default withI18n(ViewTaskDetail)