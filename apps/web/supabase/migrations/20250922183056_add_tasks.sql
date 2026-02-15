create table "public"."tasks" (
    "id" uuid not null default gen_random_uuid(),
    "title" text not null,
    "description" text,
    "completed" boolean default false,
    "priority" text default 'medium'::text,
    "due_date" timestamp with time zone,
    "account_id" uuid not null,
    "created_at" timestamp with time zone default now(),
    "updated_at" timestamp with time zone default now()
);


alter table "public"."tasks" enable row level security;

CREATE INDEX tasks_account_id_idx ON public.tasks USING btree (account_id);

CREATE UNIQUE INDEX tasks_pkey ON public.tasks USING btree (id);

CREATE INDEX tasks_title_search_idx ON public.tasks USING gin (to_tsvector('english'::regconfig, title));

alter table "public"."tasks" add constraint "tasks_pkey" PRIMARY KEY using index "tasks_pkey";

alter table "public"."tasks" add constraint "tasks_account_id_fkey" FOREIGN KEY (account_id) REFERENCES accounts(id) ON DELETE CASCADE not valid;

alter table "public"."tasks" validate constraint "tasks_account_id_fkey";

alter table "public"."tasks" add constraint "tasks_priority_check" CHECK ((priority = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text]))) not valid;

alter table "public"."tasks" validate constraint "tasks_priority_check";

grant delete on table "public"."tasks" to "anon";

grant insert on table "public"."tasks" to "anon";

grant references on table "public"."tasks" to "anon";

grant select on table "public"."tasks" to "anon";

grant trigger on table "public"."tasks" to "anon";

grant truncate on table "public"."tasks" to "anon";

grant update on table "public"."tasks" to "anon";

grant delete on table "public"."tasks" to "authenticated";

grant insert on table "public"."tasks" to "authenticated";

grant references on table "public"."tasks" to "authenticated";

grant select on table "public"."tasks" to "authenticated";

grant trigger on table "public"."tasks" to "authenticated";

grant truncate on table "public"."tasks" to "authenticated";

grant update on table "public"."tasks" to "authenticated";

grant delete on table "public"."tasks" to "service_role";

grant insert on table "public"."tasks" to "service_role";

grant references on table "public"."tasks" to "service_role";

grant select on table "public"."tasks" to "service_role";

grant trigger on table "public"."tasks" to "service_role";

grant truncate on table "public"."tasks" to "service_role";

grant update on table "public"."tasks" to "service_role";

create policy "tasks_delete"
on "public"."tasks"
as permissive
for delete
to authenticated
using ((account_id = ( SELECT auth.uid() AS uid)));


create policy "tasks_insert"
on "public"."tasks"
as permissive
for insert
to authenticated
with check ((account_id = ( SELECT auth.uid() AS uid)));


create policy "tasks_read"
on "public"."tasks"
as permissive
for select
to authenticated
using ((account_id = ( SELECT auth.uid() AS uid)));


create policy "tasks_update"
on "public"."tasks"
as permissive
for update
to authenticated
using ((account_id = ( SELECT auth.uid() AS uid)))
with check ((account_id = ( SELECT auth.uid() AS uid)));



