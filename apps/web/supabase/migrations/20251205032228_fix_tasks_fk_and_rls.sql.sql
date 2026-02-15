drop policy "tasks_delete" on "public"."tasks";

drop policy "tasks_read" on "public"."tasks";

alter table "public"."tasks" drop constraint "tasks_membership_fk";

alter table "public"."tasks" 
  add constraint "tasks_membership_fk" 
  FOREIGN KEY (user_id, account_id) 
  REFERENCES accounts_memberships(user_id, account_id) 
  ON DELETE CASCADE not valid;

alter table "public"."tasks" validate constraint "tasks_membership_fk";

set check_function_bodies = off;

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

CREATE OR REPLACE FUNCTION public.unaccent_inmutable(text)
 RETURNS text
 LANGUAGE sql
 IMMUTABLE
AS $function$
  select kit.unaccent($1);
$function$
;

create policy "tasks_delete"
on "public"."tasks"
as permissive
for delete
to authenticated
using ((((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.create.own'::app_permissions, 'tasks.manage.all'::app_permissions, 'tasks.delete.all'::app_permissions])))))) OR (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.delete.all'::app_permissions, 'tasks.manage.all'::app_permissions])))))));


create policy "tasks_read"
on "public"."tasks"
as permissive
for select
to authenticated
using ((((user_id = auth.uid()) AND (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.read.own'::app_permissions, 'tasks.create.own'::app_permissions, 'tasks.manage.all'::app_permissions])))))) OR (EXISTS ( SELECT 1
   FROM (accounts_memberships am
     JOIN role_permissions rp ON (((am.account_role)::text = (rp.role)::text)))
  WHERE ((am.account_id = tasks.account_id) AND (am.user_id = auth.uid()) AND (rp.permission = ANY (ARRAY['tasks.read.all'::app_permissions, 'tasks.manage.all'::app_permissions, 'tasks.delete.all'::app_permissions])))))));



