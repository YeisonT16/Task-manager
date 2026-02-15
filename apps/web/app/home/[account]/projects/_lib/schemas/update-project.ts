import { z } from 'zod';
import { BaseProjectSchema } from './project';

export const UpdateProjectFormSchema = BaseProjectSchema.partial().required({
    name: true,
});

export const UpdateProjectSchema = UpdateProjectFormSchema.extend({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
    updated_at: z.string(),
});
export type UpdateProjectFormData = z.infer<typeof UpdateProjectFormSchema>;
export type UpdateProjectActionData = z.infer<typeof UpdateProjectSchema>;