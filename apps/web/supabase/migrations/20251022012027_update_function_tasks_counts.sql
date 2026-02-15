drop function if exists "public"."tasks_counts"();

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
 RETURNS TABLE(total integer, completed integer, pending integer)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ 
    select
        count(*)::int as total,
        count(*) filter (where t.completed)::int as completed,
        count(*) filter (where not t.completed):: int as pending
    from public.tasks t
    where t.account_id = p_account
    and exists (
        select 1
        from public.accounts_memberships m
        where m.account_id = p_account
        and m.user_id = auth.uid()
    )
$function$
;


