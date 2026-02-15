create extension if not exists unaccent with schema kit;
create extension if not exists "pg_trgm" with schema "public" version '1.6';

drop index if exists "public"."tasks_title_search_idx";

set check_function_bodies = off;

drop index if exists public.tasks_trgm_unaccent_idx;
drop index if exists "public"."tasks_title_search_idx";


CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select kit.unaccent($1);
$function$
;

CREATE INDEX IF NOT EXISTS 
  tasks_trgm_unaccent_idx 
  ON public.tasks USING gin (
    (public.unaccent_inmutable(title)) gin_trgm_ops, 
    (public.unaccent_inmutable(description)) gin_trgm_ops);


CREATE OR REPLACE FUNCTION public.search_tasks(term text, p_account_id uuid, p_user_id uuid, p_can_read_all boolean)
 RETURNS SETOF tasks
 LANGUAGE sql
 STABLE
AS $function$
  select *
  from public.tasks t
  where t.account_id = p_account_id
    and (
      p_can_read_all
      or t.user_id = p_user_id
    )
    and (
        public.unaccent_inmutable(t.title) ilike '%' || public.unaccent_inmutable(term) || '%'
        or public.unaccent_inmutable(t.description) ilike '%' || public.unaccent_inmutable(term) || '%'
      )
  order by t.created_at desc;
$function$
;


CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
 RETURNS TABLE(total integer, completed integer, pending integer)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
    -- Asegurar que el usuario esté autenticado
    if auth.uid() is null then
        raise insufficient_privilege using message = 'authentication required';
    end if;

    -- 🚨 Antes: 'tasks.read'
    -- Ahora usamos el permiso real del enum: 'tasks.read.all'
    if not public.has_permission(
        auth.uid(),
        p_account,
        'tasks.read.all'::public.app_permissions
    ) then
        raise insufficient_privilege using message = 'User lacks permission tasks.read.all for the account';
    end if;

    return query
    select
        count(*)::int as total,
        count(*) filter (where coalesce(t.completed, false))::int as completed,
        count(*) filter (where not coalesce(t.completed, false)):: int as pending
    from public.tasks t
    where t.account_id = p_account;
end;
$function$
;


