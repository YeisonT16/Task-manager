import { z } from 'zod';
import { BaseProjectSchema } from './project';

export const DetailProjectSchema = BaseProjectSchema.extend({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
});

export type DetailProjectFormData = z.infer<typeof DetailProjectSchema>;