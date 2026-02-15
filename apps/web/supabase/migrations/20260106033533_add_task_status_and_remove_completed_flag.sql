drop function if exists "public"."tasks_counts"(p_account uuid);

drop index if exists "public"."tasks_account_user_idx";

alter table "public"."tasks" drop column "completed";

alter table "public"."tasks" add column "status" text not null default 'to_do'::text;

alter table "public"."tasks" add constraint "tasks_status_check" CHECK ((status = ANY (ARRAY['to_do'::text, 'in_progress'::text, 'completed'::text]))) not valid;

alter table "public"."tasks" validate constraint "tasks_status_check";

set check_function_bodies = off;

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

revoke all on function public.tasks_counts(uuid) from public;
grant execute on function public.tasks_counts(uuid) to authenticated;


CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  SELECT kit.unaccent($1);
$function$
;

CREATE TRIGGER trg_prevent_task_owner_change BEFORE UPDATE ON public.tasks FOR EACH ROW EXECUTE FUNCTION prevent_task_owner_change();


