/*
 * -------------------------------------------------------
 * Migration: Add user_id to tasks and update RLS policies
 * -------------------------------------------------------
 *
 * This migration:
 *  - Adds a user_id column to the tasks table
 *  - Updates Row-Level Security (RLS) policies
 *  - Seeds role permissions for task management
 */

-- 1️⃣ Add user_id column to tasks table
ALTER TABLE public.tasks
ADD COLUMN IF NOT EXISTS user_id uuid 
REFERENCES auth.users(id) ON DELETE CASCADE;

COMMENT ON COLUMN public.tasks.user_id IS 'References the user who created the task within the account.';

UPDATE public.tasks t
SET user_id = a.primary_owner_user_id
FROM public.accounts a
WHERE t.account_id = a.id
    AND t.user_id IS NULL;

WITH pick AS (
    SELECT DISTINCT ON (am.account_id)
        am.account_id,
        am.user_id AS chosen_user_id
    FROM public.accounts_memberships am
    ORDER BY am.account_id, am.user_id
)
UPDATE public.tasks t
SET user_id = p.chosen_user_id
FROM pick p
WHERE t.account_id = p.account_id
    AND t.user_id IS NULL;

ALTER TABLE public.tasks
ALTER COLUMN user_id SET NOT NULL;

ALTER TABLE public.tasks
ADD CONSTRAINT tasks_membership_fk
FOREIGN KEY (account_id, user_id)
REFERENCES public.accounts_memberships(account_id, user_id)
ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS tasks_user_id_idx ON public.tasks (account_id, user_id);
-- 2️⃣ Drop old task policies
DROP POLICY IF EXISTS "tasks_read" ON public.tasks;
DROP POLICY IF EXISTS "tasks_insert" ON public.tasks;
DROP POLICY IF EXISTS "tasks_update" ON public.tasks;
DROP POLICY IF EXISTS "tasks_delete" ON public.tasks;

-- 3️⃣ Create improved Row-Level Security (RLS) policies for the tasks table

-- 👁️ READ: A user can view their own tasks, or all tasks if their role grants `tasks.read.all`
CREATE POLICY "tasks_read" ON public.tasks
FOR SELECT TO authenticated
USING (
    user_id = auth.uid() 
    OR EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = tasks.account_id
          AND am.user_id = auth.uid()
          AND rp.permission = 'tasks.read.all'::public.app_permissions
    )
);

-- INSERT: A user can insert tasks in accounts whrere they are a member
CREATE POLICY "tasks_insert" ON public.tasks
FOR INSERT TO authenticated
WITH CHECK (
    account_id IN (
        SELECT account_id
        FROM public.accounts_memberships
        WHERE user_id = auth.uid()
    )
    AND user_id = auth.uid()
);

-- ✏️ UPDATE: A user can update their own tasks, or any tasks if their role grants `tasks.update.all`
CREATE POLICY "tasks_update" ON public.tasks
FOR UPDATE TO authenticated
USING (
    user_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = tasks.account_id
          AND am.user_id = auth.uid()
          AND rp.permission = 'tasks.manage.all'::public.app_permissions
    )
)
WITH CHECK (
    (
        user_id = auth.uid()
        AND account_id IN (
            SELECT account_id
            FROM public.accounts_memberships
            WHERE user_id = auth.uid()
        )
    )
    OR EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = tasks.account_id
          AND am.user_id = auth.uid()
          AND rp.permission = 'tasks.manage.all'::public.app_permissions
    )
);

-- 🗑️ DELETE: A user can delete their own tasks, or any tasks if their role grants `tasks.delete.all`
CREATE POLICY "tasks_delete" ON public.tasks
FOR DELETE TO authenticated
USING (
    user_id = auth.uid()
    OR EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = tasks.account_id
          AND am.user_id = auth.uid()
          AND rp.permission = 'tasks.delete.all'::public.app_permissions
    )
);

-- Re-enable RLS on tasks table
ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- 4️⃣ Seed role permissions for task management (idempotent)
INSERT INTO public.role_permissions (role, permission)
VALUES
    ('owner', 'tasks.read.all'),
    ('owner', 'tasks.manage.all'),
    ('owner', 'tasks.delete.all'),
    ('member', 'tasks.create.own'),
    ('member', 'tasks.read.own')
ON CONFLICT (role, permission) DO NOTHING;

-- 6️⃣ Comments for clarity
COMMENT ON POLICY "tasks_read"   ON public.tasks IS 'Allows users to view their own tasks or all if role grants tasks.read.all.';
COMMENT ON POLICY "tasks_insert" ON public.tasks IS 'Allows users to create tasks only in accounts they belong to.';
COMMENT ON POLICY "tasks_update" ON public.tasks IS 'Allows users to edit their own tasks or all if role grants tasks.manage.all.';
COMMENT ON POLICY "tasks_delete" ON public.tasks IS 'Allows users to delete their own tasks or all if role grants tasks.delete.all.';

-- 7️⃣: Helpful indexes for performance
CREATE INDEX IF NOT EXISTS tasks_account_user_idx ON public.tasks (account_id, user_id);
CREATE INDEX IF NOT EXISTS role_permissions_role_permission_idx ON public.role_permissions (role, permission);
CREATE INDEX IF NOT EXISTS accounts_memberships_account_user_idx ON public.accounts_memberships (account_id, user_id);
