-- The owner role was referenced by the staff code but never added to the enum,
-- so granting super admin failed at runtime and the platform console was unreachable.
alter type public.app_role add value if not exists 'super_admin';