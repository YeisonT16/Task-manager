ALTER TABLE public.subtasks
DROP COLUMN IF EXISTS account_id;

-- Create index for task_id in subtasks table search
CREATE INDEX IF NOT EXISTS subtasks_task_id_idx ON public.subtasks (task_id);

-- Add comment to task_id column in subtasks table
COMMENT ON COLUMN public.subtasks.task_id IS 'References the parent (task_id) of the subtask.';