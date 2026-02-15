import { z } from "zod";

export const DeleteTaskSchema = z.object({
    id: z.string().uuid(),
    account_id: z.string().uuid(),
    user_id: z.string().uuid(),
});

export type DeleteTaskFormData = z.infer<typeof DeleteTaskSchema>;
