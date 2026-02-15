'use server'

import { getSupabaseServerClient } from "@kit/supabase/server-client";
import { CreateProjectSchema,type CreateProjectActionData } from "../schemas/create-project";
import { enhanceAction } from "@kit/next/actions";
import { GetProjectsFormData, GetProjectsSchema } from "../schemas/get-projects";
import { DetailProjectSchema } from "../schemas/detail-project";
import { UpdateProjectActionData, UpdateProjectSchema } from "../schemas/update-project";
import { type DeleteProjectFormData, DeleteProjectSchema } from "../schemas/delete-project";
import { revalidatePath } from "next/cache";


export const CreateProjectAction = enhanceAction(

async (project: CreateProjectActionData) => {
    const client = getSupabaseServerClient();
    const projectData = {
        name: project.name,
        description: project.description || null,
        account_id: project.account_id,
        user_id: project.user_id,
    }

    const { error } = await client
        .from('projects')
        .insert(projectData)
        .select();

    if (error) {
        console.error('Error creating project:', error);
        throw new Error('Error creating project');
    }

    revalidatePath(`/home/${project.user_id}/projects`, 'page');
    console.log('Project created successfully');
    return { success: true };

},

{
    auth: true,
    schema: CreateProjectSchema,
}
);

export const GetProjectsAction = enhanceAction(
    async (data: GetProjectsFormData) => {

        const client = getSupabaseServerClient();
        const {data: project, error} = await client
            .from('projects')
            .select('*')
            .eq('id', data.id)
            .eq('account_id', data.account_id)
            .eq('user_id', data.user_id);

        if (error) {
            console.error('Error fetching projects:', error);
            throw new Error('Error fetching projects');
        }

        if (!project) {
            return null;
        }

        const parsedProjects = DetailProjectSchema.safeParse(project);
        if (!parsedProjects.success) {
            console.error('Error parsing projects:', parsedProjects.error);
            throw new Error('Error parsing projects');
        }

        return parsedProjects.data
    }, 
    
    {
        auth: true,
        schema: GetProjectsSchema,
    }
)


export const UpdateProjectAction = enhanceAction(
    async (project: UpdateProjectActionData) => {
        const client = getSupabaseServerClient();

        const {id, account_id, user_id, ...rest} = project;

        const projectData = {
            name: rest.name,
            description: rest.description || null,
            updated_at: new Date().toISOString(),           
        }

        const { error } = await client
            .from('projects')
            .update(projectData)
            .eq('id', id)
            .eq('account_id', account_id)
            .eq('user_id', user_id);

        if (error) {
            console.error('Error updating project:', error);
            throw new Error('Error updating project');
        }
        
        revalidatePath(`/home/${user_id}/projects', 'page`);
        console.log('Project updated successfully');
        return { success: true };
    },
    {
        auth: true,
        schema: UpdateProjectSchema,
    }
);

export const DeleteProjectAction = enhanceAction(
    async (project: DeleteProjectFormData) => {
        const client = getSupabaseServerClient();
        const { error } = await client
            .from('projects')
            .delete()
            .eq('id', project.id)
            .eq('account_id', project.account_id)
            .eq('user_id', project.user_id);

        if (error) {
            console.error('Error deleting project:', error);
            throw new Error('Error deleting project');
        }
        revalidatePath(`/home/${project.user_id}/projects`, 'page');
        console.log('Project deleted successfully');
        return { success: true };
    },
    {
        auth: true,
        schema: DeleteProjectSchema,
    }
);