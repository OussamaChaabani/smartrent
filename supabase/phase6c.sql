-- Phase 6C : photos des annonces.
-- À exécuter dans Supabase (SQL Editor). Peut être relancé sans risque.
-- Le bucket « listing-photos » et ses règles (lecture publique, envoi et suppression dans son propre
-- dossier <id utilisateur>/) existent déjà (schema.sql, section 5). Ce script ajoute les limites :
-- 2 Mo par fichier, JPEG / PNG / WebP uniquement.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = true,
      file_size_limit = 2097152,
      allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp'];

-- Une annonce garde au plus 10 photos (la colonne existe déjà ; elle est écrite par le propriétaire).
alter table public.listings drop constraint if exists listings_photos_max_6;
alter table public.listings drop constraint if exists listings_photos_max_10;
alter table public.listings add constraint listings_photos_max_10 check (coalesce(array_length(photos, 1), 0) <= 10);

-- Vérification : doit afficher une ligne avec 2097152 et les trois types.
select id, public, file_size_limit, allowed_mime_types from storage.buckets where id = 'listing-photos';
