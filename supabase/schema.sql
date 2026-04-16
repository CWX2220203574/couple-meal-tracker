create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  openid text unique not null,
  nickname text,
  avatar_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.meal_records (
  id uuid primary key default gen_random_uuid(),
  user_openid text not null references public.users(openid),
  meal_date date not null,
  restaurant_name text not null,
  address text,
  amount_total numeric(10,2) not null default 0,
  coupon_amount numeric(10,2) not null default 0,
  taste_score numeric(3,1) not null,
  environment_score numeric(3,1) not null,
  service_score numeric(3,1) not null,
  final_score numeric(3,2) not null,
  note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_meal_records_user_date on public.meal_records (user_openid, meal_date desc);
