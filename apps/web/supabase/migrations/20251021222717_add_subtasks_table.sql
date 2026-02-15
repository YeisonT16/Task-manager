drop function if exists "public"."tasks_counts"(p_account uuid);

create table "public"."subtasks" (
    "id" uuid not null default gen_random_uuid(),
    "task_id" uuid not null,
    "account_id" uuid not null,
    "title" text not null,
    "completed" boolean default false,
    "position" integer not null default 1,
    "due_date" timestamp with time zone,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
);


alter table "public"."subtasks" enable row level security;

CREATE INDEX subtasks_account_id_idx ON public.subtasks USING btree (account_id);

CREATE UNIQUE INDEX subtasks_pkey ON public.subtasks USING btree (id);

CREATE INDEX subtasks_position_idx ON public.subtasks USING btree (task_id, "position");

CREATE INDEX subtasks_task_id_idx ON public.subtasks USING btree (task_id);

CREATE INDEX subtasks_title_search_idx ON public.subtasks USING gin (to_tsvector('english'::regconfig, title));

alter table "public"."subtasks" add constraint "subtasks_pkey" PRIMARY KEY using index "subtasks_pkey";

alter table "public"."subtasks" add constraint "subtasks_position_chk" CHECK (("position" >= 1)) not valid;

alter table "public"."subtasks" validate constraint "subtasks_position_chk";

alter table "public"."subtasks" add constraint "subtasks_task_id_fkey" FOREIGN KEY (task_id) REFERENCES tasks(id) ON DELETE CASCADE not valid;

alter table "public"."subtasks" validate constraint "subtasks_task_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.subtasks_set_account_id()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
    -- toma el account_id desde la tarea padre
    select t.account_id into new.account_id
    from public.tasks t
    where t.id = new.task_id;

    if new.account_id is null then
        raise foreign_key_violation using message = 'Invalid task_id: parent task not found';
    end if;

    return new;
end;
$function$
;

CREATE OR REPLACE FUNCTION public.tasks_counts()
 RETURNS TABLE(total integer, completed integer, pending integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ 
    select
        count(*)::int as total,
        count(*) filter (where completed)::int as completed,
        count(*) filter (where not completed):: int as pending
    from public.tasks
    where account_id = auth.uid();
$function$
;

CREATE OR REPLACE FUNCTION public.tough_update_at()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
begin
    new.updated_at = now();
    return new;
end;
$function$
;

grant delete on table "public"."subtasks" to "anon";

grant insert on table "public"."subtasks" to "anon";

grant references on table "public"."subtasks" to "anon";

grant select on table "public"."subtasks" to "anon";

grant trigger on table "public"."subtasks" to "anon";

grant truncate on table "public"."subtasks" to "anon";

grant update on table "public"."subtasks" to "anon";

grant delete on table "public"."subtasks" to "authenticated";

grant insert on table "public"."subtasks" to "authenticated";

grant references on table "public"."subtasks" to "authenticated";

grant select on table "public"."subtasks" to "authenticated";

grant trigger on table "public"."subtasks" to "authenticated";

grant truncate on table "public"."subtasks" to "authenticated";

grant update on table "public"."subtasks" to "authenticated";

grant delete on table "public"."subtasks" to "service_role";

grant insert on table "public"."subtasks" to "service_role";

grant references on table "public"."subtasks" to "service_role";

grant select on table "public"."subtasks" to "service_role";

grant trigger on table "public"."subtasks" to "service_role";

grant truncate on table "public"."subtasks" to "service_role";

grant update on table "public"."subtasks" to "service_role";

create policy "subtasks_delete"
on "public"."subtasks"
as permissive
for delete
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


create policy "subtasks_insert"
on "public"."subtasks"
as permissive
for insert
to authenticated
with check ((task_id IN ( SELECT tasks.id
   FROM tasks
  WHERE (tasks.account_id IN ( SELECT accounts_memberships.account_id
           FROM accounts_memberships
          WHERE (accounts_memberships.user_id = auth.uid()))))));


create policy "subtasks_read"
on "public"."subtasks"
as permissive
for select
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


create policy "subtasks_update"
on "public"."subtasks"
as permissive
for update
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))))
with check ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


CREATE TRIGGER trg_subtasks_touch_update_at BEFORE UPDATE ON public.subtasks FOR EACH ROW EXECUTE FUNCTION tough_update_at();


