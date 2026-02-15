import { z } from "zod";
import { BaseTaskSchema } from "./task";


export const UpdateTaskFormSchema = BaseTaskSchema.extend({
    id: z.string().uuid(),
})

export const UpdateTaskActionSchema = UpdateTaskFormSchema.extend({
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
})
export type UpdateTaskFormData = z.infer<typeof UpdateTaskFormSchema>;
export type UpdateTaskActionData = z.infer<typeof UpdateTaskActionSchema>;
