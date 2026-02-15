'use client'

import { ViewTask } from "./view-task";
import type { Task } from "../../_lib/schemas/task";
import { CreateSubtask } from "../subtasks/create-subtask";
import { SubtaskTableClient } from "../subtasks/subtask-table/subtask-table.client";
import { Subtask } from "../../_lib/types/subtask.types";
import { Project } from "~/home/[account]/projects/_lib/types/project.types";

type ViewTaskProps = {
    task: Task;
    subtask: Subtask[]
    project: Project;
}

export function ViewTaskClient({ task, subtask, project }:ViewTaskProps) {




    return (
        <>
            <ViewTask
            task={task}
            project={project}
            />

            <CreateSubtask
                user_id={task.user_id}
                task_id={task.id}
            />

            <SubtaskTableClient
                data={subtask}      
            />
        </>
        
    

    )
}