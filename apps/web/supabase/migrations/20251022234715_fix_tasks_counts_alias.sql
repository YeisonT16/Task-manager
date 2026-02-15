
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

    if not public.has_permission(
        auth.uid(),
        p_account, 'tasks.read'::public.app_permissions
    ) then
        raise insufficient_privilege using message = 'User lacks permission tasks.read for the account';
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


