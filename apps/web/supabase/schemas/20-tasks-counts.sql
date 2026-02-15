create or replace function public.tasks_counts(p_account uuid)
returns table (
    total int,
    to_do int,
    in_progress int,
    completed int
)
language plpgsql
security definer
set search_path = public
as $function$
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
$function$;

revoke all on function public.tasks_counts(uuid) from public;
grant execute on function public.tasks_counts(uuid) to authenticated;


-- revisar permisos para el contador de tareas
