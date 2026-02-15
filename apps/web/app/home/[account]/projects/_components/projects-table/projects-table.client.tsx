'use client'

import { useEffect, useState } from "react";
import type { Project } from "../../_lib/types/project.types";
import { ProjectsTable } from "./projects-table";
import { useParams, useRouter } from "next/navigation";
import { DeleteDialogProjectClient } from "../delete-project/delete-dialog-project.client";




export  function ProjectsTableClient ({ data }:{data: Project[]}) {

const router = useRouter();
const { account } = useParams<{account: string}>();

const [projects, setProjects] = useState<Project[]>(data);
const [selectedProject, setSelectedProject] = useState<Project | null>(null);

const [openDeleteProject, setOpenDeleteProject] = useState(false);
const [selectedProjectDelete, setSelectedProjectDelete] = useState<Project | null>(null);

useEffect(() => {
setProjects(data)
},[data])

const handleUpdateProject = (projectId: string) => {
    const project = projects.find(project => project.id === projectId) ?? null;
    setSelectedProject(project);
}

const handleDeleteProject = (projectId: string) => {
    const project = projects.find(project => project.id === projectId) ?? null
    setOpenDeleteProject(true);
    setSelectedProjectDelete(project);
}

const handleDeleteProjectSuccess = () => {
    if (selectedProjectDelete) {
        setProjects((prev) => prev.filter((proj) => proj.id !== selectedProjectDelete.id));

        setOpenDeleteProject(false);
    }   
}


const handleDetailProject = (projectId: string) => {
    router.push(`/home/${account}/projects/${encodeURIComponent(projectId)}`);
}

    return (
        <>
            <ProjectsTable 
                data={projects}
                projectEdit={selectedProject}
                loading={false}
                onEdit={handleUpdateProject}
                onDetail={handleDetailProject}
                onDelete={handleDeleteProject}               
            />



            

            <DeleteDialogProjectClient 
            open={openDeleteProject}
            onOpenChange={setOpenDeleteProject}
            project={selectedProjectDelete}
            onSuccess={() => {
                setOpenDeleteProject(false);
                setSelectedProjectDelete(null);
                handleDeleteProjectSuccess();
            }}
        />
        </>
    )

}
