
set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.update_task_status(p_task_id uuid, p_account_id uuid, p_new_status text)
 RETURNS TABLE(id uuid, status text, updated_at timestamp with time zone)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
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
$function$
;

CREATE OR REPLACE FUNCTION public.prevent_task_owner_change()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    IF NEW.user_id <> OLD.user_id OR NEW.account_id <> OLD.account_id THEN
        RAISE EXCEPTION 'Cannot change task owner or account_id';
    END IF;
    RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.search_tasks(term text, p_account_id uuid, p_user_id uuid, p_can_read_all boolean)
 RETURNS SETOF tasks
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
$function$
;

CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
 RETURNS TABLE(total integer, to_do integer, in_progress integer, completed integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
    can_read_all boolean;
    uid uuid := auth.uid();
begin
    -- Asegurar que el usuario esté autenticado
    if uid is null then
        raise insufficient_privilege using message = 'authentication required';
    end if;

    -- 🚨 Antes: 'tasks.read'
    -- Ahora usamos el permiso real del enum: 'tasks.read.all'
    select public.has_permission(
        uid,
        p_account,
        'tasks.read.all'::public.app_permissions
    )
    into can_read_all;
    

    return query
    select
        count(*)::int as total,
        count(*) filter (where t.status = 'to_do')::int as to_do,
        count(*) filter (where t.status = 'in_progress')::int as in_progress,
        count(*) filter (where t.status = 'completed')::int as completed
    from public.tasks t
    where t.account_id = p_account
    and (can_read_all or t.user_id = uid);
end;
$function$
;

CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT kit.unaccent($1);
$function$
;


-- update status (cliente)
revoke all on function public.update_task_status(uuid, uuid, text) from public;
grant execute on function public.update_task_status(uuid, uuid, text) to authenticated;

-- contador (cliente)
revoke all on function public.tasks_counts(uuid) from public;
grant execute on function public.tasks_counts(uuid) to authenticated;

-- search_tasks (cliente)
revoke all on function public.search_tasks(text, uuid, uuid, boolean) from public;
grant execute on function public.search_tasks(text, uuid, uuid, boolean) to authenticated;
