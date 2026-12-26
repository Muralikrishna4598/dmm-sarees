insert into public.user_roles (user_id, role)
select u.id, 'super_admin'::public.app_role
from auth.users u
where lower(u.email) = 'gollamuralikrishnayadav1@gmail.com'
on conflict (user_id, role) do nothing;