/*
 * -------------------------------------------------------
 * Migration: Update Subtasks RLS Policies to depend on task_id
 * -------------------------------------------------------
 */
-- Clean previous policies on subtasks table
DROP POLICY IF EXISTS "subtasks_read" ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_insert" ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_update" ON public.subtasks;
DROP POLICY IF EXISTS "subtasks_delete" ON public.subtasks;

-- Read: A user can read subtasks of their own tasks, or all subtasks if their role grants `tasks.read.all`
CREATE POLICY "subtasks_read" ON public.subtasks
FOR SELECT TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.tasks t
        WHERE t.id = subtasks.task_id
          AND (
              t.user_id = auth.uid()
              OR EXISTS (
                  SELECT 1
                  FROM public.accounts_memberships am
                  JOIN public.role_permissions rp ON am.account_role = rp.role
                  WHERE am.account_id = t.account_id
                    AND am.user_id = auth.uid()
                    AND rp.permission = 'tasks.read.all'::public.app_permissions
              )
          )
    )
);

-- Insert: A user can insert subtasks only for their own tasks
CREATE POLICY "subtasks_insert" ON public.subtasks
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.tasks t
        WHERE t.id = subtasks.task_id
          AND t.user_id = auth.uid()
    )
);

-- Update: A user can update subtasks of their own tasks, or all subtasks if their role grants `tasks.manage.all`
CREATE POLICY "subtasks_update" ON public.subtasks
FOR UPDATE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.tasks t
        WHERE t.id = subtasks.task_id
          AND (
              t.user_id = auth.uid()
              OR EXISTS (
                  SELECT 1
                  FROM public.accounts_memberships am
                  JOIN public.role_permissions rp ON am.account_role = rp.role
                  WHERE am.account_id = t.account_id
                    AND am.user_id = auth.uid()
                    AND rp.permission = 'tasks.manage.all'::public.app_permissions
              )
          )
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.tasks t
        WHERE t.id = subtasks.task_id
          AND (
              t.user_id = auth.uid()
              OR EXISTS (
                  SELECT 1
                  FROM public.accounts_memberships am
                  JOIN public.role_permissions rp ON am.account_role = rp.role
                  WHERE am.account_id = t.account_id
                    AND am.user_id = auth.uid()
                    AND rp.permission = 'tasks.manage.all'::public.app_permissions
              )
          )
    )
);

-- Delete: A user can delete subtasks of their own tasks, or all subtasks if their role grants `tasks.manage.all`
CREATE POLICY "subtasks_delete" ON public.subtasks
FOR DELETE TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM public.tasks t
        WHERE t.id = subtasks.task_id
          AND (
              t.user_id = auth.uid()
              OR EXISTS (
                  SELECT 1
                  FROM public.accounts_memberships am
                  JOIN public.role_permissions rp ON am.account_role = rp.role
                  WHERE am.account_id = t.account_id
                    AND am.user_id = auth.uid()
                    AND rp.permission = 'tasks.delete.all'::public.app_permissions
              )
          )
    )
);

-- Comments: 
COMMENT ON POLICY "subtasks_read" ON public.subtasks IS 'A user can read subtasks of their own tasks, or all subtasks if their role grants `tasks.read.all`';
COMMENT ON POLICY "subtasks_insert" ON public.subtasks IS 'A user can insert subtasks only for their own tasks';
COMMENT ON POLICY "subtasks_update" ON public.subtasks IS 'A user can update subtasks of their own tasks, or all subtasks if their role grants `tasks.manage.all`';
COMMENT ON POLICY "subtasks_delete" ON public.subtasks IS 'A user can delete subtasks of their own tasks, or all subtasks if their role grants `tasks.delete.all`';