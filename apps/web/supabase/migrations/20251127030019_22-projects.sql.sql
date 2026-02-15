drop policy "tasks_insert" on "public"."tasks";

drop policy "tasks_update" on "public"."tasks";

drop function if exists "public"."subtasks_set_account_id"();

drop index if exists "public"."tasks_account_id_idx";

drop index if exists "public"."tasks_user_id_idx";

create table "public"."projects" (
    "id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "description" text,
    "account_id" uuid not null,
    "user_id" uuid not null,
    "created_at" timestamp with time zone not null default now(),
    "updated_at" timestamp with time zone not null default now()
);


alter table "public"."projects" enable row level security;

alter table "public"."tasks" add column "project_id" uuid;

CREATE UNIQUE INDEX projects_account_id_id_unique ON public.projects USING btree (account_id, id);

CREATE INDEX projects_account_id_idx ON public.projects USING btree (account_id);

CREATE UNIQUE INDEX projects_pkey ON public.projects USING btree (id);

CREATE INDEX projects_user_idx ON public.projects USING btree (account_id, user_id);

alter table "public"."projects" add constraint "projects_pkey" PRIMARY KEY using index "projects_pkey";

alter table "public"."projects" add constraint "projects_account_id_fkey" FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE not valid;

alter table "public"."projects" validate constraint "projects_account_id_fkey";

alter table "public"."projects" add constraint "projects_account_id_id_unique" UNIQUE using index "projects_account_id_id_unique";

alter table "public"."projects" add constraint "projects_membership_fk" FOREIGN KEY (user_id, account_id) REFERENCES accounts_memberships(user_id, account_id) ON DELETE CASCADE not valid;

alter table "public"."projects" validate constraint "projects_membership_fk";

alter table "public"."projects" add constraint "projects_user_id_fkey" FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE not valid;

alter table "public"."projects" validate constraint "projects_user_id_fkey";

alter table "public"."tasks" add constraint "tasks_project_fk" FOREIGN KEY (account_id, project_id) REFERENCES projects(account_id, id) ON DELETE CASCADE not valid;

alter table "public"."tasks" validate constraint "tasks_project_fk";

set check_function_bodies = off;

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

grant delete on table "public"."projects" to "anon";

grant insert on table "public"."projects" to "anon";

grant references on table "public"."projects" to "anon";

grant select on table "public"."projects" to "anon";

grant trigger on table "public"."projects" to "anon";

grant truncate on table "public"."projects" to "anon";

grant update on table "public"."projects" to "anon";

grant delete on table "public"."projects" to "authenticated";

grant insert on table "public"."projects" to "authenticated";

grant references on table "public"."projects" to "authenticated";

grant select on table "public"."projects" to "authenticated";

grant trigger on table "public"."projects" to "authenticated";

grant truncate on table "public"."projects" to "authenticated";

grant update on table "public"."projects" to "authenticated";

grant delete on table "public"."projects" to "service_role";

grant insert on table "public"."projects" to "service_role";

grant references on table "public"."projects" to "service_role";

grant select on table "public"."projects" to "service_role";

grant trigger on table "public"."projects" to "service_role";

grant truncate on table "public"."projects" to "service_role";

grant update on table "public"."projects" to "service_role";

create policy "projects_delete"
on "public"."projects"
as permissive
for delete
to authenticated
using ((has_role_on_account(account_id, 'owner'::character varying) OR has_role_on_account(account_id)));


create policy "projects_insert"
on "public"."projects"
as permissive
for insert
to authenticated
with check (((user_id = auth.uid()) AND (has_role_on_account(account_id, 'owner'::character varying) OR has_role_on_account(account_id))));


create policy "projects_select"
on "public"."projects"
as permissive
for select
to authenticated
using (has_role_on_account(account_id));


create policy "projects_update"
on "public"."projects"
as permissive
for update
to authenticated
using ((has_role_on_account(account_id, 'owner'::character varying) OR has_role_on_account(account_id)))
with check ((has_role_on_account(account_id, 'owner'::character varying) OR has_role_on_account(account_id)));


create policy "tasks_insert"
on "public"."tasks"
as permissive
for insert
to authenticated
with check (((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = tasks.project_id) AND (p.account_id = tasks.account_id)))))));


create policy "tasks_update"
on "public"."tasks"
as permissive
for update
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))))
with check (((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))) AND ((project_id IS NULL) OR (EXISTS ( SELECT 1
   FROM projects p
  WHERE ((p.id = tasks.project_id) AND (p.account_id = tasks.account_id)))))));



