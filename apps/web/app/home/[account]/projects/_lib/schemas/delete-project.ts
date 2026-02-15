import { z } from 'zod';

export const DeleteProjectSchema = z.object({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
}); 

export type DeleteProjectFormData = z.infer<typeof DeleteProjectSchema>;