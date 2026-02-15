drop policy "tasks_delete" on "public"."tasks";

drop policy "tasks_insert" on "public"."tasks";

drop policy "tasks_read" on "public"."tasks";

drop policy "tasks_update" on "public"."tasks";

create policy "tasks_delete"
on "public"."tasks"
as permissive
for delete
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


create policy "tasks_insert"
on "public"."tasks"
as permissive
for insert
to authenticated
with check ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


create policy "tasks_read"
on "public"."tasks"
as permissive
for select
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));


create policy "tasks_update"
on "public"."tasks"
as permissive
for update
to authenticated
using ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))))
with check ((account_id IN ( SELECT accounts_memberships.account_id
   FROM accounts_memberships
  WHERE (accounts_memberships.user_id = auth.uid()))));



