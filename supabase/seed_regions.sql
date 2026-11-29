-- =====================================================================
-- SmartRent : annonces de test hors Grand Tunis (données fictives)
-- À exécuter APRÈS schema.sql, dans Supabase > SQL Editor.
-- Peut être relancé : il remplace uniquement ses propres annonces de test.
-- Si schema.sql est relancé (il supprime toutes les annonces « seed »), relancer ce fichier.
-- Les loyers et les prix estimés sont des exemples, pas des données du marché.
-- =====================================================================

begin;

delete from public.listings
where source = 'seed' and region not in ('Tunis', 'Ariana', 'Ben Arous', 'Manouba');

insert into public.listings
  (title, property_type, region, district, price, surface, rooms, bedrooms, floor,
   furnished, parking, air_conditioning, heating, elevator, garden, near_transport,
   lat, lng, estimated_price, transport_cost_est, charges_est, description, source)
values
  ('S+1 meublé','appartement','Sousse','Sahloul',520,55,1,1,2,true,true,true,false,true,false,true,35.8375,10.5952,540,25,40,'S+1 meublé proche de l''université, climatisé, avec ascenseur.','seed'),
  ('S+2','appartement','Sousse','Khezama',650,80,2,2,3,false,true,false,true,true,false,false,35.8512,10.6188,630,40,45,'S+2 lumineux avec parking à Khezama.','seed'),
  ('Studio meublé','studio','Sousse','Hammam Sousse',360,30,1,1,1,true,false,true,false,false,false,true,35.8601,10.5945,370,30,25,'Studio meublé près des transports.','seed'),
  ('S+2','appartement','Sfax','Sakiet Ezzit',480,78,2,2,1,false,true,false,false,false,false,true,34.7985,10.7612,470,30,35,'S+2 au premier étage, avec parking.','seed'),
  ('S+1 meublé','appartement','Sfax','Sfax El Jadida',430,48,1,1,2,true,false,true,false,false,false,true,34.7308,10.7541,440,20,35,'S+1 meublé et climatisé en centre-ville.','seed'),
  ('S+3','appartement','Sfax','Gremda',700,115,3,3,2,false,true,true,true,false,true,false,34.7694,10.7315,500,45,60,'Grand S+3 avec jardin (prix volontairement élevé : exemple d''annonce atypique).','seed'),
  ('Studio meublé','studio','Monastir','Monastir Centre',340,28,1,1,3,true,false,false,false,false,false,true,35.7651,10.8105,350,15,25,'Petit studio meublé pour étudiant.','seed'),
  ('S+2 meublé','appartement','Monastir','Skanes',580,75,2,2,1,true,true,true,false,false,false,false,35.7662,10.7718,600,35,45,'S+2 meublé à Skanes, avec parking.','seed'),
  ('S+1','appartement','Nabeul','Nabeul Centre',380,50,1,1,1,false,false,false,false,false,false,true,36.4553,10.7362,390,20,30,'S+1 en centre-ville, proche des transports.','seed'),
  ('S+2 meublé','appartement','Nabeul','Hammamet',620,85,2,2,2,true,true,true,false,true,false,false,36.4012,10.6150,650,40,50,'S+2 meublé à Hammamet.','seed'),
  ('S+2','appartement','Bizerte','Corniche de Bizerte',500,82,2,2,3,false,true,false,true,true,false,false,37.2941,9.8712,510,35,40,'S+2 avec vue, parking et ascenseur.','seed'),
  ('S+1','appartement','Bizerte','Menzel Bourguiba',200,52,1,1,0,false,false,false,false,false,false,true,37.1551,9.7862,320,25,25,'S+1 rez-de-chaussée (prix volontairement bas : exemple d''annonce atypique).','seed'),
  ('S+1 meublé','appartement','Gabès','Gabès Centre',350,46,1,1,2,true,false,true,false,false,false,true,33.8822,10.0975,360,15,30,'S+1 meublé en centre-ville.','seed'),
  ('S+2','appartement','Kairouan','Kairouan Centre',330,72,2,2,1,false,false,false,false,false,false,true,35.6788,10.0951,340,20,30,'S+2 simple proche des commerces.','seed'),
  ('Studio meublé','studio','Gafsa','Gafsa Centre',260,28,1,1,1,true,false,true,false,false,false,true,34.4258,8.7835,270,15,25,'Studio meublé climatisé.','seed'),
  ('S+2 meublé','appartement','Médenine','Houmt Souk',520,70,2,2,0,true,true,true,false,false,true,false,33.8744,10.8581,530,30,40,'S+2 meublé avec jardin à Djerba.','seed');

-- Écart prix annonce / prix estimé et drapeau (mêmes règles que schema.sql)
update public.listings
set price_gap_pct = round(((price - estimated_price)::numeric / estimated_price) * 100, 1),
    price_flag = case
      when (price - estimated_price)::numeric / estimated_price >  0.30 then 'high'
      when (price - estimated_price)::numeric / estimated_price < -0.30 then 'low'
      when (price - estimated_price)::numeric / estimated_price <= -0.05 then 'good'
      else 'ok'
    end
where source = 'seed' and region not in ('Tunis', 'Ariana', 'Ben Arous', 'Manouba');

commit;

-- Vérification : 16 annonces réparties sur 9 gouvernorats
select region, count(*) as annonces
from public.listings
where source = 'seed' and region not in ('Tunis', 'Ariana', 'Ben Arous', 'Manouba')
group by region
order by region;
