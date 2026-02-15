/*
 * -------------------------------------------------------
 * Section: Extend app_permissions enum
 * Add new permissions related to tasks
 * -------------------------------------------------------
 */
alter type public.app_permissions add value if not exists 'tasks.read';
alter type public.app_permissions add value if not exists 'tasks.create';
alter type public.app_permissions add value if not exists 'tasks.update';
alter type public.app_permissions add value if not exists 'tasks.delete';
