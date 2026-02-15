drop policy "projects_delete" on "public"."projects";

drop policy "projects_insert" on "public"."projects";

drop policy "projects_update" on "public"."projects";

drop policy "tasks_insert" on "public"."tasks";

drop policy "tasks_update" on "public"."tasks";


set check_function_bodies = off;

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

CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
 RETURNS TABLE(total integer, completed integer, pending integer)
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
        count(*) filter (where coalesce(t.completed, false))::int as completed,
        count(*) filter (where not coalesce(t.completed, false)):: int as pending
    from public.tasks t
    where t.account_id = p_account
    and (can_read_all or t.user_id = uid);
end;
$function$
;

CREATE EXTENSION IF NOT EXISTS unaccent WITH SCHEMA kit;
CREATE EXTENSION IF NOT EXISTS pg_trgm WITH SCHEMA public;

CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
RETURNS text
LANGUAGE sql
IMMUTABLE
AS $function$
  SELECT kit.unaccent($1);
$function$;

GRANT USAGE ON SCHEMA kit
  TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION kit.unaccent(text)
  TO anon, authenticated, service_role;

GRANT EXECUTE ON FUNCTION public.unaccent_inmutable(text)
  TO anon, authenticated, service_role;


create policy "projects_delete"
on "public"."projects"
as permissive
for delete
to authenticated
using (has_role_on_account(account_id, 'owner'::character varying));


create policy "projects_insert"
on "public"."projects"
as permissive
for insert
to authenticated
with check (((user_id = auth.uid()) AND has_role_on_account(account_id, 'owner'::character varying)));


create policy "projects_update"
on "public"."projects"
as permissive
for update
to authenticated
using (has_role_on_account(account_id, 'owner'::character varying))
with check (has_role_on_account(account_id, 'owner'::character varying));


create policy "tasks_insert"
on "public"."tasks"
as permissive
for insert
to authenticated
with check (((EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.create.own'::app_permissions, 'tasks.manage.all'::app_permissions]))))) AND (EXISTS ( SELECT 1
   FROM accounts_memberships am2
  WHERE ((am2.account_id = tasks.account_id) AND (am2.user_id = tasks.user_id)))) AND ((user_id = auth.uid()) OR (EXISTS ( SELECT 1
   FROM (accounts_memberships am3
     JOIN role_permissions rp2 ON (((am3.account_role)::text = (rp2.role)::text)))
  WHERE ((am3.account_id = tasks.account_id) AND (am3.user_id = auth.uid()) AND (rp2.permission = 'tasks.manage.all'::app_permissions))))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = tasks.project_id) AND (p.account_id = tasks.account_id)))))));


create policy "tasks_update"
on "public"."tasks"
as permissive
for update
to authenticated
using ((((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.create.own'::app_permissions, 'tasks.manage.all'::app_permissions])))))) OR (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = 'tasks.manage.all'::app_permissions))))))
with check ((((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.create.own'::app_permissions, 'tasks.manage.all'::app_permissions])))))) OR ((EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = 'tasks.manage.all'::app_permissions)))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = tasks.project_id) AND (p.account_id = tasks.account_id))))))));



