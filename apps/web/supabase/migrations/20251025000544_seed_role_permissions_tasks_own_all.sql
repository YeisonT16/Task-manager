INSERT INTO role_permissions (role, permission) 
VALUES
('member', 'tasks.read.own'::public.app_permissions),
('member', 'tasks.create.own'::public.app_permissions),
('owner', 'tasks.read.all'::public.app_permissions),
('owner', 'tasks.manage.all'::public.app_permissions),
('owner', 'tasks.delete.all'::public.app_permissions)
ON CONFLICT (role, permission) DO NOTHING;

CREATE INDEX IF NOT EXISTS role_permissions_role_permission_idx
ON role_permissions (role, permission);