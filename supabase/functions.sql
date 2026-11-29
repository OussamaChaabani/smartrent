-- =====================================================================
-- SmartRent : fonctions et triggers (à lancer APRÈS schema.sql)
-- =====================================================================

-- PostGIS (calcul des distances)
create extension if not exists postgis with schema extensions;

-- 1) Distance en km entre deux points
create or replace function public.distance_km(
  lat1 double precision, lng1 double precision,
  lat2 double precision, lng2 double precision
) returns numeric
language sql immutable
set search_path = public, extensions
as $$
  select round((
    st_distance(
      st_setsrid(st_makepoint(lng1, lat1), 4326)::geography,
      st_setsrid(st_makepoint(lng2, lat2), 4326)::geography
    ) / 1000.0)::numeric, 1)
$$;

-- 2) Mise à jour automatique de updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists trg_profiles_updated on public.profiles;
create trigger trg_profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();

drop trigger if exists trg_listings_updated on public.listings;
create trigger trg_listings_updated before update on public.listings
  for each row execute function public.set_updated_at();

-- 3) Création automatique du profil à l'inscription
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Test : distance de chaque annonce à l'Université de la Manouba
select title, district, price,
       public.distance_km(lat, lng, 36.8110, 10.0610) as km_universite
from public.listings
where source = 'seed'
order by km_universite;
