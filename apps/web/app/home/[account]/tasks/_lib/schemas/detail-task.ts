import { z } from 'zod'
import { BaseTaskSchema } from './task'


export const DetailTaskSchema = BaseTaskSchema.extend({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    created_at: z.string(),
    updated_at: z.string(),
})

export type DetailTaskFormData = z.infer<typeof DetailTaskSchema>
