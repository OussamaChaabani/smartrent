-- =====================================================================
-- SmartRent : schéma Supabase (PostgreSQL + PostGIS) + RLS + données test
-- FICHIER 1/2 : à coller dans Supabase > SQL Editor > New query > Run
-- =====================================================================

-- 1. Extensions ---------------------------------------------------------
-- (PostGIS est activé dans functions.sql, optionnel)

-- 2. Tables -------------------------------------------------------------

-- Profil de recherche (1 ligne par utilisateur, lié à auth.users)
create table if not exists public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  full_name        text,
  status           text not null default 'etudiant'
                   check (status in ('etudiant','travailleur','particulier')),
  budget_max       integer not null default 600 check (budget_max > 0),
  workplace_name   text,
  workplace_lat    double precision,
  workplace_lng    double precision,
  region           text default 'Toute la Tunisie',
  distance_max_km  numeric(5,1) not null default 5,
  surface_min      integer not null default 40,
  rooms            text default 'peu_importe',            -- 'S+1', 'S+2', ...
  furnished        text not null default 'peu_importe'
                   check (furnished in ('oui','non','peu_importe')),
  want_parking     boolean not null default false,
  want_transport   boolean not null default false,
  want_ac          boolean not null default false,
  want_heating     boolean not null default false,
  want_elevator    boolean not null default false,
  want_garden      boolean not null default false,
  -- poids (0 à 10) utilisés par le score de compatibilité
  w_budget         smallint not null default 9  check (w_budget   between 0 and 10),
  w_distance       smallint not null default 8  check (w_distance between 0 and 10),
  w_surface        smallint not null default 5  check (w_surface  between 0 and 10),
  w_equipment      smallint not null default 4  check (w_equipment between 0 and 10),
  w_price          smallint not null default 6  check (w_price    between 0 and 10),
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

-- Annonces
create table if not exists public.listings (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid references public.profiles(id) on delete set null,
  title            text not null,
  property_type    text not null default 'appartement'
                   check (property_type in ('appartement','studio','maison','colocation')),
  region           text not null,
  district         text,
  address          text,
  price            integer not null check (price > 0),     -- loyer DT / mois
  surface          integer check (surface > 0),            -- m²
  rooms            smallint,                               -- 1 = S+1, 2 = S+2 ...
  bedrooms         smallint,
  floor            smallint,
  furnished        boolean not null default false,
  parking          boolean not null default false,
  air_conditioning boolean not null default false,
  heating          boolean not null default false,
  elevator         boolean not null default false,
  garden           boolean not null default false,
  near_transport   boolean not null default false,
  description      text,
  lat              double precision,
  lng              double precision,
  -- remplis par le service IA (FastAPI) puis stockés pour ne pas le rappeler à chaque recherche
  estimated_price  integer,
  price_gap_pct    numeric(6,1),
  price_flag       text check (price_flag in ('ok','good','high','low')),
  transport_cost_est integer,
  charges_est      integer,
  photos           text array not null default '{}',
  status           text not null default 'active'
                   check (status in ('active','draft','archived')),
  source           text not null default 'manual',         -- manual | seed | scraping | formulaire
  source_url       text,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);

create index if not exists listings_status_price_idx on public.listings (status, price);
create index if not exists listings_region_idx       on public.listings (region);
create index if not exists listings_owner_idx        on public.listings (owner_id);
create index if not exists listings_latlng_idx       on public.listings (lat, lng);

-- Favoris
create table if not exists public.favorites (
  user_id     uuid not null references public.profiles(id) on delete cascade,
  listing_id  uuid not null references public.listings(id) on delete cascade,
  created_at  timestamptz not null default now(),
  primary key (user_id, listing_id)
);

-- Annonces consultées (pour le tableau de bord)
create table if not exists public.listing_views (
  id          bigserial primary key,
  user_id     uuid not null references public.profiles(id) on delete cascade,
  listing_id  uuid not null references public.listings(id) on delete cascade,
  viewed_at   timestamptz not null default now()
);
create index if not exists listing_views_user_idx on public.listing_views (user_id, viewed_at desc);

-- Comparaisons enregistrées
create table if not exists public.comparisons (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null references public.profiles(id) on delete cascade,
  listing_ids  uuid array not null,
  created_at   timestamptz not null default now()
);

-- 4. Row Level Security -------------------------------------------------
alter table public.profiles       enable row level security;
alter table public.listings       enable row level security;
alter table public.favorites      enable row level security;
alter table public.listing_views  enable row level security;
alter table public.comparisons    enable row level security;

-- profiles : chacun voit et modifie uniquement son profil
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check (id = (select auth.uid()));
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- listings : annonces actives visibles par tous, gestion réservée au propriétaire
drop policy if exists "listings_select_public" on public.listings;
create policy "listings_select_public" on public.listings
  for select using (status = 'active' or owner_id = (select auth.uid()));
drop policy if exists "listings_insert_owner" on public.listings;
create policy "listings_insert_owner" on public.listings
  for insert to authenticated with check (owner_id = (select auth.uid()));
drop policy if exists "listings_update_owner" on public.listings;
create policy "listings_update_owner" on public.listings
  for update to authenticated using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists "listings_delete_owner" on public.listings;
create policy "listings_delete_owner" on public.listings
  for delete to authenticated using (owner_id = (select auth.uid()));

-- favorites / views / comparisons : strictement personnels
drop policy if exists "favorites_all_own" on public.favorites;
create policy "favorites_all_own" on public.favorites
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "views_all_own" on public.listing_views;
create policy "views_all_own" on public.listing_views
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
drop policy if exists "comparisons_all_own" on public.comparisons;
create policy "comparisons_all_own" on public.comparisons
  for all to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));

-- 5. Storage : photos des annonces --------------------------------------
insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

drop policy if exists "photos_read" on storage.objects;
create policy "photos_read" on storage.objects
  for select using (bucket_id = 'listing-photos');
drop policy if exists "photos_upload_own_folder" on storage.objects;
create policy "photos_upload_own_folder" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and split_part(name, '/', 1) = (select auth.uid())::text);
drop policy if exists "photos_delete_own_folder" on storage.objects;
create policy "photos_delete_own_folder" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-photos' and split_part(name, '/', 1) = (select auth.uid())::text);

-- 6. Données de test (16 annonces, Grand Tunis) --------------------------
-- Coordonnées approximatives. Le prix estimé est un exemple en attendant le modèle IA.
-- Université de la Manouba : lat 36.8110, lng 10.0610
delete from public.listings where source = 'seed';

insert into public.listings
  (title, property_type, region, district, price, surface, rooms, bedrooms, floor,
   furnished, parking, air_conditioning, heating, elevator, garden, near_transport,
   lat, lng, estimated_price, transport_cost_est, charges_est, description, source)
values
  ('S+1 meublé','appartement','Tunis','Le Bardo',480,52,1,1,3,true,false,true,false,true,false,true,36.809,10.134,500,25,40,'Appartement lumineux au 3e étage, meublé, cuisine équipée, climatisation.','seed'),
  ('S+2 meublé','appartement','Ariana','Ariana Ville',590,78,2,2,2,true,true,false,false,true,false,false,36.8625,10.1956,630,60,55,'S+2 meublé avec parking et ascenseur, proche du centre d''Ariana.','seed'),
  ('S+1 non meublé','appartement','Manouba','Manouba',420,45,1,1,1,false,false,false,false,false,false,true,36.8101,10.0863,410,10,35,'S+1 calme à deux minutes du transport, proche de l''université.','seed'),
  ('Studio','studio','Ariana','Ennasr 2',560,38,1,1,4,true,false,true,false,true,false,false,36.857,10.162,585,55,30,'Studio meublé et climatisé à Ennasr 2.','seed'),
  ('S+2','appartement','Ariana','La Soukra',900,90,2,2,0,false,true,false,false,false,true,false,36.88,10.245,650,85,70,'S+2 rez-de-chaussée avec jardin et parking.','seed'),
  ('S+2','appartement','Manouba','Denden',520,70,2,2,1,false,false,false,true,false,false,true,36.814,10.109,530,20,45,'S+2 avec chauffage, proche des transports.','seed'),
  ('Studio meublé','studio','Manouba','Manouba',330,28,1,1,2,true,false,false,false,false,false,false,36.813,10.078,340,10,25,'Petit studio meublé idéal pour étudiant.','seed'),
  ('S+1 meublé','appartement','Ariana','El Menzah 6',650,55,1,1,3,true,true,true,false,true,false,false,36.842,10.172,640,50,50,'S+1 meublé avec parking, climatisation et ascenseur.','seed'),
  ('S+3','appartement','Ariana','Cité Ghazela',780,110,3,3,2,false,true,true,true,true,false,false,36.8985,10.189,800,65,80,'Grand S+3 pour famille ou colocation, parking et ascenseur.','seed'),
  ('S+1','appartement','Ben Arous','Mourouj',400,50,1,1,1,false,false,false,false,false,false,true,36.733,10.21,430,70,30,'S+1 simple, proche du transport.','seed'),
  ('S+2 meublé','appartement','Tunis','Lac 2',1400,85,2,2,5,true,true,true,false,true,false,false,36.845,10.275,1250,95,90,'S+2 haut standing meublé au Lac 2.','seed'),
  ('Studio meublé','studio','Tunis','Le Bardo',380,30,1,1,2,true,false,false,false,false,false,true,36.811,10.131,420,25,25,'Studio meublé proche du métro léger.','seed'),
  ('S+2','appartement','Ben Arous','Ben Arous',450,75,2,2,1,false,false,false,false,false,false,false,36.753,10.23,470,65,40,'S+2 au premier étage, quartier résidentiel.','seed'),
  ('S+1','appartement','Ariana','Mnihla',350,48,1,1,0,false,false,false,false,false,false,true,36.854,10.123,360,35,30,'S+1 rez-de-chaussée, transport à proximité.','seed'),
  ('S+2','appartement','Ariana','Raoued',1100,70,2,2,1,false,false,false,false,false,false,false,36.92,10.183,520,90,40,'S+2 à Raoued (prix volontairement élevé : exemple d''annonce atypique).','seed'),
  ('S+2','appartement','Ariana','Ennasr 1',280,72,2,2,2,false,false,false,false,false,false,false,36.86,10.165,600,55,45,'S+2 à Ennasr (prix volontairement bas : exemple d''annonce atypique).','seed');

-- Écart prix annonce / prix estimé et drapeau (aide à la décision)
update public.listings
set price_gap_pct = round(((price - estimated_price)::numeric / estimated_price) * 100, 1),
    price_flag = case
      when (price - estimated_price)::numeric / estimated_price >  0.30 then 'high'
      when (price - estimated_price)::numeric / estimated_price < -0.30 then 'low'
      when (price - estimated_price)::numeric / estimated_price <= -0.05 then 'good'
      else 'ok'
    end
where source = 'seed' and estimated_price is not null;

-- Vérification : doit afficher 16 lignes
select title, district, price, estimated_price, price_gap_pct, price_flag
from public.listings
where source = 'seed'
order by price;
