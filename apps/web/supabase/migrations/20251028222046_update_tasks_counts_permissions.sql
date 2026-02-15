/*
 * -------------------------------------------------------
 * Migration: Update tasks_counts function with granular permissions
 * -------------------------------------------------------
 */

CREATE OR REPLACE FUNCTION public.tasks_counts(p_account uuid)
 RETURNS TABLE(
    total integer, 
    completed integer, 
    pending integer
    )
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
    v_user uuid := auth.uid();
    v_is_member boolean;
    v_can_read_all boolean;
BEGIN
    -- Must be authenticated
    IF v_user IS NULL THEN
        RAISE insufficient_privilege USING MESSAGE = 'authentication required';
    END IF;

    -- Check if user is a member of the account
    SELECT EXISTS (
        SELECT 1
        FROM public.accounts_memberships am
        WHERE am.account_id = p_account
          AND am.user_id = v_user
    ) INTO v_is_member;

    IF NOT v_is_member THEN
        RAISE insufficient_privilege USING MESSAGE = 'User is not a member of this account';
    END IF;

    -- Check if has permission to read all account tasks.
    v_can_read_all := public.has_permission(
        v_user,
        p_account,
        'tasks.read.all'::public.app_permissions
    );

    -- Return counts by permission
    RETURN QUERY
    SELECT
        COUNT(*)::int AS total,
        COUNT(*) FILTER (WHERE COALESCE(t.completed, false))::int AS completed,
        COUNT(*) FILTER (WHERE NOT COALESCE(t.completed, false))::int AS pending
    FROM public.tasks t 
    WHERE
        t.account_id = p_account
        AND (
            v_can_read_all
            OR t.user_id = v_user
        );
END;

$function$;

-- Execution permissions
REVOKE ALL ON FUNCTION public.tasks_counts(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.tasks_counts(uuid) TO authenticated;