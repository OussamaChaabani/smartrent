-- =====================================================================
-- SmartRent : estimation du loyer par l'IA (phase 5D)
-- À exécuter APRÈS phase3.sql, dans Supabase > SQL Editor.
-- Ne supprime aucune donnée et peut être relancé sans risque.
-- Si phase3.sql est relancé, relancer aussi ce fichier (il remplace le déclencheur).
-- =====================================================================

begin;

-- 1) Colonnes de l'estimation (écrites uniquement par le serveur) --------
alter table public.listings add column if not exists estimate_low integer;
alter table public.listings add column if not exists estimate_high integer;
-- 'ok', ou la raison d'une estimation non disponible : 'type_non_couvert', 'gouvernorat_non_couvert'
alter table public.listings add column if not exists estimate_status text;
alter table public.listings add column if not exists estimated_at timestamptz;

-- Les propriétaires n'ont aucun droit d'écriture sur ces colonnes : phase3.sql ne les
-- accorde que colonne par colonne, et les nouvelles colonnes n'y figurent pas.

-- 2) Une estimation devient caduque si le logement ou le loyer change -----
create or replace function public.reset_price_estimate()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_user in ('authenticated', 'anon') and
     row(new.price, new.property_type, new.region, new.district, new.surface, new.rooms,
         new.bedrooms, new.floor, new.furnished, new.parking, new.air_conditioning,
         new.heating, new.elevator, new.garden, new.near_transport, new.lat, new.lng)
     is distinct from
     row(old.price, old.property_type, old.region, old.district, old.surface, old.rooms,
         old.bedrooms, old.floor, old.furnished, old.parking, old.air_conditioning,
         old.heating, old.elevator, old.garden, old.near_transport, old.lat, old.lng)
  then
    new.estimated_price := null;
    new.estimate_low := null;
    new.estimate_high := null;
    new.price_gap_pct := null;
    new.price_flag := null;
    new.estimate_status := null;
    new.estimated_at := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_listings_reset_estimate on public.listings;
create trigger trg_listings_reset_estimate before update on public.listings
  for each row execute function public.reset_price_estimate();

commit;

-- Contrôle : 4 colonnes, aucun droit d'écriture pour 'authenticated'
select
  (select count(*) from information_schema.columns
     where table_schema = 'public' and table_name = 'listings'
       and column_name in ('estimate_low', 'estimate_high', 'estimate_status', 'estimated_at')) as colonnes,
  has_column_privilege('authenticated', 'public.listings', 'estimate_status', 'UPDATE') as ecriture_proprietaire;
