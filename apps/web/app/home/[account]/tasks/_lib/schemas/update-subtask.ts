import { z } from 'zod';
import { CreateSubtaskFormSchema } from './create-subtask';

export const UpdateSubtaskFormSchema = CreateSubtaskFormSchema.extend({
    id: z.string().uuid(),
    completed: z.boolean(),
});

export const UpdateSubtaskActionSchema = UpdateSubtaskFormSchema.extend({
    task_id: z.string().uuid(),
    user_id: z.string().uuid(),
});

export type UpdateSubtaskFormData = z.infer<typeof UpdateSubtaskFormSchema>;
export type UpdateSubtaskActionData = z.infer<typeof UpdateSubtaskActionSchema>;