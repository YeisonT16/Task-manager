import { z } from 'zod';
import { BaseTaskSchema } from './task';

export const CreateTaskFormSchema = BaseTaskSchema;

export const CreateTaskSchema = CreateTaskFormSchema.extend({
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
});
export type CreateTaskFormData = z.infer<typeof CreateTaskFormSchema>;
export type CreateTaskActionData = z.infer<typeof CreateTaskSchema>;