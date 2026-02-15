import { z } from 'zod';
import { BaseProjectSchema } from './project';

export const CreateProjectFormSchema = BaseProjectSchema;

export const CreateProjectSchema = BaseProjectSchema.extend({
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),

});

export type CreateProjectFormData = z.infer<typeof CreateProjectFormSchema>;
export type CreateProjectActionData = z.infer<typeof CreateProjectSchema>;
