-- ---------------------------------------------------------------- roles
create type public.app_role as enum ('admin', 'staff', 'buyer');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create policy "Read own roles" on public.user_roles
  for select to authenticated
  using (auth.uid() = user_id);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

-- ------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  business text not null default '',
  contact text not null default '',
  phone text not null default '',
  gstin text not null default '',
  address text not null default '',
  city text not null default '',
  state text not null default '',
  pincode text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

grant select, insert, update on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;

create policy "Read own profile" on public.profiles
  for select to authenticated using (auth.uid() = id);
create policy "Create own profile" on public.profiles
  for insert to authenticated with check (auth.uid() = id);
create policy "Update own profile" on public.profiles
  for update to authenticated using (auth.uid() = id) with check (auth.uid() = id);
create policy "Admins read profiles" on public.profiles
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- --------------------------------------------------------------- orders
create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code text not null,
  buyer jsonb not null default '{}'::jsonb,
  subtotal integer not null default 0,
  bulk_savings integer not null default 0,
  gst integer not null default 0,
  shipping integer not null default 0,
  total integer not null default 0,
  advance integer not null default 0,
  video_packing_fee integer not null default 0,
  packaging text,
  status text not null default 'confirmed',
  slot_date date,
  slot_time text,
  slot_mode text,
  packing_slot_date date,
  packing_slot_time text,
  payment jsonb not null default '{}'::jsonb,
  tracking jsonb,
  notifications jsonb,
  custom_values jsonb not null default '{}'::jsonb,
  assigned_employee_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, code),
  constraint orders_packaging_check check (packaging in ('video', 'plain')),
  constraint orders_status_check
    check (status in ('confirmed', 'packing', 'packed', 'shipped', 'delivered')),
  constraint orders_slot_mode_check check (slot_mode in ('video', 'visit'))
);

create index orders_user_created_idx on public.orders (user_id, created_at desc);

grant select, insert, update, delete on public.orders to authenticated;
grant all on public.orders to service_role;
alter table public.orders enable row level security;

create policy "Own orders" on public.orders
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Admins read all orders" on public.orders
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- ---------------------------------------------------------- order lines
create table public.order_lines (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  saree_id text not null,
  name text not null default '',
  image text not null default '',
  color text not null default '',
  mode text not null default 'pieces',
  units integer not null default 1,
  pieces integer not null default 1,
  unit_price integer not null default 0,
  line_total integer not null default 0,
  position integer not null default 0
);

create index order_lines_order_idx on public.order_lines (order_id);

grant select, insert, update, delete on public.order_lines to authenticated;
grant all on public.order_lines to service_role;
alter table public.order_lines enable row level security;

create policy "Own order lines" on public.order_lines
  for all to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_lines.order_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.orders o where o.id = order_lines.order_id and o.user_id = auth.uid()
  ));
create policy "Admins read order lines" on public.order_lines
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- --------------------------------------------------------- order events
create table public.order_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  label text not null default '',
  note text,
  happened_at timestamptz not null default now(),
  position integer not null default 0
);

create index order_events_order_idx on public.order_events (order_id);

grant select, insert, update, delete on public.order_events to authenticated;
grant all on public.order_events to service_role;
alter table public.order_events enable row level security;

create policy "Own order events" on public.order_events
  for all to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_events.order_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.orders o where o.id = order_events.order_id and o.user_id = auth.uid()
  ));
create policy "Admins read order events" on public.order_events
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- -------------------------------------------------------- order returns
create table public.order_returns (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders (id) on delete cascade,
  code text not null default '',
  saree_id text not null default '',
  name text not null default '',
  reason text not null default '',
  note text not null default '',
  status text not null default 'requested',
  refund integer not null default 0,
  created_at timestamptz not null default now(),
  constraint order_returns_status_check
    check (status in ('requested', 'approved', 'pickup', 'refunded'))
);

create index order_returns_order_idx on public.order_returns (order_id);

grant select, insert, update, delete on public.order_returns to authenticated;
grant all on public.order_returns to service_role;
alter table public.order_returns enable row level security;

create policy "Own order returns" on public.order_returns
  for all to authenticated
  using (exists (
    select 1 from public.orders o where o.id = order_returns.order_id and o.user_id = auth.uid()
  ))
  with check (exists (
    select 1 from public.orders o where o.id = order_returns.order_id and o.user_id = auth.uid()
  ));
create policy "Admins read order returns" on public.order_returns
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));

-- --------------------------------------------------------- appointments
create table public.appointments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  code text not null,
  order_code text not null default '',
  slot_date date not null,
  slot_time text not null,
  mode text not null default 'video',
  name text not null default '',
  phone text not null default '',
  notes text not null default '',
  status text not null default 'booked',
  created_at timestamptz not null default now(),
  unique (user_id, code),
  constraint appointments_mode_check check (mode in ('video', 'visit')),
  constraint appointments_status_check check (status in ('booked', 'completed', 'cancelled'))
);

create index appointments_user_idx on public.appointments (user_id, slot_date);

grant select, insert, update, delete on public.appointments to authenticated;
grant all on public.appointments to service_role;
alter table public.appointments enable row level security;

create policy "Own appointments" on public.appointments
  for all to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
create policy "Admins read appointments" on public.appointments
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));