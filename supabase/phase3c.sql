-- =====================================================================
-- SmartRent : nombre de consultations de ses annonces (phase 3C)
-- À exécuter APRÈS schema.sql, dans Supabase > SQL Editor.
-- Ne modifie aucune donnée et peut être relancé sans risque.
-- =====================================================================

begin;

-- Les règles RLS ne laissent voir à chacun que ses propres consultations. Cette fonction
-- renvoie uniquement un total par annonce, et seulement pour les annonces de l'appelant.
create or replace function public.my_listing_view_counts()
returns table (listing_id uuid, views bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select v.listing_id, count(*)
  from public.listing_views v
  join public.listings l on l.id = v.listing_id
  where l.owner_id = (select auth.uid())
  group by v.listing_id
$$;

revoke execute on function public.my_listing_view_counts() from public, anon;
grant execute on function public.my_listing_view_counts() to authenticated;

commit;

-- Vérification : une ligne, avec les valeurs true, false
select
  has_function_privilege('authenticated', 'public.my_listing_view_counts()', 'EXECUTE')
    as connecte_peut_compter,
  has_function_privilege('anon', 'public.my_listing_view_counts()', 'EXECUTE')
    as visiteur_peut_compter;
