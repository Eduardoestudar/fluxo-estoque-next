create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null,
  price numeric(10,2) not null default 0,
  quantity integer not null default 0,
  notes text,
  created_at timestamptz not null default now()
);

alter table public.products enable row level security;

create policy "Allow read access to products" on public.products
  for select
  using (true);

create policy "Allow insert to products" on public.products
  for insert
  with check (true);

create policy "Allow update to products" on public.products
  for update
  using (true)
  with check (true);

create policy "Allow delete to products" on public.products
  for delete
  using (true);