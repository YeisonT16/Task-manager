import { z } from 'zod';
import { BaseTaskSchema } from './task';


export const CreateSubtaskFormSchema = BaseTaskSchema.pick({
    title: true,
    description: true,
})

export const CreateSubtaskSchema = CreateSubtaskFormSchema.extend({
    completed: z.boolean(),
    task_id: z.string().uuid(),
    user_id: z.string().uuid(),
});

export type CreateSubtaskFormData = z.infer<typeof CreateSubtaskFormSchema>
export type CreateSubtaskActionData = z.infer<typeof CreateSubtaskSchema>;