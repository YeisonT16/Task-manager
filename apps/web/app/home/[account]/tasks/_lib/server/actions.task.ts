'use server';

import { revalidatePath } from 'next/cache';
import { enhanceAction } from '@kit/next/actions';
import { getSupabaseServerClient } from '@kit/supabase/server-client';
import { CreateTaskSchema, type CreateTaskActionData } from '../schemas/create-task';
import { UpdateTaskActionSchema, type UpdateTaskActionData } from '../schemas/update-task';
import { DeleteTaskSchema, type DeleteTaskFormData } from '../schemas/delete-task';
import { GetTaskFormData, GetTaskSchema} from '../schemas/get-task';
import { DetailTaskSchema } from '../schemas/detail-task';


export const createTaskAction = enhanceAction(

    async (data: CreateTaskActionData) => {

        const client = getSupabaseServerClient();
        
        
        const taskData = {
            title: data.title,
            description: data.description || null,
            due_date: data.due_date ? new Date(data.due_date).toISOString() : null,
            priority: data.priority,
            account_id: data.account_id,
            user_id: data.user_id,
            status: data.status ?? 'to_do',
            project_id: data.project_id ?? null
        }

        
        const { error } = await client
            .from('tasks')
            .insert(taskData);

        if (error) {
            console.error('Error creating task:', error);
            throw new Error('Error creating task');
        }

        
        revalidatePath(`/home/${data.account_id}/tasks`, 'page');
        console.log('Task created successfully');
        return { success: true };
    },

    {
        auth: true,
        schema: CreateTaskSchema,
    }
);

export const updateTaskAction = enhanceAction(
    async (data: UpdateTaskActionData) => {
        const client = getSupabaseServerClient();
        const { id, account_id, user_id, ...rest } = data;

        const taskData = {
            title: rest.title,
            description: rest.description ?? null,
            due_date: rest.due_date ? new Date(rest.due_date).toISOString() : null,
            priority: rest.priority,
            updated_at: new Date().toISOString(),
            status: rest.status,
            project_id: rest.project_id ?? null,            
        }
        const { error } = await client
            .from('tasks')
            .update(taskData)
            .eq('id', id)
            .eq('account_id', account_id)
            .eq('user_id', user_id)

        if (error) {
            console.error('Error updating task:', error);
            throw new Error('Error updating task');
        }


        revalidatePath(`/home/${user_id}/tasks`, 'page');
        return { success: true };
    },

    {
        auth: true,
        schema: UpdateTaskActionSchema,
    }
);

export const deleteTaskAction = enhanceAction(
    async (data: DeleteTaskFormData) => {
        const client = getSupabaseServerClient();
        const { error } = await client
            .from('tasks')
            .delete()
            .eq('id', data.id)
            .eq('account_id', data.account_id)
            .eq('user_id', data.user_id)

        if (error) throw error;

        revalidatePath(`/home/${data.account_id}/tasks`, 'page');
        return { success: true };
    },

    {
        auth: true,
        schema: DeleteTaskSchema,
    }
)

export const getTaskAction = enhanceAction(
    async (params: GetTaskFormData) => {
        const client = getSupabaseServerClient();
        const { data: row, error } = await client
            .from('tasks')
            .select('*')
            .eq('id', params.id)
            .eq('account_id', params.account_id)
            .eq('user_id', params.user_id)
            .maybeSingle();
        
        if (error) throw error;        
        if (!row) return null;
        

        const parsedTaskData = DetailTaskSchema.safeParse(row)
        if (!parsedTaskData.success) {
            throw new Error("La tarea devuelta no cumple con los parametros establecidos")
        }

        return parsedTaskData.data
    },

    {
        auth:true,
        schema: GetTaskSchema,
    }
)