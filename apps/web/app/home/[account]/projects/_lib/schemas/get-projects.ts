import { z } from 'zod';


export const GetProjectsSchema = z.object({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
})

export type GetProjectsFormData = z.infer<typeof GetProjectsSchema>