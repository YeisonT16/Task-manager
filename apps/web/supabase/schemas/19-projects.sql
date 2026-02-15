
--- Create projects table
CREATE TABLE IF NOT EXISTS public.projects (
    id uuid DEFAULT gen_random_uuid(),
    name text NOT NULL,
    description text,
    account_id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    updated_at timestamptz NOT NULL DEFAULT NOW(),
-- Define constraints for foreign keys
    CONSTRAINT projects_pkey primary KEY (id),
-- Foreign key constraints to link to accounts and users
    CONSTRAINT projects_account_id_fkey
        FOREIGN KEY (account_id)
        REFERENCES public.accounts (id)
        ON DELETE CASCADE,

    CONSTRAINT projects_user_id_fkey
        FOREIGN KEY (user_id)
        REFERENCES auth.users (id)
        ON DELETE CASCADE,
-- Foreign key constraint to ensure user is a member of the account
    CONSTRAINT projects_membership_fk
        FOREIGN KEY ( user_id, account_id)
        REFERENCES public.accounts_memberships (user_id, account_id)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS projects_account_id_idx 
ON public.projects (account_id);

CREATE INDEX IF NOT EXISTS projects_user_idx
ON public.projects (account_id, user_id);

ALTER TABLE public.projects
    ADD CONSTRAINT projects_account_id_id_unique
    UNIQUE (account_id, id);

ALTER TABLE public.projects 
ENABLE ROW LEVEL SECURITY;

--update policies insert and update on tasks to include project checks

DROP POLICY IF EXISTS "projects_insert" ON public.projects;
DROP POLICY IF EXISTS "projects_update" ON public.projects;
DROP POLICY IF EXISTS "projects_select" ON public.projects;
DROP POLICY IF EXISTS "projects_delete" ON public.projects;

CREATE POLICY "projects_select"
ON public.projects
FOR SELECT
TO authenticated
USING (
    public.has_role_on_account (account_id)
);

-- INSERT: owner o superior pueden crear proyectos
CREATE POLICY "projects_insert"
ON public.projects
FOR INSERT
TO authenticated
WITH CHECK (
    user_id = auth.uid()
    AND public.has_role_on_account(account_id, 'owner')
);

-- UPDATE: owner o superior pueden editar proyectos
CREATE POLICY "projects_update"
ON public.projects
FOR UPDATE
TO authenticated
USING (
    public.has_role_on_account (account_id, 'owner')
)
WITH CHECK (
    public.has_role_on_account (account_id, 'owner')
);

-- DELETE: owner o superior pueden borrar proyectos
CREATE POLICY "projects_delete"
ON public.projects
FOR DELETE
TO authenticated
USING (
    public.has_role_on_account (account_id, 'owner')
);