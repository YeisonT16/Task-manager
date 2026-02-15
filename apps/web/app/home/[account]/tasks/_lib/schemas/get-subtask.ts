import { z } from 'zod';

export const GetSubtaskSchema = z.object({
    id: z.string().uuid(),
    task_id: z.string().uuid(),
    user_id: z.string().uuid(),
});

export type GetSubtaskFormData = z.infer<typeof GetSubtaskSchema>;