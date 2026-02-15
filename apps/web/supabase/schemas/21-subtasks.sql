-- ============================================
-- Tabla subtasks (VERSIÓN FINAL ALINEADA)
-- ============================================

create table if not exists public.subtasks (
    id uuid primary key default gen_random_uuid(),
    task_id uuid not null references public.tasks(id) on delete cascade,
    title text not null,
    description text,                        -- YA EXISTE EN BD
    user_id uuid not null references auth.users(id) on delete cascade, -- YA EXISTE
    completed boolean default false,
    position int not null default 1,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    constraint subtasks_position_chk check (position >= 1)
);

-- ============================================
-- Trigger de updated_at
-- ============================================

create or replace function public.tough_update_at()
returns trigger
language plpgsql
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_subtasks_touch_update_at on public.subtasks;
create trigger trg_subtasks_touch_update_at
before update on public.subtasks
for each row execute function public.tough_update_at();

-- ============================================
-- Índices
-- ============================================

create index if not exists subtasks_task_id_idx
    on public.subtasks(task_id);

create index if not exists subtasks_position_idx
    on public.subtasks(task_id, position);

create index if not exists subtasks_title_search_idx
    on public.subtasks using gin(to_tsvector('english', title));

create index if not exists subtasks_user_id_idx
    on public.subtasks(user_id);

-- ============================================
-- RLS + POLICIES (versión nueva dependiente de task_id)
-- ============================================

alter table public.subtasks enable row level security;

-- Clean previous policies
drop policy if exists "subtasks_read"   on public.subtasks;
drop policy if exists "subtasks_insert" on public.subtasks;
drop policy if exists "subtasks_update" on public.subtasks;
drop policy if exists "subtasks_delete" on public.subtasks;

-- Read: propias tareas o todas si tiene tasks.read.all
create policy "subtasks_read" on public.subtasks
for select to authenticated
using (
    exists (
        select 1
        from public.tasks t
        where t.id = subtasks.task_id
          and (
              t.user_id = auth.uid()
              or exists (
                  select 1
                  from public.accounts_memberships am
                  join public.role_permissions rp
                        on am.account_role = rp.role
                  where am.account_id = t.account_id
                    and am.user_id = auth.uid()
                    and rp.permission = 'tasks.read.all'::public.app_permissions
              )
          )
    )
);

-- Insert: solo subtareas de sus propias tareas
create policy "subtasks_insert" on public.subtasks
for insert to authenticated
with check (
    exists (
        select 1
        from public.tasks t
        where t.id = subtasks.task_id
          and t.user_id = auth.uid()
    )
);

-- Update: propias o todas si tiene tasks.manage.all
create policy "subtasks_update" on public.subtasks
for update to authenticated
using (
    exists (
        select 1
        from public.tasks t
        where t.id = subtasks.task_id
          and (
              t.user_id = auth.uid()
              or exists (
                  select 1
                  from public.accounts_memberships am
                  join public.role_permissions rp
                        on am.account_role = rp.role
                  where am.account_id = t.account_id
                    and am.user_id = auth.uid()
                    and rp.permission = 'tasks.manage.all'::public.app_permissions
              )
          )
    )
)
with check (
    exists (
        select 1
        from public.tasks t
        where t.id = subtasks.task_id
          and (
              t.user_id = auth.uid()
              or exists (
                  select 1
                  from public.accounts_memberships am
                  join public.role_permissions rp
                        on am.account_role = rp.role
                  where am.account_id = t.account_id
                    and am.user_id = auth.uid()
                    and rp.permission = 'tasks.manage.all'::public.app_permissions
              )
          )
    )
);

-- Delete: propias o todas si tiene tasks.delete.all
create policy "subtasks_delete" on public.subtasks
for delete to authenticated
using (
    exists (
        select 1
        from public.tasks t
        where t.id = subtasks.task_id
          and (
              t.user_id = auth.uid()
              or exists (
                  select 1
                  from public.accounts_memberships am
                  join public.role_permissions rp
                        on am.account_role = rp.role
                  where am.account_id = t.account_id
                    and am.user_id = auth.uid()
                    and rp.permission = 'tasks.delete.all'::public.app_permissions
              )
          )
    )
);

comment on column public.subtasks.description
    is 'Optional description for the subtask.';
comment on column public.subtasks.user_id
    is 'Owner of the parent task for this subtask.';
