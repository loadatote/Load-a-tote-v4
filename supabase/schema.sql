-- Load A Tote database setup and safe upgrade script.
-- Run the ENTIRE file in Supabase: SQL Editor -> New query -> Paste -> Run.
-- It supports both a new database and the earlier Load A Tote starter schema.

create extension if not exists pgcrypto;

-- PRODUCTS -------------------------------------------------------------------
create table if not exists public.products (
  id text primary key,
  name text not null default 'Load A Tote Tough Storage Tote',
  size text not null default '',
  description text not null default '',
  image text not null default '',
  image_url text not null default '',
  daily numeric not null default 0,
  three_day numeric not null default 0,
  seven_day numeric not null default 0,
  fourteen_day numeric not null default 0,
  thirty_day numeric not null default 0,
  sixty_day numeric not null default 0,
  is_out_of_stock boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Add every column used by the current app. Earlier versions used image_url
-- instead of image, so both columns are retained and synchronized.
alter table public.products add column if not exists name text default 'Load A Tote Tough Storage Tote';
alter table public.products add column if not exists size text default '';
alter table public.products add column if not exists description text default '';
alter table public.products add column if not exists image text default '';
alter table public.products add column if not exists image_url text default '';
alter table public.products add column if not exists daily numeric default 0;
alter table public.products add column if not exists three_day numeric default 0;
alter table public.products add column if not exists seven_day numeric default 0;
alter table public.products add column if not exists fourteen_day numeric default 0;
alter table public.products add column if not exists thirty_day numeric default 0;
alter table public.products add column if not exists sixty_day numeric default 0;
alter table public.products add column if not exists is_out_of_stock boolean default false;
alter table public.products add column if not exists sort_order integer default 0;
alter table public.products add column if not exists created_at timestamptz default now();
alter table public.products add column if not exists updated_at timestamptz default now();

update public.products
set
  name = coalesce(nullif(trim(name), ''), 'Load A Tote Tough Storage Tote'),
  size = coalesce(nullif(trim(size), ''), upper(id)),
  description = coalesce(description, ''),
  image = coalesce(nullif(trim(image), ''), nullif(trim(image_url), ''), '/' || id || '.png'),
  image_url = coalesce(nullif(trim(image_url), ''), nullif(trim(image), ''), '/' || id || '.png'),
  daily = greatest(coalesce(daily, 0), 0),
  three_day = greatest(coalesce(three_day, 0), 0),
  seven_day = greatest(coalesce(seven_day, 0), 0),
  fourteen_day = greatest(coalesce(fourteen_day, 0), 0),
  thirty_day = greatest(coalesce(thirty_day, 0), 0),
  sixty_day = greatest(coalesce(sixty_day, 0), 0),
  is_out_of_stock = coalesce(is_out_of_stock, false),
  sort_order = coalesce(sort_order, 0),
  created_at = coalesce(created_at, now()),
  updated_at = coalesce(updated_at, now());

alter table public.products alter column name set default 'Load A Tote Tough Storage Tote';
alter table public.products alter column size set default '';
alter table public.products alter column description set default '';
alter table public.products alter column image set default '';
alter table public.products alter column image_url set default '';
alter table public.products alter column daily set default 0;
alter table public.products alter column three_day set default 0;
alter table public.products alter column seven_day set default 0;
alter table public.products alter column fourteen_day set default 0;
alter table public.products alter column thirty_day set default 0;
alter table public.products alter column sixty_day set default 0;
alter table public.products alter column is_out_of_stock set default false;
alter table public.products alter column sort_order set default 0;
alter table public.products alter column created_at set default now();
alter table public.products alter column updated_at set default now();

alter table public.products alter column name set not null;
alter table public.products alter column size set not null;
alter table public.products alter column description set not null;
alter table public.products alter column image set not null;
alter table public.products alter column image_url set not null;
alter table public.products alter column daily set not null;
alter table public.products alter column three_day set not null;
alter table public.products alter column seven_day set not null;
alter table public.products alter column fourteen_day set not null;
alter table public.products alter column thirty_day set not null;
alter table public.products alter column sixty_day set not null;
alter table public.products alter column is_out_of_stock set not null;
alter table public.products alter column sort_order set not null;
alter table public.products alter column created_at set not null;
alter table public.products alter column updated_at set not null;

alter table public.products drop constraint if exists products_prices_nonnegative;
alter table public.products add constraint products_prices_nonnegative check (
  daily >= 0 and three_day >= 0 and seven_day >= 0 and fourteen_day >= 0 and thirty_day >= 0 and sixty_day >= 0
);

-- ORDERS ---------------------------------------------------------------------
create sequence if not exists public.load_a_tote_order_number_seq start with 1001;

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number bigint,
  public_token uuid not null default gen_random_uuid(),
  customer_user_id uuid references auth.users(id) on delete set null,
  customer_name text not null default 'Customer',
  email text not null default '',
  phone text,
  notify_method text not null default 'email',
  billing_name text not null default 'Customer',
  billing_address text not null default '',
  billing_city text not null default '',
  billing_state text not null default '',
  billing_zip text not null default '',
  delivery_instructions text,
  rental_window text not null default '7d',
  payment_method text not null default 'invoice',
  status text not null default 'new',
  owner_note text,
  total_amount numeric not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.orders add column if not exists order_number bigint;
alter table public.orders add column if not exists public_token uuid default gen_random_uuid();
alter table public.orders add column if not exists customer_user_id uuid;
alter table public.orders add column if not exists customer_name text default 'Customer';
alter table public.orders add column if not exists email text default '';
alter table public.orders add column if not exists phone text;
alter table public.orders add column if not exists notify_method text default 'email';
alter table public.orders add column if not exists billing_name text default 'Customer';
alter table public.orders add column if not exists billing_address text default '';
alter table public.orders add column if not exists billing_city text default '';
alter table public.orders add column if not exists billing_state text default '';
alter table public.orders add column if not exists billing_zip text default '';
alter table public.orders add column if not exists delivery_instructions text;
alter table public.orders add column if not exists rental_window text default '7d';
alter table public.orders add column if not exists payment_method text default 'invoice';
alter table public.orders add column if not exists status text default 'new';
alter table public.orders add column if not exists owner_note text;
alter table public.orders add column if not exists total_amount numeric default 0;
alter table public.orders add column if not exists created_at timestamptz default now();
alter table public.orders add column if not exists updated_at timestamptz default now();

update public.orders set public_token = gen_random_uuid() where public_token is null;
update public.orders set status = 'new' where status is null or status in ('pending');
update public.orders set status = 'processing' where status in ('confirmed', 'preparing', 'in_progress');
update public.orders set status = 'completed' where status in ('delivered', 'complete');
update public.orders set status = 'cancelled' where status in ('canceled');
update public.orders set status = 'new' where status not in ('new', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled');
update public.orders set notify_method = 'email' where notify_method is null or notify_method not in ('email', 'sms');
update public.orders set rental_window = '7d' where rental_window is null or rental_window not in ('1d', '3d', '7d', '14d', '30d', '60d');
update public.orders set payment_method = 'invoice' where payment_method is null or payment_method not in ('invoice', 'pay_on_delivery');
update public.orders set customer_name = coalesce(nullif(trim(customer_name), ''), 'Customer');
update public.orders set email = coalesce(email, '');
update public.orders set billing_name = coalesce(nullif(trim(billing_name), ''), customer_name, 'Customer');
update public.orders set billing_address = coalesce(billing_address, '');
update public.orders set billing_city = coalesce(billing_city, '');
update public.orders set billing_state = coalesce(billing_state, '');
update public.orders set billing_zip = coalesce(billing_zip, '');
update public.orders set total_amount = greatest(coalesce(total_amount, 0), 0);
update public.orders set created_at = coalesce(created_at, now());
update public.orders set updated_at = coalesce(updated_at, created_at, now());

alter sequence public.load_a_tote_order_number_seq owned by public.orders.order_number;
alter table public.orders alter column order_number set default nextval('public.load_a_tote_order_number_seq');
update public.orders set order_number = nextval('public.load_a_tote_order_number_seq') where order_number is null;

select setval(
  'public.load_a_tote_order_number_seq',
  greatest(coalesce((select max(order_number) from public.orders), 1000), 1000),
  true
);

alter table public.orders alter column public_token set default gen_random_uuid();
alter table public.orders alter column customer_name set default 'Customer';
alter table public.orders alter column email set default '';
alter table public.orders alter column notify_method set default 'email';
alter table public.orders alter column billing_name set default 'Customer';
alter table public.orders alter column billing_address set default '';
alter table public.orders alter column billing_city set default '';
alter table public.orders alter column billing_state set default '';
alter table public.orders alter column billing_zip set default '';
alter table public.orders alter column rental_window set default '7d';
alter table public.orders alter column payment_method set default 'invoice';
alter table public.orders alter column status set default 'new';
alter table public.orders alter column total_amount set default 0;
alter table public.orders alter column created_at set default now();
alter table public.orders alter column updated_at set default now();

alter table public.orders alter column order_number set not null;
alter table public.orders alter column public_token set not null;
alter table public.orders alter column customer_name set not null;
alter table public.orders alter column email set not null;
alter table public.orders alter column notify_method set not null;
alter table public.orders alter column billing_name set not null;
alter table public.orders alter column billing_address set not null;
alter table public.orders alter column billing_city set not null;
alter table public.orders alter column billing_state set not null;
alter table public.orders alter column billing_zip set not null;
alter table public.orders alter column rental_window set not null;
alter table public.orders alter column payment_method set not null;
alter table public.orders alter column status set not null;
alter table public.orders alter column total_amount set not null;
alter table public.orders alter column created_at set not null;
alter table public.orders alter column updated_at set not null;

alter table public.orders drop constraint if exists orders_notify_method_check;
alter table public.orders add constraint orders_notify_method_check check (notify_method in ('email', 'sms'));
alter table public.orders drop constraint if exists orders_rental_window_check;
alter table public.orders add constraint orders_rental_window_check check (rental_window in ('1d', '3d', '7d', '14d', '30d', '60d'));
alter table public.orders drop constraint if exists orders_payment_method_check;
alter table public.orders add constraint orders_payment_method_check check (payment_method in ('invoice', 'pay_on_delivery'));
alter table public.orders drop constraint if exists orders_status_check;
alter table public.orders add constraint orders_status_check check (status in ('new', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled'));
alter table public.orders drop constraint if exists orders_total_nonnegative;
alter table public.orders add constraint orders_total_nonnegative check (total_amount >= 0);

create unique index if not exists orders_order_number_unique on public.orders(order_number);
create unique index if not exists orders_public_token_unique on public.orders(public_token);
create index if not exists orders_created_at_idx on public.orders(created_at desc);
create index if not exists orders_status_idx on public.orders(status);
create index if not exists orders_email_idx on public.orders(lower(email));

-- ORDER ITEMS ----------------------------------------------------------------
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text not null default 'legacy',
  product_name text not null default 'Moving Tote',
  product_size text not null default '',
  quantity integer not null default 1,
  unit_price numeric not null default 0,
  line_total numeric not null default 0,
  created_at timestamptz not null default now()
);

alter table public.order_items add column if not exists product_id text default 'legacy';
alter table public.order_items add column if not exists product_name text default 'Moving Tote';
alter table public.order_items add column if not exists product_size text default '';
alter table public.order_items add column if not exists quantity integer default 1;
alter table public.order_items add column if not exists unit_price numeric default 0;
alter table public.order_items add column if not exists line_total numeric default 0;
alter table public.order_items add column if not exists created_at timestamptz default now();

update public.order_items set product_id = coalesce(nullif(trim(product_id), ''), 'legacy');
update public.order_items set product_name = coalesce(nullif(trim(product_name), ''), 'Moving Tote');
update public.order_items set product_size = coalesce(product_size, '');
update public.order_items set quantity = greatest(coalesce(quantity, 1), 1);
update public.order_items set unit_price = greatest(coalesce(unit_price, 0), 0);
update public.order_items set line_total = quantity * unit_price where line_total is null or line_total <= 0;
update public.order_items set created_at = coalesce(created_at, now());

alter table public.order_items alter column product_id set default 'legacy';
alter table public.order_items alter column product_name set default 'Moving Tote';
alter table public.order_items alter column product_size set default '';
alter table public.order_items alter column quantity set default 1;
alter table public.order_items alter column unit_price set default 0;
alter table public.order_items alter column line_total set default 0;
alter table public.order_items alter column created_at set default now();
alter table public.order_items alter column product_id set not null;
alter table public.order_items alter column product_name set not null;
alter table public.order_items alter column product_size set not null;
alter table public.order_items alter column quantity set not null;
alter table public.order_items alter column unit_price set not null;
alter table public.order_items alter column line_total set not null;
alter table public.order_items alter column created_at set not null;

alter table public.order_items drop constraint if exists order_items_values_check;
alter table public.order_items add constraint order_items_values_check check (quantity >= 1 and unit_price >= 0 and line_total >= 0);
create index if not exists order_items_order_id_idx on public.order_items(order_id);

-- NOTIFICATIONS --------------------------------------------------------------
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  order_id uuid references public.orders(id) on delete cascade,
  recipient_type text not null default 'owner',
  recipient_email text,
  recipient_phone text,
  channel text not null default 'in_app',
  subject text,
  message text not null default '',
  delivery_status text not null default 'stored',
  read_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.notifications add column if not exists recipient_type text default 'owner';
alter table public.notifications add column if not exists recipient_email text;
alter table public.notifications add column if not exists recipient_phone text;
alter table public.notifications add column if not exists channel text default 'in_app';
alter table public.notifications add column if not exists subject text;
alter table public.notifications add column if not exists message text default '';
alter table public.notifications add column if not exists delivery_status text default 'stored';
alter table public.notifications add column if not exists read_at timestamptz;
alter table public.notifications add column if not exists sent_at timestamptz;
alter table public.notifications add column if not exists created_at timestamptz default now();

update public.notifications set recipient_type = 'customer' where channel = 'customer';
update public.notifications set recipient_type = 'owner' where channel = 'owner';
update public.notifications set recipient_type = 'owner' where recipient_type is null or recipient_type not in ('owner', 'customer');
update public.notifications set channel = 'in_app' where channel is null or channel not in ('in_app', 'email', 'sms');
update public.notifications set delivery_status = 'stored' where delivery_status is null or delivery_status not in ('stored', 'sent', 'failed');
update public.notifications set message = coalesce(message, '');
update public.notifications set created_at = coalesce(created_at, sent_at, now());

alter table public.notifications alter column recipient_type set default 'owner';
alter table public.notifications alter column channel set default 'in_app';
alter table public.notifications alter column message set default '';
alter table public.notifications alter column delivery_status set default 'stored';
alter table public.notifications alter column sent_at set default now();
alter table public.notifications alter column created_at set default now();
alter table public.notifications alter column recipient_type set not null;
alter table public.notifications alter column channel set not null;
alter table public.notifications alter column message set not null;
alter table public.notifications alter column delivery_status set not null;
alter table public.notifications alter column created_at set not null;

alter table public.notifications drop constraint if exists notifications_recipient_type_check;
alter table public.notifications add constraint notifications_recipient_type_check check (recipient_type in ('owner', 'customer'));
alter table public.notifications drop constraint if exists notifications_channel_check;
alter table public.notifications add constraint notifications_channel_check check (channel in ('in_app', 'email', 'sms'));
alter table public.notifications drop constraint if exists notifications_delivery_status_check;
alter table public.notifications add constraint notifications_delivery_status_check check (delivery_status in ('stored', 'sent', 'failed'));
create index if not exists notifications_owner_idx on public.notifications(recipient_type, created_at desc);

-- STATUS HISTORY -------------------------------------------------------------
create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null,
  changed_by uuid references auth.users(id) on delete set null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.order_status_history add column if not exists status text default 'new';
alter table public.order_status_history add column if not exists changed_by uuid;
alter table public.order_status_history add column if not exists note text;
alter table public.order_status_history add column if not exists created_at timestamptz default now();
update public.order_status_history set created_at = coalesce(created_at, now());
alter table public.order_status_history alter column status set default 'new';
alter table public.order_status_history alter column created_at set default now();
alter table public.order_status_history alter column status set not null;
alter table public.order_status_history alter column created_at set not null;

update public.order_status_history set status = 'new' where status is null or status in ('pending');
update public.order_status_history set status = 'processing' where status in ('confirmed', 'preparing', 'in_progress');
update public.order_status_history set status = 'completed' where status in ('delivered', 'complete');
update public.order_status_history set status = 'cancelled' where status in ('canceled');
update public.order_status_history set status = 'new' where status not in ('new', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled');

alter table public.order_status_history drop constraint if exists order_status_history_status_check;
alter table public.order_status_history add constraint order_status_history_status_check check (status in ('new', 'processing', 'ready', 'out_for_delivery', 'completed', 'cancelled'));
create index if not exists order_status_history_order_id_idx on public.order_status_history(order_id, created_at desc);

-- UPDATED-AT TRIGGERS --------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
before update on public.products
for each row execute function public.set_updated_at();

drop trigger if exists orders_set_updated_at on public.orders;
create trigger orders_set_updated_at
before update on public.orders
for each row execute function public.set_updated_at();

-- ROW LEVEL SECURITY ---------------------------------------------------------
alter table public.products enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.notifications enable row level security;
alter table public.order_status_history enable row level security;

-- Remove older broad policies that exposed customer orders directly.
drop policy if exists "public read orders" on public.orders;
drop policy if exists "Public read orders" on public.orders;
drop policy if exists "Allow order reads to authenticated users" on public.orders;
drop policy if exists "public read order items" on public.order_items;
drop policy if exists "Public read order items" on public.order_items;
drop policy if exists "Allow order item reads to authenticated users" on public.order_items;
drop policy if exists "Allow notification reads to authenticated users" on public.notifications;

-- Product catalog can be read publicly. All writes and all order access go
-- through server API routes using the private service-role key.
drop policy if exists "public read products" on public.products;
drop policy if exists "Public read products" on public.products;
create policy "public read products"
on public.products for select
using (true);

-- PRODUCT SEED ---------------------------------------------------------------
insert into public.products as existing (
  id, name, size, description, image, image_url,
  daily, three_day, seven_day, fourteen_day, thirty_day, sixty_day,
  is_out_of_stock, sort_order
)
values
('12gal', 'Load A Tote Tough Storage Tote', '12 GAL', 'Compact tote for books, tools, pantry items, and smaller rooms.', '/12gal.png', '/12gal.png', 3, 7, 9, 14, 20, 28, false, 1),
('17gal', 'Load A Tote Tough Storage Tote', '17 GAL', 'A versatile size for kitchens, offices, and everyday household goods.', '/17gal.png', '/17gal.png', 4, 8, 10, 16, 22, 30, false, 2),
('27gal', 'Load A Tote Tough Storage Tote', '27 GAL', 'The standard moving size for clothing, decor, dishes, and general packing.', '/27gal.png', '/27gal.png', 5, 10, 12, 18, 26, 34, false, 3),
('35gal', 'Load A Tote Tough Storage Tote', '35 GAL', 'Extra room for bedding, toys, seasonal items, and bulkier loads.', '/35gal.png', '/35gal.png', 6, 12, 14, 20, 28, 38, false, 4),
('45gal', 'Load A Tote Tough Storage Tote', '45 GAL', 'Large-capacity tote for heavy household loads and longer moves.', '/45gal.png', '/45gal.png', 7, 14, 16, 24, 34, 46, false, 5),
('65gal', 'Load A Tote Tough Storage Tote', '65 GAL', 'Oversized tote for large, lightweight items and storage overflow.', '/65gal.png', '/65gal.png', 8, 16, 18, 26, 36, 48, false, 6)
on conflict (id) do update set
  name = case when trim(existing.name) = '' then excluded.name else existing.name end,
  size = case when trim(existing.size) = '' then excluded.size else existing.size end,
  description = case when trim(existing.description) = '' then excluded.description else existing.description end,
  image = excluded.image,
  image_url = excluded.image_url,
  daily = case when existing.daily = 0 then excluded.daily else existing.daily end,
  three_day = case when existing.three_day = 0 then excluded.three_day else existing.three_day end,
  seven_day = case when existing.seven_day = 0 then excluded.seven_day else existing.seven_day end,
  fourteen_day = case when existing.fourteen_day = 0 then excluded.fourteen_day else existing.fourteen_day end,
  thirty_day = case when existing.thirty_day = 0 then excluded.thirty_day else existing.thirty_day end,
  sixty_day = case when existing.sixty_day = 0 then excluded.sixty_day else existing.sixty_day end,
  sort_order = excluded.sort_order;
