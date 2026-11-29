-- =====================================================================
-- SmartRent : sécurité de la phase 3
-- À exécuter APRÈS schema.sql et functions.sql, dans Supabase > SQL Editor.
-- Ne supprime aucune donnée et peut être relancé sans risque.
-- Si schema.sql ou functions.sql est relancé, relancer aussi ce fichier.
-- =====================================================================

begin;

-- 1) Annonces lisibles uniquement par les personnes connectées -----------
drop policy if exists "listings_select_public" on public.listings;
drop policy if exists "listings_select_authenticated" on public.listings;
create policy "listings_select_authenticated" on public.listings
  for select to authenticated using (status = 'active' or owner_id = (select auth.uid()));
revoke all on public.listings from anon;

-- 2) Colonnes qu'un propriétaire peut écrire -----------------------------
-- Réservées au serveur : estimated_price, price_gap_pct, price_flag, source,
-- source_url, ainsi que id et les dates.
revoke insert, update on public.listings from authenticated;
grant insert (
  owner_id, title, property_type, region, district, address, price, surface, rooms, bedrooms,
  floor, furnished, parking, air_conditioning, heating, elevator, garden, near_transport,
  description, lat, lng, transport_cost_est, charges_est, photos, status
) on public.listings to authenticated;
grant update (
  title, property_type, region, district, address, price, surface, rooms, bedrooms,
  floor, furnished, parking, air_conditioning, heating, elevator, garden, near_transport,
  description, lat, lng, transport_cost_est, charges_est, photos, status
) on public.listings to authenticated;

-- 3) Une estimation devient caduque si le loyer ou le logement change ----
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
    new.price_gap_pct := null;
    new.price_flag := null;
  end if;
  return new;
end $$;

drop trigger if exists trg_listings_reset_estimate on public.listings;
create trigger trg_listings_reset_estimate before update on public.listings
  for each row execute function public.reset_price_estimate();

-- 4) Le statut choisi à l'inscription est enregistré dans le profil ------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, status)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case
      when new.raw_user_meta_data ->> 'status' in ('etudiant', 'travailleur', 'particulier')
        then new.raw_user_meta_data ->> 'status'
      else 'etudiant'
    end
  )
  on conflict (id) do nothing;
  return new;
end $$;

commit;

-- Vérification : une ligne, avec les valeurs false, true, false, 1
select
  has_column_privilege('authenticated', 'public.listings', 'estimated_price', 'UPDATE')
    as proprietaire_ecrit_estimation,
  has_column_privilege('authenticated', 'public.listings', 'price', 'UPDATE')
    as proprietaire_modifie_loyer,
  has_table_privilege('anon', 'public.listings', 'SELECT')
    as visiteur_lit_annonces,
  (select count(*) from pg_trigger where tgname = 'trg_listings_reset_estimate')
    as trigger_estimation;
