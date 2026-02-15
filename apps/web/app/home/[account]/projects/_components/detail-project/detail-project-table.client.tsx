'use client'


import { useEffect, useState } from "react";
import { Project, TaskForProject } from "../../_lib/types/project.types";
import { DetailProjectTable } from "./detail-project-table";

type DeatailProjectTableClientProps = {
    project: Project;
    tasks?: TaskForProject[];
}

export function DeatailProjectTableClient({ project, tasks }: DeatailProjectTableClientProps) {

    const [tasksState, setTasksState] = useState<TaskForProject[]>(tasks || []);

    useEffect(() => {
        setTasksState(tasks || []);
    }, [project,tasks]);
    return (
        <>
            <DetailProjectTable 
                project={project}
                tasks={tasksState}
            />
        </>
    )
}