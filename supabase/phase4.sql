-- =====================================================================
-- SmartRent : « Toute la Tunisie » devient la région par défaut (phase 4)
-- À exécuter APRÈS schema.sql, dans Supabase > SQL Editor.
-- Ne s'applique qu'une fois : le relancer ne change plus rien.
-- =====================================================================

do $$
declare
  current_default text;
begin
  select column_default into current_default
  from information_schema.columns
  where table_schema = 'public' and table_name = 'profiles' and column_name = 'region';

  -- Tant que l'ancienne valeur par défaut est en place, aucun profil n'a pu choisir
  -- sa région dans l'application : « Grand Tunis » y est la valeur reçue d'office.
  if current_default like '%Grand Tunis%' then
    update public.profiles set region = 'Toute la Tunisie'
    where region is null or region = 'Grand Tunis';
    alter table public.profiles alter column region set default 'Toute la Tunisie';
  end if;
end $$;

-- Vérification : valeur_par_defaut doit contenir « Toute la Tunisie »
select
  (select column_default from information_schema.columns
   where table_schema = 'public' and table_name = 'profiles' and column_name = 'region')
    as valeur_par_defaut,
  (select count(*) from public.profiles where region = 'Grand Tunis') as profils_grand_tunis;
