set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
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
    where account_id = p_account;
$function$
;


