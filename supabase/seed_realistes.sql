-- =====================================================================
-- SmartRent : prix de démonstration plus réalistes pour les annonces de test (source = 'seed')
-- À exécuter dans Supabase > SQL Editor, puis « npm run recalcul » dans backend/ (les estimations sont recalculées).
-- Les prix des annonces de test étaient inventés et donnaient des écarts étonnants (jusqu'à −65 %).
-- Ici, chaque loyer est ramené à ±10 % de l'estimation du modèle : ce sont des DONNÉES DE DÉMONSTRATION alignées
-- sur le modèle (raisonnement circulaire assumé), pas de vraies annonces. Elles restent marquées source = 'seed'
-- et restent exclues de l'entraînement. Trois annonces gardent leur prix pour montrer les drapeaux atypiques :
-- Raoued (au-dessus), Le Bardo S+1 (nettement en dessous), Lac 2 (bon plan). Les gouvernorats non couverts
-- (Gabès, Gafsa, Kairouan, Médenine) ne sont pas modifiés. Ne supprime rien et peut être relancé.
-- =====================================================================

begin;

update public.listings set price = 1000 where id = 'd8be37ba-df2b-4947-87e1-2e6bb114659e' and source = 'seed'; -- Ariana Ville (Ariana) : 590 -> 1000
update public.listings set price = 1560 where id = '34569f73-561b-46ab-9aeb-a0ef333ba244' and source = 'seed'; -- Cité Ghazela (Ariana) : 780 -> 1560
update public.listings set price = 1210 where id = 'b38de3b3-15d1-4e83-9835-963783f5c91e' and source = 'seed'; -- El Menzah 6 (Ariana) : 650 -> 1210
update public.listings set price = 910 where id = 'ec65c818-ead1-463e-947b-4401d5978853' and source = 'seed'; -- Ennasr 1 (Ariana) : 280 -> 910
update public.listings set price = 900 where id = '64b1a966-7820-4976-9945-89d9c021f500' and source = 'seed'; -- Ennasr 2 (Ariana) : 560 -> 900
update public.listings set price = 970 where id = '18100b86-b730-4cbd-943f-df242c5fee69' and source = 'seed'; -- La Soukra (Ariana) : 900 -> 970
update public.listings set price = 640 where id = '0bbcbd8c-dac6-4ef2-911d-0a3f907f05f8' and source = 'seed'; -- Mnihla (Ariana) : 350 -> 640
update public.listings set price = 710 where id = 'c478f2b5-5e74-4710-be9c-e008191e350f' and source = 'seed'; -- Ben Arous (Ben Arous) : 450 -> 710
update public.listings set price = 670 where id = '2faf597f-0ad4-447b-b803-0330aff00f3b' and source = 'seed'; -- Mourouj (Ben Arous) : 400 -> 670
update public.listings set price = 1090 where id = '7856863e-74a8-48c5-810d-2e266254549c' and source = 'seed'; -- Corniche de Bizerte (Bizerte) : 500 -> 1090
update public.listings set price = 550 where id = 'e22f62c0-ad47-48c8-8124-fff94d6e23af' and source = 'seed'; -- Menzel Bourguiba (Bizerte) : 200 -> 550
update public.listings set price = 830 where id = '018cbad4-5155-4e94-b197-0074f2ae18ab' and source = 'seed'; -- Denden (Manouba) : 520 -> 830
update public.listings set price = 320 where id = '13a8e30e-c96f-4477-8136-0887970a8614' and source = 'seed'; -- Manouba (Manouba) : 330 -> 320
update public.listings set price = 540 where id = 'e018c6f1-e8bb-4445-b6b2-9d4af0488ed9' and source = 'seed'; -- Manouba (Manouba) : 420 -> 540
update public.listings set price = 350 where id = 'c6a9c861-26da-40b1-b4cf-f5e6a84f8cbd' and source = 'seed'; -- Monastir Centre (Monastir) : 340 -> 350
update public.listings set price = 980 where id = 'bd91fba1-a8b8-453f-bbdd-b0d2a1cefb9c' and source = 'seed'; -- Skanes (Monastir) : 580 -> 980
update public.listings set price = 1670 where id = '559bfcf8-394a-4ba6-abd5-bffa94e5c3e2' and source = 'seed'; -- Hammamet (Nabeul) : 620 -> 1670
update public.listings set price = 640 where id = 'cd0f1790-968d-4281-a1d1-776039fafd0c' and source = 'seed'; -- Nabeul Centre (Nabeul) : 380 -> 640
update public.listings set price = 1460 where id = '508697d4-0457-41e3-854f-b8d09af7eeff' and source = 'seed'; -- Gremda (Sfax) : 700 -> 1460
update public.listings set price = 700 where id = '910b097c-aa99-49e8-be09-4ec757d17a2a' and source = 'seed'; -- Sakiet Ezzit (Sfax) : 480 -> 700
update public.listings set price = 650 where id = 'ff1ea00a-bc92-4267-ab59-f4646251fd1f' and source = 'seed'; -- Sfax El Jadida (Sfax) : 430 -> 650
update public.listings set price = 420 where id = '7d6d3d8f-de39-4624-a1a3-a25f48c3473b' and source = 'seed'; -- Hammam Sousse (Sousse) : 360 -> 420
update public.listings set price = 1120 where id = 'fd8da366-b1f3-462d-bbed-8f6f34f5d404' and source = 'seed'; -- Khezama (Sousse) : 650 -> 1120
update public.listings set price = 1390 where id = '7e544c82-392c-4796-b1ff-eec28c75bbd1' and source = 'seed'; -- Sahloul (Sousse) : 520 -> 1390
update public.listings set price = 600 where id = 'fba938be-4dc9-47d4-a919-54dc487bad66' and source = 'seed'; -- Le Bardo (Tunis) : 380 -> 600

commit;

-- Contrôle : nombre d'annonces de test modifiées attendu : 25
select count(*) as annonces_seed from public.listings where source = 'seed';
