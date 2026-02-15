ALTER TABLE public.subtasks
ADD COLUMN IF NOT EXISTS description text;

ALTER TABLE public.subtasks
ADD COLUMN IF NOT EXISTS user_id uuid;
--add user_id to subtask from existing parent task
UPDATE public.subtasks s
SET user_id = t.user_id
FROM public.tasks t
WHERE s.task_id = t.id
    AND s.user_id IS NULL;
-- Do user_id required and add the foreign key
ALTER TABLE public.subtasks
ALTER COLUMN user_id SET NOT NULL,
ADD CONSTRAINT subtasks_user_id_fkey
    FOREIGN KEY (user_id) REFERENCES auth.users (id)
    ON DELETE CASCADE;
--Delete column due_date of subtasks (it is not longer user)
ALTER TABLE public.subtasks
DROP COLUMN IF EXISTS due_date;
--Index and comments
CREATE INDEX IF NOT EXISTS subtasks_user_id_idx
    ON public.subtasks(user_id);

COMMENT ON COLUMN public.subtasks.description IS 'Optional description for the subtask.';
COMMENT ON COLUMN public.subtasks.user_id IS 'Owner of the parent task for this subtask';
