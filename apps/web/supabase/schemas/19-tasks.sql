/*
 * -------------------------------------------------------
 * Section: Tasks
 * Top-level tasks for an account (team or personal tasks).
 * -------------------------------------------------------
 */

-- Tasks table
create table if not exists public.tasks (
    id uuid primary key default gen_random_uuid(),
    title text not null,
    description text,
    completed boolean default false,
    priority text default 'medium' check (priority in ('low', 'medium', 'high')),
    due_date timestamptz,
    account_id uuid not null references public.accounts(id) on delete cascade,
    user_id uuid not null references auth.users(id) on delete cascade,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    -- usuario debe ser miembro de la cuenta
    constraint tasks_membership_fk
        foreign key (account_id, user_id)
        references public.accounts_memberships(account_id, user_id)
        on delete cascade
);

comment on column public.tasks.user_id is
  'References the user who created the task within the account.';

  -- Add project_id column to tasks

  ALTER TABLE public.tasks
    ADD COLUMN project_id uuid NULL;

-- ---------------------------------------------------------
-- RLS en tasks (read / insert / update / delete)
-- ---------------------------------------------------------

alter table public.tasks
    enable row level security;

drop policy if exists "tasks_read" on public.tasks;
drop policy if exists "tasks_insert" on public.tasks;
drop policy if exists "tasks_update" on public.tasks;
drop policy if exists "tasks_delete" on public.tasks;

-- 3) Policy: READ (select)
--    - Puede leer sus propias tareas si tiene tasks.read.own / tasks.create.own / tasks.manage.all
--    - Puede leer TODAS las tareas de la cuenta si tiene tasks.read.all / tasks.manage.all / tasks.delete.all
-----------------------------------------------------------------------------------------------------------

create policy "tasks_read" on public.tasks
for select 
to authenticated
using (
  -- Leer tareas propias
  (
    tasks.user_id = auth.uid()
    and exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.read.own'::public.app_permissions,
          'tasks.create.own'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions
        )
    )
  )
  or
  -- Leer todas las tareas de la cuenta
  (
    exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.read.all'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions,
          'tasks.delete.all'::public.app_permissions
        )
    )
  )
);

comment on policy "tasks_read" on public.tasks is
  'Miembros pueden leer sus propias tareas según rol, o todas si el rol otorga tasks.read.all / tasks.manage.all / tasks.delete.all.';

-- 4) Policy: INSERT (crear tareas)
--    - Debe ser miembro de la cuenta
--    - Debe tener tasks.create.own o tasks.manage.all
--    - El user_id de la tarea debe ser miembro de la cuenta
--    - Si NO tiene tasks.manage.all, solo puede asignar la tarea a sí mismo
------------------------------------------------------------------------------

create policy "tasks_insert" on public.tasks
for insert
to authenticated
with check (
  -- Debe ser miembro de la cuenta y tener permiso para crear tareas
   exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.create.own'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions
        )
   )
  -- El user_id de la tarea debe ser miembro de la cuenta
    and exists (
        select 1
        from public.accounts_memberships am2
        where am2.account_id = tasks.account_id
          and am2.user_id = tasks.user_id
    )
  -- Si no tiene tasks.manage.all, solo puede asignar la tarea a sí mismo
    and (
      tasks.user_id = auth.uid()
      or exists (
        select 1
        from public.accounts_memberships am3
        join public.role_permissions rp2 on am3.account_role = rp2.role
        where am3.account_id = tasks.account_id
          and am3.user_id = auth.uid()
          and rp2.permission = 'tasks.manage.all'::public.app_permissions
      )
    )
    and (
      tasks.project_id is null
      or exists (
          select 1
          from public.projects p
          where p.id = tasks.project_id
            and p.account_id = tasks.account_id
      )
    )
);

comment on policy "tasks_insert" on public.tasks is
  'Miembros pueden crear tareas según rol; si se asigna project_id, el proyecto debe existir en la misma cuenta.';

-- 5) Policy: UPDATE (editar tareas)
--    - Usuario con tasks.manage.all puede editar cualquier tarea de la cuenta
--    - Usuario con tasks.create.own puede editar SOLO sus propias tareas
--------------------------------------------------------------------------------

create policy "tasks_update" on public.tasks
for update
to authenticated
using (
  -- 
  (
    tasks.user_id = auth.uid()
    and exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.create.own'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions
        )
  )
)

or
    exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission = 'tasks.manage.all'::public.app_permissions
    )
)
with check (
  -- Mismas reglas para el check
  (
    tasks.user_id = auth.uid()
    and exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.create.own'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions
        )
  )
)
or
    exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission = 'tasks.manage.all'::public.app_permissions
    )

    and (
      tasks.project_id is null
      or exists (
          select 1
          from public.projects p
          where p.id = tasks.project_id
            and p.account_id = tasks.account_id
      )
    )
);

comment on policy "tasks_update" on public.tasks is
  'Miembros editan tareas según rol; si se asigna project_id, el proyecto debe existir en la misma cuenta.';

-- 6) Policy:DELETE (borrar tareas)
--    - Puede borrar sus propias tareas si tiene tasks.create.own / tasks.manage.all / tasks.delete.all
--    - Puede borrar cualquier tarea si tiene tasks.delete.all o tasks.manage.all
---------------------------------------------------------------------------------

create policy "tasks_delete" on public.tasks
for delete
to authenticated
using (
  -- Borrar tareas propias segun permisos
  (
    tasks.user_id = auth.uid()
    and exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.create.own'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions,
          'tasks.delete.all'::public.app_permissions
        )
    )
  )
  or
  -- Borrar cualquier tarea si tiene tasks.delete.all o tasks.manage.all
  (
    exists (
      select 1
      from public.accounts_memberships am
      join public.role_permissions rp on am.account_role = rp.role
      where am.account_id = tasks.account_id
        and am.user_id = auth.uid()
        and rp.permission in (
          'tasks.delete.all'::public.app_permissions,
          'tasks.manage.all'::public.app_permissions
        )
    )
  )
);

comment on policy "tasks_delete" on public.tasks is
  'Miembros pueden borrar sus propias tareas según rol, o cualquier tarea si el rol otorga tasks.delete.all / tasks.manage.all.';

-- Borrar índice viejo (si existe)
drop index if exists public.tasks_title_search_idx;

-- Asegurar extensiones (no toca nada si ya existen)
-- Extensiones
CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA kit;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;

-- Función wrapper
CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT kit.unaccent($1);
$function$;

-- Permisos necesarios
GRANT USAGE ON SCHEMA kit
  TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION kit.unaccent(text)
  TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.unaccent_inmutable(text)
  TO anon, authenticated, service_role;

-- Limpiar índices anteriores
drop index if exists public.tasks_title_search_idx;
drop index if exists public.tasks_trgm_unaccent_idx;


-- Índice trigram + unaccent_inmutable
create index if not exists tasks_trgm_unaccent_idx
on public.tasks using gin (
  (public.unaccent_inmutable(title)) gin_trgm_ops,
  (public.unaccent_inmutable(description)) gin_trgm_ops
);

comment on index public.tasks_trgm_unaccent_idx is
  'Trigram index on unaccented title and description for efficient search.';

-- Función de búsqueda de tareas por término/letras

CREATE OR REPLACE FUNCTION public.search_tasks(
    term           text,
    p_account_id   uuid,
    p_user_id      uuid,
    p_can_read_all boolean
)
RETURNS SETOF public.tasks
LANGUAGE sql
STABLE
AS $function$
  SELECT *
  FROM public.tasks t
  WHERE t.account_id = p_account_id
    AND (p_can_read_all OR t.user_id = p_user_id)
    AND (
      public.unaccent_inmutable(t.title) ILIKE '%' || public.unaccent_inmutable(term) || '%'
      OR public.unaccent_inmutable(t.description) ILIKE '%' || public.unaccent_inmutable(term) || '%'
    )
  ORDER BY t.created_at DESC;
$function$;

GRANT EXECUTE ON FUNCTION public.search_tasks(text, uuid, uuid, boolean)
  TO authenticated, service_role;

-- ---------------------------------------------------------
-- FK: tasks.user_id + tasks.account_id -> accounts_memberships
-- ---------------------------------------------------------

alter table public.tasks
    drop constraint if exists tasks_membership_fk;

alter table public.tasks
    add constraint tasks_membership_fk
    foreign key ( user_id, account_id)
    references public.accounts_memberships (user_id, account_id)
    on delete cascade;


-- Add foreign key constraint linking tasks to projects
alter table public.tasks 
add constraint tasks_project_fk
    foreign key (account_id, project_id)
    references public.projects (account_id, id)
    on delete cascade;

--Hacer migracion para agregar la columna para los estados de por hacer, en progreso, completada y eliminar la columna de completed
ALTER TABLE public.tasks
    ADD COLUMN status text NOT NULL DEFAULT 'to_do';

UPDATE public.tasks
SET STATUS = CASE
    WHEN completed = true THEN 'completed'
    ELSE 'to_do'
END;

ALTER TABLE public.tasks
    ADD CONSTRAINT tasks_status_check
    CHECK (status IN ('to_do', 'in_progress', 'completed'));

ALTER TABLE public.tasks
    DROP COLUMN completed;

CREATE OR REPLACE FUNCTION public.prevent_task_owner_change()
RETURNS trigger AS $$
BEGIN
    IF NEW.user_id <> OLD.user_id OR NEW.account_id <> OLD.account_id THEN
        RAISE EXCEPTION 'Cannot change task owner or account_id';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_prevent_task_owner_change ON public.tasks;

CREATE TRIGGER trg_prevent_task_owner_change
BEFORE UPDATE ON public.tasks
FOR EACH ROW
EXECUTE FUNCTION public.prevent_task_owner_change();


-- RPC para actualizar el estado de una tarea con el movimiento Kanban
CREATE OR REPLACE FUNCTION public.update_task_status(
    p_task_id uuid,
    p_account_id uuid,
    p_new_status text
)
RETURNS TABLE (
    id uuid,
    status text,
    updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY definer
SET search_path = public
AS $function$
DECLARE
    uid uuid := auth.uid();
    can_manage_all boolean:= false;
    can_update_own boolean:= false;
BEGIN
    if uid IS NULL THEN
        RAISE insufficient_privilege USING MESSAGE = 'authentication required';
    END IF;

-- Permiso: tasks.maage.all
    SELECT EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = p_account_id
          AND am.user_id = uid
          AND rp.permission = 'tasks.manage.all'::public.app_permissions
    ) INTO can_manage_all;

-- Permiso: tasks.create.own (para editar SOLO las propias)
SELECT EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        JOIN public.role_permissions rp ON am.account_role = rp.role
        WHERE am.account_id = p_account_id
          AND am.user_id = uid
          AND rp.permission = 'tasks.create.own'::public.app_permissions
    ) INTO can_update_own;

    IF NOT can_manage_all AND NOT can_update_own THEN
        RAISE insufficient_privilege USING MESSAGE = 'insufficient permissions to update task status';
    END IF;

    RETURN QUERY
    UPDATE public.tasks t
    SET 
        status = p_new_status,
        updated_at = now()
    WHERE 
      t.id = p_task_id
      AND t.account_id = p_account_id
      AND (
        --Puede actualizar cualquier tarea si tiene tasks.manage.all
          can_manage_all
          -- Si no, solo puede actualizar sus propias tareas si tiene tasks.create.own
          OR (can_update_own AND t.user_id = uid)
      )
    RETURNING t.id, t.status, t.updated_at;

    IF NOT FOUND THEN
        RAISE insufficient_privilege USING MESSAGE = 'task not found or insufficient permissions to update';
    END IF;
END;
$function$;


revoke all on function public.update_task_status(uuid, uuid, text) from public;
GRANT EXECUTE ON FUNCTION public.update_task_status(uuid, uuid, text)
  TO authenticated;