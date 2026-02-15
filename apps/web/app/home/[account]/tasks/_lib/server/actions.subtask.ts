'use server'

import { enhanceAction } from "@kit/next/actions";
import { getSupabaseServerClient } from "@kit/supabase/server-client";
import { CreateSubtaskActionData, CreateSubtaskSchema } from "../schemas/create-subtask";
import { UpdateSubtaskActionData, UpdateSubtaskActionSchema } from "../schemas/update-subtask";

export const createSubtaskAction = enhanceAction(

        async (data: CreateSubtaskActionData) => {
            const client = getSupabaseServerClient();

            const subTaskData = {
                title: data.title,
                description: data.description || null,
                task_id: data.task_id,
                user_id: data.user_id
            }

            const {data: insertedSubtask, error } = await client
                .from('subtasks')
                .insert(subTaskData)
                .select();

                if (error) {
                    console.error('Error creating subtask', error)
                    throw new Error ('Error creating Subtask')
                }

                console.log('Created Subtask succefully', insertedSubtask )
        },
        {
            auth:true,
            schema: CreateSubtaskSchema
        }
)

export const updateSuptaskAction = enhanceAction(

        async (data: UpdateSubtaskActionData) => {
            const client = getSupabaseServerClient();

            const {task_id, id, user_id, ...rest } = data;

            const subtaskData = {
                title: rest.title,
                description: rest.description,
                completed: rest.completed,
                updated_at: new Date().toISOString()
            }

            const { error } = await client
                .from('subtasks')
                .update(subtaskData)
                .eq('id', id)
                .eq('task_id', task_id)
                .eq('user_id', user_id)

            if (error) throw error;
            return { success: true };
    },
    {
        auth:true, 
        schema: UpdateSubtaskActionSchema
    }
)