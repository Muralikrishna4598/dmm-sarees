-- ---------------------------------------------------------------- staff
create table public.staff (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  name text not null default '',
  email text not null default '',
  phone text not null default '',
  gender text not null default 'male',
  role_title text not null default 'Staff',
  department text not null default 'Operations',
  employment_type text not null default 'full-time',
  salary integer not null default 0,
  joined date not null default current_date,
  status text not null default 'active',
  country text not null default 'India',
  state text not null default '',
  city text not null default '',
  address text not null default '',
  pincode text not null default '',
  can_host_video boolean not null default false,
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint staff_gender_check check (gender in ('male', 'female', 'other')),
  constraint staff_employment_check check (employment_type in ('full-time', 'part-time', 'contract')),
  constraint staff_status_check check (status in ('active', 'on-leave', 'inactive')),
  constraint staff_salary_check check (salary >= 0)
);

create index staff_user_idx on public.staff (user_id);

grant select, insert, update, delete on public.staff to authenticated;
grant all on public.staff to service_role;
alter table public.staff enable row level security;

create policy "Staff read own record" on public.staff
  for select to authenticated using (auth.uid() = user_id);
create policy "Staff update own record" on public.staff
  for update to authenticated using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Admins read staff" on public.staff
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins create staff" on public.staff
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update staff" on public.staff
  for update to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins delete staff" on public.staff
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------------- role administration
grant insert, delete on public.user_roles to authenticated;

create policy "Admins read all roles" on public.user_roles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins grant roles" on public.user_roles
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins revoke roles" on public.user_roles
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------- order desk write access
create policy "Admins update all orders" on public.orders
  for update to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins write order events" on public.order_events
  for insert to authenticated with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins update order returns" on public.order_returns
  for update to authenticated using (public.has_role(auth.uid(), 'admin'))
  with check (public.has_role(auth.uid(), 'admin'));

-- ------------------------------------------------- saree image uploads
create policy "Admins upload saree images" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'saree-images' and public.has_role(auth.uid(), 'admin'));
create policy "Admins update saree images" on storage.objects
  for update to authenticated
  using (bucket_id = 'saree-images' and public.has_role(auth.uid(), 'admin'));
create policy "Admins delete saree images" on storage.objects
  for delete to authenticated
  using (bucket_id = 'saree-images' and public.has_role(auth.uid(), 'admin'));