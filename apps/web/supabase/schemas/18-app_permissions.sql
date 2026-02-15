DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'app_permissions') THEN 
        CREATE TYPE public.app_permissions AS ENUM (
            'tasks.read.own',
            'tasks.create.own',
            'tasks.read.all',
            'tasks.manage.all',
            'tasks.delete.all'
        );
    END IF;
END $$ language plpgsql;

DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'app_permissions' AND e.enumlabel = 'tasks.read.own'
    ) THEN 
        ALTER TYPE public.app_permissions ADD VALUE 'tasks.read.own';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'app_permissions' AND e.enumlabel = 'tasks.create.own'
    ) THEN
        ALTER TYPE public.app_permissions ADD VALUE 'tasks.create.own';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'app_permissions' AND e.enumlabel = 'tasks.read.all'
    ) THEN
        ALTER TYPE public.app_permissions ADD VALUE 'tasks.read.all';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'app_permissions' AND e.enumlabel = 'tasks.manage.all'
    ) THEN
        ALTER TYPE public.app_permissions ADD VALUE 'tasks.manage.all';
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_enum e JOIN pg_type t ON e.enumtypid = t.oid
        WHERE t.typname = 'app_permissions' AND e.enumlabel = 'tasks.delete.all'
    ) THEN
        ALTER TYPE public.app_permissions ADD VALUE 'tasks.delete.all';
    END IF;
    END $$ language plpgsql;

CREATE INDEX IF NOT EXISTS role_permissions_role_permission_idx ON public.role_permissions (role, permission);
CREATE INDEX IF NOT EXISTS accounts_memberships_account_user_idx ON public.accounts_memberships (account_id, user_id);