import { z } from 'zod';

export const BaseProjectSchema = z.object({
    name: z.string().min(2, 'Name is required'),
    description: z.string().nullable(),
});

export const ProjectSchema = BaseProjectSchema.extend({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
    created_at: z.string(),
    updated_at: z.string(),
});