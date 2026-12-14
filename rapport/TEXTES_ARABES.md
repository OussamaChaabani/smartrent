# Textes arabes à relire

Un seul fichier pour relire toute l’interface en arabe. **Colonne de gauche : le français (référence). Colonne de droite : l’arabe actuel.**

Comment corriger : écrivez votre version dans la colonne « العربية » (ou dites-moi la clé et le texte), puis je reporte les changements dans `smartrent-frontend/src/i18n/locales/ar.json`.

À respecter :

- Gardez les parties entre accolades telles quelles : `{{name}}`, `{{count}}`, `{{price}}`… Elles sont remplacées par le programme (nom d’une annonce, nombre, montant).
- Les noms de lieux (quartiers, gouvernorats, universités) restent en lettres latines : décision du projet, la traduction est une perspective du rapport.
- Les chiffres restent occidentaux (0-9).
- Les clés finissant par `_zero`, `_one`, `_two`, `_few`, `_many`, `_other` sont les six formes du pluriel arabe selon le nombre : 0, 1, 2, 3 à 10, 11 à 99, 100 et plus.

Choix de vocabulaire à confirmer : « إيجار » pour *loyer*, « مسكن » pour *logement*, « إعلان » pour *annonce*, « مفضلة » pour *favoris*, « لوحة القيادة » pour *dashboard*, « درجة التوافق » pour *score de compatibilité*, « تكلفة إجمالية » pour *coût global*.

## Barre de navigation

| Clé | Français | العربية |
|---|---|---|
| `nav.search` | Rechercher | بحث |
| `nav.compare` | Comparer | مقارنة |
| `nav.favorites` | Favoris | المفضلة |
| `nav.dashboard` | Tableau de bord | لوحة القيادة |
| `nav.mine` | Mes annonces | إعلاناتي |
| `nav.login` | Se connecter | تسجيل الدخول |
| `nav.signup` | Créer un compte | إنشاء حساب |
| `nav.menu` | Menu | القائمة |
| `nav.main` | Navigation principale | التنقل الرئيسي |
| `nav.publish` | Publier une annonce | نشر إعلان |
| `nav.profile` | Mon profil | ملفي الشخصي |
| `nav.logout` | Déconnexion | تسجيل الخروج |
| `nav.language` | Langue | اللغة |

## Pied de page

| Clé | Français | العربية |
|---|---|---|
| `footer.tagline` | SmartRent · Plateforme intelligente d’aide à la location | SmartRent · منصّة ذكية للمساعدة على كراء المساكن |
| `footer.project` | Projet académique · Tunisie · 2026 | مشروع أكاديمي · تونس · 2026 |

## États (chargement, erreurs)

| Clé | Français | العربية |
|---|---|---|
| `state.loading` | Chargement… | جارٍ التحميل… |
| `state.loadError` | Impossible de charger les données. | تعذّر تحميل البيانات. |
| `state.retry` | Réessayer | إعادة المحاولة |
| `state.renderError` | Une erreur est survenue lors de l’affichage de cette page. | حدث خطأ أثناء عرض هذه الصفحة. |

## Avis « lieu non défini »

| Clé | Français | العربية |
|---|---|---|
| `locationNotice.text` | Choisissez votre lieu d’étude ou de travail pour voir les distances et un coût de transport adapté. | اختر مكان دراستك أو عملك لعرض المسافات وكلفة نقل مناسبة. |
| `locationNotice.link` | Compléter mon profil | أكمل ملفي الشخصي |

## Boutons de comparaison

| Clé | Français | العربية |
|---|---|---|
| `compare.toggle` | Comparer | قارن |
| `compare.go` | Comparer la sélection ({{count}}) | مقارنة المختارة ({{count}}) |
| `compare.one` | 1 logement choisi : ajoutez-en un autre | تم اختيار مسكن واحد: أضف مسكنًا آخر |
| `compare.pick` | Cochez {{min}} à {{max}} logements à comparer | حدّد من {{min}} إلى {{max}} مساكن للمقارنة |
| `compare.clear` | Vider la sélection | مسح الاختيار |

## Listes de choix (statuts, types, équipements…)

| Clé | Français | العربية |
|---|---|---|
| `options.status.etudiant` | Étudiant(e) | طالب / طالبة |
| `options.status.travailleur` | Travailleur / travailleuse | عامل / عاملة |
| `options.status.particulier` | Particulier | فرد |
| `options.type.appartement` | Appartement | شقة |
| `options.type.studio` | Studio | ستوديو |
| `options.type.maison` | Maison | منزل |
| `options.type.colocation` | Colocation | سكن مشترك |
| `options.noPreference` | Peu importe | لا يهم |
| `options.bedrooms.all` | Toutes | الكل |
| `options.bedrooms.threePlus` | 3 et plus | 3 فأكثر |
| `options.furnished.yes` | Meublé | مفروش |
| `options.furnished.no` | Non meublé | غير مفروش |
| `options.equipment.parking` | Parking | موقف سيارات |
| `options.equipment.near_transport` | Transport à proximité | وسائل نقل قريبة |
| `options.equipment.air_conditioning` | Climatisation | تكييف |
| `options.equipment.heating` | Chauffage | تدفئة |
| `options.equipment.elevator` | Ascenseur | مصعد |
| `options.equipment.garden` | Jardin / terrasse | حديقة / شرفة |
| `options.weight.budget` | Budget | الميزانية |
| `options.weight.distance` | Distance | المسافة |
| `options.weight.surface` | Superficie | المساحة |
| `options.weight.equipment` | Équipements | التجهيزات |
| `options.weight.price` | Prix cohérent avec l’estimation | سعر متوافق مع التقدير |
| `options.listingStatus.active` | En ligne | منشور |
| `options.listingStatus.draft` | Brouillon | مسودة |
| `options.listingStatus.archived` | Archivée | مؤرشف |
| `options.flag.ok` | Prix cohérent | سعر معقول |
| `options.flag.good` | Bonne affaire | صفقة جيدة |
| `options.flag.high` | Au-dessus de l’estimation | أعلى من التقدير |
| `options.flag.low` | En dessous de l’estimation | أقل من التقدير |
| `options.region.all` | Toute la Tunisie | كامل تونس |
| `options.region.grandTunis` | Grand Tunis | تونس الكبرى |

## Prix estimé par l’IA

| Clé | Français | العربية |
|---|---|---|
| `estimate.label` | Prix estimé par l’IA | السعر المقدَّر بالذكاء الاصطناعي |
| `estimate.testLabel` | Prix estimé (données de test) | السعر المقدَّر (بيانات تجريبية) |
| `estimate.unavailable.type_non_couvert` | Estimation non disponible pour ce type de logement (colocation, foyer). | التقدير غير متاح لهذا النوع من المساكن (سكن مشترك، نزل). |
| `estimate.unavailable.gouvernorat_non_couvert` | Estimation non disponible pour ce gouvernorat : pas assez de données. | التقدير غير متاح لهذه الولاية: البيانات غير كافية. |
| `estimate.unavailable.default` | Estimation non disponible pour ce logement. | التقدير غير متاح لهذا المسكن. |
| `estimate.rareDistrict` | Ce quartier est peu représenté dans nos données : estimation moins précise. | هذا الحي ضعيف التمثيل في بياناتنا: التقدير أقل دقة. |
| `estimate.range` | fourchette conseillée : {{range}} | النطاق المقترح: {{range}} |
| `estimate.rangeText` | {{low}} à {{high}} | من {{low}} إلى {{high}} |

## Formats (unités, étages, meublé)

| Clé | Français | العربية |
|---|---|---|
| `format.unit.price` | DT | د.ت |
| `format.unit.km` | km | كم |
| `format.unit.area` | m² | م² |
| `format.bedrooms_zero` | {{count}} chambres | {{count}} غرفة |
| `format.bedrooms_one` | {{count}} chambre | غرفة واحدة |
| `format.bedrooms_two` | {{count}} chambres | غرفتان |
| `format.bedrooms_few` | {{count}} chambres | {{count}} غرف |
| `format.bedrooms_many` | {{count}} chambres | {{count}} غرفة |
| `format.bedrooms_other` | {{count}} chambres | {{count}} غرفة |
| `format.floor.ground` | Rez-de-chaussée | الطابق الأرضي |
| `format.floor.first` | 1er étage | الطابق الأول |
| `format.floor.nth` | {{n}}e étage | الطابق {{n}} |
| `format.furnished` | Meublé | مفروش |
| `format.unfurnished` | Non meublé | غير مفروش |

## Phrases des annonces

| Clé | Français | العربية |
|---|---|---|
| `listingText.distanceUnknown` | Distance inconnue | المسافة غير معروفة |
| `listingText.distanceFrom` | {{distance}} de {{place}} | {{distance}} عن {{place}} |
| `listingText.yourPlace` | votre lieu | مكانك |
| `listingText.totalAll` | ≈ {{price}} / mois tout compris | ≈ {{price}} / شهريًا شامل كل شيء |
| `listingText.totalNoTransport` | ≈ {{price}} / mois hors transport (inconnu) | ≈ {{price}} / شهريًا دون النقل (غير معروف) |
| `listingText.publishedToday` | publié aujourd’hui | نُشر اليوم |
| `listingText.publishedAgo_zero` | publié il y a {{count}} jours | نُشر منذ {{count}} يوم |
| `listingText.publishedAgo_one` | publié il y a {{count}} jour | نُشر منذ يوم واحد |
| `listingText.publishedAgo_two` | publié il y a {{count}} jours | نُشر منذ يومين |
| `listingText.publishedAgo_few` | publié il y a {{count}} jours | نُشر منذ {{count}} أيام |
| `listingText.publishedAgo_many` | publié il y a {{count}} jours | نُشر منذ {{count}} يومًا |
| `listingText.publishedAgo_other` | publié il y a {{count}} jours | نُشر منذ {{count}} يوم |
| `listingText.criteria.budget` | Budget | الميزانية |
| `listingText.criteria.distance` | Distance | المسافة |
| `listingText.criteria.surface` | Superficie | المساحة |
| `listingText.criteria.equipment` | Équipements | التجهيزات |
| `listingText.criteria.price` | Prix | السعر |
| `listingText.ignored` | {{criterion}} : {{reason}} | {{criterion}}: {{reason}} |
| `listingText.reason.location_missing_known` | la position de ce logement n’est pas connue | موقع هذا المسكن غير معروف |
| `listingText.reason.location_missing_profile` | aucun lieu d’étude ou de travail dans votre profil | لا يوجد مكان دراسة أو عمل في ملفك الشخصي |
| `listingText.reason.surface_missing` | la superficie n’est pas indiquée | المساحة غير مذكورة |
| `listingText.reason.no_preference` | votre profil n’exprime aucun souhait | ملفك الشخصي لا يحدد أي رغبة |
| `listingText.reason.estimate_missing` | aucune estimation du prix pour le moment | لا يوجد تقدير للسعر حاليًا |
| `listingText.reason.equipment_missing` | aucun équipement n’est indiqué, l’estimation serait trop basse | لم يُذكر أي تجهيز، لذلك سيكون التقدير منخفضًا جدًا |
| `listingText.reason.default` | donnée indisponible | بيانات غير متاحة |

## Erreurs de connexion

| Clé | Français | العربية |
|---|---|---|
| `auth.errors.invalidLogin` | E-mail ou mot de passe incorrect. | البريد الإلكتروني أو كلمة المرور غير صحيحة. |
| `auth.errors.alreadyExists` | Un compte existe déjà avec cet e-mail. | يوجد حساب بهذا البريد الإلكتروني بالفعل. |
| `auth.errors.passwordShort` | Le mot de passe doit contenir au moins 6 caractères. | يجب أن تتكوّن كلمة المرور من 6 أحرف على الأقل. |
| `auth.errors.passwordSame` | Choisissez un mot de passe différent de l’ancien. | اختر كلمة مرور مختلفة عن القديمة. |
| `auth.errors.notConfirmed` | Confirmez votre e-mail avant de vous connecter. | أكّد بريدك الإلكتروني قبل تسجيل الدخول. |
| `auth.errors.invalidEmail` | Adresse e-mail invalide. | عنوان البريد الإلكتروني غير صالح. |
| `auth.errors.rateLimit` | Trop de tentatives. Patientez un moment avant de réessayer. | محاولات كثيرة جدًا. انتظر قليلًا قبل إعادة المحاولة. |
| `auth.errors.sessionExpired` | Votre session a expiré. Demandez un nouveau lien. | انتهت جلستك. اطلب رابطًا جديدًا. |
| `auth.errors.network` | Impossible de joindre le serveur. Vérifiez votre connexion et le fichier .env. | تعذّر الاتصال بالخادم. تحقّق من اتصالك ومن ملف .env. |
| `auth.errors.generic` | Une erreur est survenue. | حدث خطأ ما. |

## Validation et détails d’erreur

| Clé | Français | العربية |
|---|---|---|
| `validation.emailRequired` | Indiquez votre adresse e-mail. | أدخل عنوان بريدك الإلكتروني. |
| `validation.invalid_type` | Valeur manquante ou d’un type incorrect. | قيمة مفقودة أو من نوع غير صحيح. |
| `validation.too_small` | Valeur trop petite ou trop courte (minimum {{min}}). | القيمة صغيرة أو قصيرة جدًا (الحد الأدنى {{min}}). |
| `validation.too_big` | Valeur trop grande ou trop longue (maximum {{max}}). | القيمة كبيرة أو طويلة جدًا (الحد الأقصى {{max}}). |
| `validation.invalid_value` | Valeur non autorisée. | قيمة غير مسموح بها. |
| `validation.invalid_format` | Format invalide. | صيغة غير صالحة. |
| `validation.invalid_union` | Valeur invalide. | قيمة غير صالحة. |
| `validation.unrecognized_keys` | Champ inconnu. | حقل غير معروف. |
| `validation.coordinates_together` | La latitude et la longitude doivent être fournies ensemble. | يجب إدخال خط العرض وخط الطول معًا. |
| `validation.ids_distinct` | Choisissez des annonces différentes. | اختر إعلانات مختلفة. |
| `validation.no_change` | Aucune modification fournie. | لم يتم تقديم أي تعديل. |
| `validation.surface_required` | La superficie est obligatoire pour publier une annonce. | المساحة مطلوبة لنشر الإعلان. |
| `validation.photo_not_own` | Cette photo n’appartient pas à votre compte. | هذه الصورة لا تخص حسابك. |
| `validation.photos_distinct` | Une même photo est ajoutée deux fois. | تمت إضافة الصورة نفسها مرتين. |
| `validation.generic` | Valeur invalide. | قيمة غير صالحة. |
| `validation.line` | {{field}} : {{message}} | {{field}}: {{message}} |
| `validation.fields.full_name` | nom complet | الاسم الكامل |
| `validation.fields.status` | statut | الوضع |
| `validation.fields.budget_max` | budget maximum | الميزانية القصوى |
| `validation.fields.workplace_name` | lieu | المكان |
| `validation.fields.workplace_lat` | latitude du lieu | خط عرض المكان |
| `validation.fields.workplace_lng` | longitude du lieu | خط طول المكان |
| `validation.fields.region` | région | المنطقة |
| `validation.fields.distance_max_km` | distance maximale | أقصى مسافة |
| `validation.fields.surface_min` | superficie minimale | المساحة الدنيا |
| `validation.fields.rooms` | pièces | الغرف |
| `validation.fields.furnished` | ameublement | التأثيث |
| `validation.fields.title` | titre | عنوان الإعلان |
| `validation.fields.property_type` | type de bien | نوع العقار |
| `validation.fields.district` | quartier | الحي |
| `validation.fields.address` | adresse | العنوان البريدي |
| `validation.fields.price` | loyer | الإيجار |
| `validation.fields.surface` | superficie | المساحة |
| `validation.fields.bedrooms` | chambres | الغرف |
| `validation.fields.floor` | étage | الطابق |
| `validation.fields.description` | description | الوصف |
| `validation.fields.lat` | latitude | خط العرض |
| `validation.fields.lng` | longitude | خط الطول |
| `validation.fields.transport_cost_est` | transport estimé | النقل التقديري |
| `validation.fields.charges_est` | charges estimées | المصاريف التقديرية |
| `validation.fields.ids` | annonces | الإعلانات |
| `validation.fields.listing_ids` | annonces | الإعلانات |
| `validation.fields.photos` | photos | الصور |

## Résumé du profil

| Clé | Français | العربية |
|---|---|---|
| `profile.summary.budget` | Budget | الميزانية |
| `profile.summary.budgetMax` | {{price}} max | {{price}} كحد أقصى |
| `profile.summary.place` | Lieu | المكان |
| `profile.summary.placeEmpty` | À renseigner | يجب تحديده |
| `profile.summary.region` | Région | المنطقة |
| `profile.summary.distance` | Distance | المسافة |
| `profile.summary.distanceMax` | {{distance}} max | {{distance}} كحد أقصى |
| `profile.summary.home` | Logement | المسكن |
| `profile.summary.areaMin` | {{area}} min | {{area}} كحد أدنى |
| `profile.summary.amenities` | Équipements | التجهيزات |
| `profile.summary.none` | Aucun | لا شيء |

## Photos des annonces (formulaire et galerie)

| Clé | Français | العربية |
|---|---|---|
| `photos.legend` | Photos ({{count}}/{{max}}) | الصور ({{count}}/{{max}}) |
| `photos.hint` | JPEG, PNG ou WebP. Les photos sont réduites avant l’envoi (2 Mo au plus par fichier). La première est la photo de couverture. | JPEG أو PNG أو WebP. يتم تصغير الصور قبل الرفع (2 ميغابايت كحد أقصى للملف). الصورة الأولى هي صورة الغلاف. |
| `photos.add` | Ajouter des photos | إضافة صور |
| `photos.uploading` | Envoi en cours… | جارٍ الرفع… |
| `photos.cover` | Couverture | الغلاف |
| `photos.makeCover` | Mettre en couverture | جعلها الغلاف |
| `photos.remove` | Retirer la photo {{n}} | حذف الصورة {{n}} |
| `photos.alt` | Photo {{n}} de l’annonce | صورة الإعلان {{n}} |
| `photos.errors.type` | « {{name}} » n’est pas une image JPEG, PNG ou WebP. | الملف «{{name}}» ليس صورة بصيغة JPEG أو PNG أو WebP. |
| `photos.errors.unreadable` | « {{name}} » n’a pas pu être lue. | تعذّرت قراءة الملف «{{name}}». |
| `photos.errors.too_big` | « {{name}} » reste trop lourde après réduction (2 Mo au plus). | الملف «{{name}}» ما زال كبيرًا بعد التصغير (2 ميغابايت كحد أقصى). |
| `photos.errors.upload` | L’envoi de « {{name}} » a échoué. Réessayez. | فشل رفع الملف «{{name}}». أعد المحاولة. |
| `photos.errors.max` | Une annonce a au plus {{max}} photos : les photos en trop n’ont pas été ajoutées. | للإعلان {{max}} صور على الأكثر: لم تتم إضافة الصور الزائدة. |
| `gallery.label` | Photos du logement | صور المسكن |
| `gallery.photo` | Photo {{n}} sur {{total}} | الصورة {{n}} من {{total}} |
| `gallery.show` | Afficher la photo {{n}} sur {{total}} | عرض الصورة {{n}} من {{total}} |

## Formulaire d’annonce

| Clé | Français | العربية |
|---|---|---|
| `listingForm.title` | Titre | عنوان الإعلان |
| `listingForm.titlePlaceholder` | Ex. S+1 meublé | مثال: S+1 مفروش |
| `listingForm.type` | Type de logement | نوع المسكن |
| `listingForm.region` | Région | المنطقة |
| `listingForm.regionPlaceholder` | Choisir un gouvernorat | اختر ولاية |
| `listingForm.district` | Quartier | الحي |
| `listingForm.districtHint` | Choisissez un quartier proposé dans la liste pour que la distance au logement puisse être calculée. | اختر حيًا من القائمة حتى يمكن حساب المسافة إلى المسكن. |
| `listingForm.districtInvite` | Précisez le quartier : l’estimation du prix en dépend beaucoup, et sans lui elle reste approximative. | حدّد الحي: يعتمد تقدير السعر عليه كثيرًا، ودونه يبقى التقدير تقريبيًا. |
| `listingForm.address` | Adresse (facultative) | العنوان (اختياري) |
| `listingForm.addressPlaceholder` | Rue, ville | الشارع، المدينة |
| `listingForm.price` | Loyer (DT / mois) | الإيجار (د.ت / شهريًا) |
| `listingForm.charges` | Charges (DT / mois) | المصاريف (د.ت / شهريًا) |
| `listingForm.optional` | Facultatif | اختياري |
| `listingForm.surface` | Superficie (m²) | المساحة (م²) |
| `listingForm.rooms` | Pièces | الغرف |
| `listingForm.floor` | Étage (0 = RDC) | الطابق (0 = الأرضي) |
| `listingForm.amenities` | Équipements | التجهيزات |
| `listingForm.amenitiesInvite` | Cochez les équipements du logement (meublé, parking, climatisation, chauffage, ascenseur) : l’estimation du prix est plus fiable et ne compare pas votre loyer à un logement sans équipement. | حدّد تجهيزات المسكن (مفروش، موقف سيارات، تكييف، تدفئة، مصعد): يكون تقدير السعر أكثر موثوقية ولا يقارن إيجارك بمسكن بلا تجهيزات. |
| `listingForm.description` | Description | الوصف |
| `listingForm.descriptionPlaceholder` | Décrivez le logement | صف المسكن |
| `listingForm.cancel` | Annuler | إلغاء |
| `listingForm.publish` | Publier l’annonce | نشر الإعلان |
| `listingForm.saveDraft` | Enregistrer en brouillon | حفظ كمسودة |
| `listingForm.save` | Enregistrer les modifications | حفظ التعديلات |
| `listingForm.withdraw` | Retirer de la recherche | إزالة من البحث |
| `listingForm.estimatePending` | Estimation du prix : elle sera calculée à l’enregistrement. | تقدير السعر: سيُحسب عند الحفظ. |
| `listingForm.estimateRecalc` | Elle est recalculée quand vous enregistrez des modifications. | يُعاد حسابه عند حفظ التعديلات. |
| `listingForm.errors.price` | Le loyer doit être un montant entier en dinars. | يجب أن تكون الإيجار مبلغًا صحيحًا بالدينار. |
| `listingForm.errors.surface` | La superficie doit être un nombre entier de m². | يجب أن تكون المساحة عددًا صحيحًا من الأمتار المربعة. |
| `listingForm.errors.rooms` | Le nombre de pièces est invalide. | عدد الغرف غير صالح. |
| `listingForm.errors.floor` | L’étage doit être un nombre entier (0 pour le rez-de-chaussée). | يجب أن يكون الطابق عددًا صحيحًا (0 للطابق الأرضي). |
| `listingForm.errors.charges_est` | Les charges doivent être un montant entier en dinars. | يجب أن تكون المصاريف مبلغًا صحيحًا بالدينار. |
| `listingForm.errors.title` | Le titre doit contenir au moins 3 caractères. | يجب أن يحتوي عنوان الإعلان على 3 أحرف على الأقل. |
| `listingForm.errors.region` | Choisissez le gouvernorat du logement. | اختر ولاية المسكن. |
| `listingForm.errors.priceMissing` | Indiquez le loyer mensuel. | أدخل الإيجار الشهرية. |

## Analyse du prix

| Clé | Français | العربية |
|---|---|---|
| `priceAnalysis.title` | Analyse du prix | تحليل السعر |
| `priceAnalysis.pending` | L’estimation n’est pas encore disponible pour cette annonce. | التقدير غير متاح بعد لهذا الإعلان. |
| `priceAnalysis.listingPrice` | Prix de l’annonce | سعر الإعلان |
| `priceAnalysis.gap` | Écart | الفارق |
| `priceAnalysis.range` | Fourchette conseillée : {{range}}. | النطاق المقترح: {{range}}. |
| `priceAnalysis.captionEstimate` | Estimé {{value}} | المقدَّر {{value}} |
| `priceAnalysis.captionListing` | Annonce {{value}} | الإعلان {{value}} |
| `priceAnalysis.noAmenity` | Aucun équipement n’est indiqué dans cette annonce : l’estimation est moins fiable. | لا يُذكر أي تجهيز في هذا الإعلان: التقدير أقل موثوقية. |
| `priceAnalysis.noAmenityOwner` | Aucun équipement n’est indiqué dans cette annonce : l’estimation est moins fiable ; cochez les équipements dans « Mes annonces » pour l’améliorer. | لا يُذكر أي تجهيز في هذا الإعلان: التقدير أقل موثوقية؛ حدّد التجهيزات في «إعلاناتي» لتحسينه. |
| `priceAnalysis.noDistrict` | Aucun quartier n’est indiqué dans cette annonce : l’estimation est moins précise. | لا يُذكر أي حي في هذا الإعلان: التقدير أقل دقة. |
| `priceAnalysis.noDistrictOwner` | Aucun quartier n’est indiqué dans cette annonce : l’estimation est moins précise ; précisez le quartier dans « Mes annonces » pour l’améliorer. | لا يُذكر أي حي في هذا الإعلان: التقدير أقل دقة؛ حدّد الحي في «إعلاناتي» لتحسينه. |
| `priceAnalysis.message.ok` | Le prix demandé est proche de l’estimation pour des logements similaires. | السعر المطلوب قريب من التقدير لمساكن مماثلة. |
| `priceAnalysis.message.good` | Le prix demandé est inférieur à l’estimation pour des logements similaires. | السعر المطلوب أقل من التقدير لمساكن مماثلة. |
| `priceAnalysis.message.high` | Le prix demandé est supérieur à l’estimation pour des logements similaires. | السعر المطلوب أعلى من التقدير لمساكن مماثلة. |
| `priceAnalysis.message.low` | Le prix demandé est nettement inférieur à l’estimation. Vérifiez les caractéristiques du logement. | السعر المطلوب أقل بكثير من التقدير. تحقّق من خصائص المسكن. |
| `priceAnalysis.disclaimer` | Estimation indicative fournie comme aide à la décision. Elle ne prouve ni la qualité ni la fiabilité d’une annonce. | تقدير إرشادي يُقدَّم للمساعدة على اتخاذ القرار. وهو لا يثبت جودة الإعلان ولا موثوقيته. |

## Carte d’annonce

| Clé | Français | العربية |
|---|---|---|
| `listing.view` | Voir {{name}} | عرض {{name}} |
| `listing.addFavorite` | Ajouter aux favoris | إضافة إلى المفضلة |
| `listing.removeFavorite` | Retirer des favoris | إزالة من المفضلة |
| `listing.viewSheet` | Voir la fiche | عرض التفاصيل |

## Carte favori

| Clé | Français | العربية |
|---|---|---|
| `favoriteCard.rent` | Loyer | الإيجار |
| `favoriteCard.costNoTransport` | Coût hors transport (inconnu) | الكلفة دون النقل (غير معروف) |
| `favoriteCard.costTotal` | Coût global estimé | الكلفة الإجمالية المقدَّرة |
| `favoriteCard.remove` | Retirer | إزالة |

## Filtres

| Clé | Français | العربية |
|---|---|---|
| `filters.title` | Filtres | التصفية |
| `filters.region` | Région | المنطقة |
| `filters.regionProfile` | Celle de mon profil | منطقة ملفي الشخصي |
| `filters.priceMax` | Loyer maximum | أقصى إيجار |
| `filters.distanceMax` | Distance max | أقصى مسافة |
| `filters.unlimited` | Sans limite | بلا حد |
| `filters.surfaceMin` | Surface minimale (m²) | أدنى مساحة (م²) |
| `filters.surfacePlaceholder` | Sans minimum | بلا حد أدنى |
| `filters.bedrooms` | Chambres | الغرف |
| `filters.furnishing` | Ameublement | التأثيث |
| `filters.amenities` | Équipements | التجهيزات |
| `filters.apply` | Appliquer les filtres | تطبيق التصفية |
| `filters.reset` | Réinitialiser | إعادة التعيين |
| `filters.editProfile` | Modifier mon profil de recherche | تعديل ملف البحث الخاص بي |

## Recherche de l’accueil

| Clé | Français | العربية |
|---|---|---|
| `homeSearch.place` | Lieu d’étude ou de travail | مكان الدراسة أو العمل |
| `homeSearch.myPlace` | Mon lieu : {{name}} | مكاني: {{name}} |
| `homeSearch.choosePlace` | Choisir un lieu | اختر مكانًا |
| `homeSearch.budget` | Budget max (DT) | أقصى ميزانية (د.ت) |
| `homeSearch.budgetPlaceholder` | Ex. 600 | مثال: 600 |
| `homeSearch.submit` | Rechercher | بحث |
| `homeSearch.note` | Le lieu et le budget choisis sont enregistrés dans votre profil. | يُحفظ المكان والميزانية المختاران في ملفك الشخصي. |
| `homeSearch.errors.budget` | Le budget doit être un montant entier en dinars. | يجب أن تكون الميزانية مبلغًا صحيحًا بالدينار. |

## Mes annonces (éléments)

| Clé | Français | العربية |
|---|---|---|
| `myListing.views_zero` | {{count}} consultations | {{count}} مشاهدة |
| `myListing.views_one` | {{count}} consultation | مشاهدة واحدة |
| `myListing.views_two` | {{count}} consultations | مشاهدتان |
| `myListing.views_few` | {{count}} consultations | {{count}} مشاهدات |
| `myListing.views_many` | {{count}} consultations | {{count}} مشاهدة |
| `myListing.views_other` | {{count}} consultations | {{count}} مشاهدة |
| `myListing.confirm` | Supprimer définitivement ? | حذف نهائي؟ |
| `myListing.confirmYes` | Oui, supprimer | نعم، احذف |
| `myListing.cancel` | Annuler | إلغاء |
| `myListing.edit` | Modifier | تعديل |
| `myListing.delete` | Supprimer | حذف |

## Score de compatibilité

| Clé | Français | العربية |
|---|---|---|
| `score.title` | Comment ce score est obtenu | كيف يُحسب هذا التقييم |
| `score.ignoredIntro` | Critères non notés, sans effet sur le score : | معايير غير مُقيَّمة، دون أثر على التقييم: |
| `score.footnote` | Le score pondère les critères notés selon les priorités de votre profil. | يرجّح التقييم المعايير المُقيَّمة بحسب أولويات ملفك الشخصي. |
| `score.lines.budget_ok` | Budget · {{price}} sur {{max}} | الميزانية · {{price}} من {{max}} |
| `score.lines.budget_over` | Budget · {{price}} pour {{max}} max | الميزانية · {{price}} مقابل حدّ أقصى {{max}} |
| `score.lines.distance_ok` | Distance · {{distance}} sur {{max}} max | المسافة · {{distance}} من أصل {{max}} كحد أقصى |
| `score.lines.distance_over` | Distance · {{distance}} pour {{max}} max | المسافة · {{distance}} مقابل حدّ أقصى {{max}} |
| `score.lines.surface_ok` | Superficie · {{surface}} pour {{min}} min | المساحة · {{surface}} مقابل حدّ أدنى {{min}} |
| `score.lines.surface_small` | Superficie · {{surface}} pour {{min}} min | المساحة · {{surface}} مقابل حدّ أدنى {{min}} |
| `score.lines.equipment` | Équipements · {{parts}} | التجهيزات · {{parts}} |
| `score.lines.equipmentMissing` | manque : {{list}} | ينقص: {{list}} |
| `score.lines.price_consistent` | Prix cohérent avec l’estimation | السعر متوافق مع التقدير |
| `score.lines.price_above` | Prix au-dessus de l’estimation | السعر أعلى من التقدير |
| `score.lines.price_below` | Prix inférieur à l’estimation | السعر أقل من التقدير |
| `score.lines.price_far_below` | Prix très inférieur à l’estimation, à vérifier | السعر أقل بكثير من التقدير، يستحق التحقق |
| `score.wish.parking` | parking | موقف سيارات |
| `score.wish.transport` | transport à proximité | النقل قريب |
| `score.wish.air_conditioning` | climatisation | تكييف |
| `score.wish.heating` | chauffage | تدفئة |
| `score.wish.elevator` | ascenseur | مصعد |
| `score.wish.garden` | jardin / terrasse | حديقة / شرفة |
| `score.wish.furnished` | meublé | مفروش |
| `score.wish.unfurnished` | non meublé | غير مفروش |

## Coût mensuel global

| Clé | Français | العربية |
|---|---|---|
| `cost.title` | Coût mensuel global | الكلفة الشهرية الإجمالية |
| `cost.rent` | Loyer | الإيجار |
| `cost.transport` | Transport | النقل |
| `cost.transportBy.distance` | Transport (selon la distance) | النقل (بحسب المسافة) |
| `cost.transportBy.listing` | Transport (indiqué par l’annonce) | النقل (مذكور في الإعلان) |
| `cost.unknown` | Inconnu | غير معروف |
| `cost.chargesDefault` | Charges (forfait par défaut) | المصاريف (مبلغ افتراضي) |
| `cost.chargesListing` | Charges (indiquées par l’annonce) | المصاريف (مذكورة في الإعلان) |
| `cost.totalNoTransport` | Total hors transport | المجموع دون النقل |
| `cost.total` | Total estimé | المجموع المقدَّر |
| `cost.note` | Transport et charges sont des estimations. | النقل والمصاريف مجرد تقديرات. |

## Graphique des loyers

| Clé | Français | العربية |
|---|---|---|
| `rentChart.listings_zero` | {{count}} annonces | {{count}} إعلان |
| `rentChart.listings_one` | {{count}} annonce | إعلان واحد |
| `rentChart.listings_two` | {{count}} annonces | إعلانان |
| `rentChart.listings_few` | {{count}} annonces | {{count}} إعلانات |
| `rentChart.listings_many` | {{count}} annonces | {{count}} إعلانًا |
| `rentChart.listings_other` | {{count}} annonces | {{count}} إعلان |
| `rentChart.legend` | Ligne pointillée : votre budget ({{budget}}). Moyenne des annonces en ligne, hors colocations ; une seule annonce par quartier est un exemple, pas une moyenne. | الخط المنقّط: ميزانيتك ({{budget}}). متوسط الإعلانات المنشورة دون السكن المشترك؛ إعلان واحد في الحي مجرد مثال وليس متوسطًا. |

## Carte

| Clé | Français | العربية |
|---|---|---|
| `map.empty` | Aucune position connue pour ces logements : la carte s’affichera dès qu’ils en auront une. | لا يوجد موقع معروف لهذه المساكن: ستظهر الخريطة بمجرد أن يكون لها موقع. |
| `map.loading` | Chargement de la carte… | جارٍ تحميل الخريطة… |
| `map.label` | Carte des logements | خريطة المساكن |
| `map.group_zero` | {{count}} logements | {{count}} مسكن |
| `map.group_one` | {{count}} logement | مسكن واحد |
| `map.group_two` | {{count}} logements | مسكنان |
| `map.group_few` | {{count}} logements | {{count}} مساكن |
| `map.group_many` | {{count}} logements | {{count}} مسكنًا |
| `map.group_other` | {{count}} logements | {{count}} مسكن |
| `map.yourPlace` | Votre lieu | مكانك |
| `map.compatible` | {{score}} % compatible | متوافق بنسبة {{score}}% |
| `map.approximate` | Position approximative (centre du quartier). | موقع تقريبي (مركز الحي). |

## Page d’accueil

| Clé | Français | العربية |
|---|---|---|
| `home.features.score.title` | Score de compatibilité | درجة التوافق |
| `home.features.score.text` | Chaque annonce est notée selon votre budget, la distance et vos préférences, avec l’explication du score. | يُقيَّم كل إعلان حسب ميزانيتك والمسافة وتفضيلاتك، مع شرح للدرجة. |
| `home.features.estimate.text` | Le loyer attendu est comparé au prix de l’annonce. Le prix est estimé par un modèle de Machine Learning entraîné sur des annonces de plusieurs gouvernorats. | تُقارَن الإيجار المتوقعة بسعر الإعلان. يُقدَّر السعر بنموذج تعلّم آلي مدرَّب على إعلانات من عدة ولايات. |
| `home.features.atypical.title` | Prix atypiques signalés | الإشارة إلى الأسعار غير المعتادة |
| `home.features.atypical.text` | Un écart important avec des logements similaires est signalé comme une aide à la décision, pas comme une accusation. | يُشار إلى الفارق الكبير مع مساكن مماثلة كأداة مساعدة على القرار، وليس كاتهام. |
| `home.features.cost.title` | Coût mensuel global | التكلفة الشهرية الإجمالية |
| `home.features.cost.text` | Loyer + transport + charges estimées : comparez le vrai budget, pas seulement le loyer. | الإيجار + النقل + المصاريف التقديرية: قارن الميزانية الحقيقية وليس الإيجار فقط. |
| `home.steps.profile.title` | Créez votre profil | أنشئ ملفك الشخصي |
| `home.steps.profile.text` | Budget, lieu d’étude ou de travail, distance maximale, surface, meublé, parking. | الميزانية، مكان الدراسة أو العمل، أقصى مسافة، المساحة، مفروش، موقف سيارات. |
| `home.steps.recommend.title` | Consultez vos recommandations | اطّلع على توصياتك |
| `home.steps.recommend.text` | Les annonces sont classées par compatibilité, filtrables, visibles sur la carte. | تُرتَّب الإعلانات حسب التوافق، ويمكن تصفيتها وعرضها على الخريطة. |
| `home.steps.compare.title` | Comparez et décidez | قارن وقرّر |
| `home.steps.compare.text` | Mettez plusieurs logements côte à côte : prix, prix estimé, distance et coût global. | ضع عدة مساكن جنبًا إلى جنب: السعر، السعر المقدَّر، المسافة والتكلفة الإجمالية. |
| `home.costs.a.name` | Logement A · loin | المسكن أ · بعيد |
| `home.costs.a.detail` | Loyer 450 + transport 90 | الإيجار 450 + النقل 90 |
| `home.costs.b.name` | Logement B · proche | المسكن ب · قريب |
| `home.costs.b.detail` | Loyer 500 + transport 15 | الإيجار 500 + النقل 15 |
| `home.hero.tag` | Location immobilière · Tunisie | كراء العقارات · تونس |
| `home.hero.title` | Trouvez le logement qui vous correspond, au juste prix. | اعثر على المسكن المناسب لك بالسعر العادل. |
| `home.hero.lead` | SmartRent compare les annonces, estime le prix d’un logement et calcule son coût réel avec le transport, pour décider plus vite et mieux. | يقارن SmartRent الإعلانات ويقدّر سعر المسكن ويحسب تكلفته الفعلية مع النقل، لتقرّر بسرعة وبشكل أفضل. |
| `home.hero.promise1` | Recommandations personnalisées | توصيات مخصّصة |
| `home.hero.promise3` | Coût global transparent | تكلفة إجمالية شفافة |
| `home.example.suffix` | compatible | توافق |
| `home.example.title` | S+1 meublé · Le Bardo | S+1 مفروش · باردو |
| `home.example.r1` | ✓ Budget respecté | ✓ ضمن الميزانية |
| `home.example.r2` | ✓ 1,8 km de votre lieu | ✓ على بعد 1.8 كم من مكانك |
| `home.example.r3` | ✓ Meublé, transport à proximité | ✓ مفروش، النقل قريب |
| `home.example.price` | Prix estimé 500 DT · cohérent avec le marché | السعر المقدَّر 500 د.ت · متوافق مع السوق |
| `home.problem.title` | Chercher un logement ne devrait pas être un casse-tête | البحث عن مسكن لا ينبغي أن يكون عناءً |
| `home.problem.text` | Plusieurs plateformes, des critères à comparer à la main, des prix difficiles à juger. SmartRent rassemble tout au même endroit. | منصات متعددة، ومعايير تُقارَن يدويًا، وأسعار يصعب الحكم عليها. يجمع SmartRent كل شيء في مكان واحد. |
| `home.cost.title` | Le moins cher n’est pas toujours le moins coûteux | الأرخص ليس دائمًا الأقل تكلفة |
| `home.cost.text` | Un loyer bas loin de votre université ou de votre travail fait grimper le transport et le temps perdu. SmartRent additionne tout pour vous. | إيجار منخفض بعيدًا عن جامعتك أو عملك ترفع تكلفة النقل والوقت الضائع. يجمع SmartRent كل ذلك من أجلك. |
| `home.cost.note` | Exemple illustratif, montants en DT par mois. | مثال توضيحي، المبالغ بالدينار التونسي شهريًا. |
| `home.how.title` | Comment ça marche | كيف يعمل |
| `home.cta.title` | Prêt à trouver votre prochain chez-vous ? | هل أنت مستعد للعثور على مسكنك القادم؟ |
| `home.cta.text` | Complétez votre profil en deux minutes. | أكمل ملفك الشخصي في دقيقتين. |
| `home.cta.button` | Compléter mon profil | إكمال ملفي الشخصي |

## Comparaison

| Clé | Français | العربية |
|---|---|---|
| `comparer.rows.compat` | Compatibilité | التوافق |
| `comparer.rows.rent` | Loyer | الإيجار |
| `comparer.rows.gap` | Écart avec l’estimation | الفارق عن التقدير |
| `comparer.rows.surface` | Superficie | المساحة |
| `comparer.rows.bedrooms` | Chambres | الغرف |
| `comparer.rows.floor` | Étage | الطابق |
| `comparer.rows.distance` | Distance de {{place}} | المسافة من {{place}} |
| `comparer.rows.yourPlace` | votre lieu | مكانك |
| `comparer.rows.furnished` | Ameublement | التأثيث |
| `comparer.rows.equipment` | Équipements | التجهيزات |
| `comparer.rows.transport` | Transport estimé | النقل التقديري |
| `comparer.rows.unknown` | Inconnu | غير معروف |
| `comparer.rows.charges` | Charges estimées | المصاريف التقديرية |
| `comparer.rows.total` | Coût mensuel global | التكلفة الشهرية الإجمالية |
| `comparer.rows.excludingTransport` | {{price}} hors transport | {{price}} دون النقل |
| `comparer.best` | Meilleur | الأفضل |
| `comparer.saved` | Comparaison enregistrée | تم حفظ المقارنة |
| `comparer.save` | Enregistrer cette comparaison | حفظ هذه المقارنة |
| `comparer.removeLabel` | Retirer {{title}} de la comparaison | إزالة {{title}} من المقارنة |
| `comparer.remove` | Retirer | إزالة |
| `comparer.reading` | Notre lecture | قراءتنا |
| `comparer.noStandout` | Aucun logement ne se détache nettement sur le coût, la compatibilité, la distance ou la surface. | لا يتميّز أي مسكن بوضوح من حيث التكلفة أو التوافق أو المسافة أو المساحة. |
| `comparer.aid` | Aide à la décision basée sur vos critères, les estimations restent indicatives. | أداة مساعدة على القرار مبنية على معاييرك، والتقديرات تبقى إرشادية. |
| `comparer.unavailable` | Un des logements choisis n’est plus disponible. Videz la sélection, puis choisissez-en d’autres. | أحد المساكن المختارة لم يعد متاحًا. أفرغ الاختيار ثم اختر مساكن أخرى. |
| `comparer.clear` | Vider la sélection | إفراغ الاختيار |
| `comparer.titleMany` | Comparer {{count}} logements | مقارنة {{count}} مساكن |
| `comparer.title` | Comparer des logements | مقارنة المساكن |
| `comparer.highlight` | Les meilleures valeurs de chaque ligne sont surlignées en vert. | القيم الأفضل في كل صف مظلَّلة بالأخضر. |
| `comparer.add` | + Ajouter un logement | + إضافة مسكن |
| `comparer.emptyOne` | Ajoutez un deuxième logement | أضف مسكنًا ثانيًا |
| `comparer.emptyNone` | Aucun logement à comparer | لا توجد مساكن للمقارنة |
| `comparer.emptyText` | Cochez « Comparer » sur {{min}} à {{max}} logements dans la recherche ou vos favoris. | حدّد «مقارنة» على {{min}} إلى {{max}} مساكن في البحث أو المفضلة. |
| `comparer.find` | Trouver des logements | البحث عن مساكن |
| `comparer.summary.lowest_total` | « {{name}} » a le coût mensuel global le plus bas ({{value}}). | «{{name}}» لديه أقل تكلفة شهرية إجمالية ({{value}}). |
| `comparer.summary.best_score` | « {{name}} » correspond le mieux à votre profil ({{value}}). | «{{name}}» هو الأنسب لملفك الشخصي ({{value}}). |
| `comparer.summary.nearest` | « {{name}} » est le plus proche de votre lieu ({{value}}). | «{{name}}» هو الأقرب إلى مكانك ({{value}}). |
| `comparer.summary.largest` | « {{name}} » offre la plus grande surface ({{value}}). | «{{name}}» يوفّر أكبر مساحة ({{value}}). |

## Connexion / inscription

| Clé | Français | العربية |
|---|---|---|
| `login.benefits.ranked` | Recommandations classées par compatibilité | توصيات مرتّبة حسب التوافق |
| `login.benefits.estimate` | Prix estimé comparé au prix de l’annonce | السعر المقدَّر مقارنةً بسعر الإعلان |
| `login.benefits.cost` | Coût mensuel global avec le transport | التكلفة الشهرية الإجمالية مع النقل |
| `login.benefits.compare` | Comparaison de plusieurs logements | مقارنة عدة مساكن |
| `login.nameRequired` | Indiquez votre nom complet. | أدخل اسمك الكامل. |
| `login.created` | Compte créé. Vérifiez votre boîte mail pour confirmer votre adresse, puis connectez-vous. | تم إنشاء الحساب. تحقق من بريدك الإلكتروني لتأكيد عنوانك ثم سجّل الدخول. |
| `login.resetSent` | Un e-mail de réinitialisation vous a été envoyé. | تم إرسال رسالة إعادة التعيين إلى بريدك. |
| `login.welcome` | Bienvenue sur SmartRent | مرحبًا بك في SmartRent |
| `login.intro` | Accédez à vos recommandations et à vos favoris. | اطّلع على توصياتك ومفضّلتك. |
| `login.tabLogin` | Connexion | تسجيل الدخول |
| `login.tabSignup` | Inscription | إنشاء حساب |
| `login.fullName` | Nom complet | الاسم الكامل |
| `login.iAm` | Je suis | أنا |
| `login.email` | Adresse e-mail | البريد الإلكتروني |
| `login.password` | Mot de passe | كلمة المرور |
| `login.minChars` | {{count}} caractères minimum. | {{count}} أحرف على الأقل. |
| `login.submitLogin` | Se connecter | تسجيل الدخول |
| `login.submitSignup` | Créer mon compte | إنشاء حسابي |
| `login.forgot` | Mot de passe oublié ? | هل نسيت كلمة المرور؟ |
| `login.reset` | Réinitialiser | إعادة التعيين |
| `login.next` | Étape suivante : définir votre profil de recherche. | الخطوة التالية: تحديد ملف البحث الخاص بك. |
| `login.asideTitle` | Une recherche plus rapide, plus claire, plus juste. | بحث أسرع وأوضح وأكثر إنصافًا. |

## Nouveau mot de passe

| Clé | Français | العربية |
|---|---|---|
| `newPassword.tooShort` | Le mot de passe doit contenir au moins {{count}} caractères. | يجب أن تحتوي كلمة المرور على {{count}} أحرف على الأقل. |
| `newPassword.mismatch` | Les deux mots de passe ne correspondent pas. | كلمتا المرور غير متطابقتين. |
| `newPassword.updated` | Votre mot de passe a été mis à jour. | تم تحديث كلمة المرور. |
| `newPassword.continue` | Continuer | متابعة |
| `newPassword.invalidLink` | Ce lien est invalide ou a expiré. | هذا الرابط غير صالح أو انتهت صلاحيته. |
| `newPassword.invalidHelp` | Sur la page de connexion, saisissez votre e-mail puis cliquez sur « Réinitialiser ». | في صفحة تسجيل الدخول، أدخل بريدك الإلكتروني ثم انقر على «إعادة التعيين». |
| `newPassword.backSearch` | Retour à la recherche | العودة إلى البحث |
| `newPassword.backLogin` | Retour à la connexion | العودة إلى تسجيل الدخول |
| `newPassword.label` | Nouveau mot de passe | كلمة المرور الجديدة |
| `newPassword.confirm` | Confirmer le mot de passe | تأكيد كلمة المرور |
| `newPassword.save` | Enregistrer le mot de passe | حفظ كلمة المرور |

## Page 404

| Clé | Français | العربية |
|---|---|---|
| `notFound.title` | Page introuvable | الصفحة غير موجودة |
| `notFound.text` | La page demandée n’existe pas ou a été déplacée. | الصفحة المطلوبة غير موجودة أو تم نقلها. |
| `notFound.back` | Retour à la recherche | العودة إلى البحث |

## Commun

| Clé | Français | العربية |
|---|---|---|
| `common.busy` | Patientez… | يرجى الانتظار… |

## Erreurs de l’API

| Clé | Français | العربية |
|---|---|---|
| `errors.network` | Impossible de joindre l’API SmartRent. Vérifiez que le backend est lancé. | تعذّر الاتصال بواجهة SmartRent. تحقق من تشغيل الخادم. |
| `errors.unauthorized` | Votre session a expiré. Reconnectez-vous. | انتهت جلستك. يرجى تسجيل الدخول مجددًا. |
| `errors.auth_unavailable` | Le service de connexion est momentanément indisponible. | خدمة تسجيل الدخول غير متاحة مؤقتًا. |
| `errors.database_error` | La base de données est momentanément indisponible. | قاعدة البيانات غير متاحة مؤقتًا. |
| `errors.not_found` | Adresse inconnue. | عنوان غير معروف. |
| `errors.invalid_json` | Le corps de la requête n’est pas un JSON valide. | محتوى الطلب ليس JSON صالحًا. |
| `errors.too_large` | La requête est trop volumineuse. | الطلب كبير جدًا. |
| `errors.server_error` | Une erreur est survenue. | حدث خطأ. |
| `errors.invalid_request` | Certaines valeurs sont invalides. | بعض القيم غير صالحة. |
| `errors.listing_not_found` | Annonce introuvable. | الإعلان غير موجود. |
| `errors.not_owner` | Cette annonce ne vous appartient pas. | هذا الإعلان ليس ملكًا لك. |
| `errors.simulated` | Erreur simulée (?etat=erreur) | خطأ محاكى (?etat=erreur) |
| `errors.saveFailed` | L’enregistrement a échoué. | فشل الحفظ. |
| `errors.session` | Impossible de vérifier votre session. Vérifiez votre connexion, puis reconnectez-vous. | تعذّر التحقق من جلستك. تحقق من اتصالك ثم سجّل الدخول مجددًا. |

## Tris

| Clé | Français | العربية |
|---|---|---|
| `sorts.score` | Compatibilité | التوافق |
| `sorts.price` | Prix | السعر |
| `sorts.distance` | Distance | المسافة |
| `sorts.total` | Coût global | التكلفة الإجمالية |

## Page profil

| Clé | Français | العربية |
|---|---|---|
| `profilePage.title` | Mon profil de recherche | ملف البحث الخاص بي |
| `profilePage.subtitle` | Plus il est précis, plus vos recommandations sont pertinentes. | كلما كان أدق، كانت توصياتك أكثر ملاءمة. |
| `profilePage.place` | Lieu d’étude ou de travail | مكان الدراسة أو العمل |
| `profilePage.noPlace` | Aucun lieu choisi | لم يُختر أي مكان |
| `profilePage.placeHelp` | Sert à calculer la distance et le coût du transport. | يُستخدم لحساب المسافة وتكلفة النقل. |
| `profilePage.personal` | Informations personnelles | المعلومات الشخصية |
| `profilePage.fullName` | Nom complet | الاسم الكامل |
| `profilePage.status` | Statut | الوضع |
| `profilePage.budgetLocation` | Budget et localisation | الميزانية والموقع |
| `profilePage.budget` | Budget mensuel maximum | أقصى ميزانية شهرية |
| `profilePage.region` | Région souhaitée | المنطقة المفضلة |
| `profilePage.distance` | Distance maximale acceptable | أقصى مسافة مقبولة |
| `profilePage.ideal` | Le logement idéal | المسكن المثالي |
| `profilePage.surface` | Superficie minimale (m²) | المساحة الدنيا (م²) |
| `profilePage.rooms` | Nombre de pièces | عدد الغرف |
| `profilePage.furnished` | Ameublement | التأثيث |
| `profilePage.equipment` | Équipements souhaités | التجهيزات المطلوبة |
| `profilePage.priorities` | Ce qui compte le plus pour vous | ما يهمّك أكثر |
| `profilePage.prioritiesHint` | Ces priorités ajustent le poids de chaque critère dans le score de compatibilité. | تضبط هذه الأولويات وزن كل معيار في درجة التوافق. |
| `profilePage.summary` | Résumé | الملخص |
| `profilePage.saved` | Profil enregistré. | تم حفظ الملف الشخصي. |
| `profilePage.saving` | Enregistrement… | جارٍ الحفظ… |
| `profilePage.saveAndSearch` | Enregistrer et voir mes logements | حفظ وعرض مساكني |
| `profilePage.save` | Enregistrer | حفظ |
| `profilePage.note` | Vous pourrez modifier ce profil à tout moment. | يمكنك تعديل هذا الملف في أي وقت. |
| `profilePage.outOf10` | {{value}} / 10 | {{value}} / 10 |
| `profilePage.summaryLine` | {{label}} :  | {{label}}:  |

## Page recherche

| Clé | Français | العربية |
|---|---|---|
| `search.title` | Logements recommandés pour vous | مساكن موصى بها لك |
| `search.around` | Autour de {{place}} | بالقرب من {{place}} |
| `search.budgetMax` | budget {{price}} max | الميزانية القصوى {{price}} |
| `search.ranked` | classés selon votre profil | مرتّبة حسب ملفك الشخصي |
| `search.loading` | Chargement… | جارٍ التحميل… |
| `search.more` | Voir plus de logements | عرض المزيد من المساكن |
| `search.filters` | Filtres | التصفية |
| `search.hideFilters` | Masquer les filtres | إخفاء التصفية |
| `search.count_zero` | {{count}} logements | {{count}} مسكن |
| `search.count_one` | {{count}} logement | مسكن واحد |
| `search.count_two` | {{count}} logements | مسكنان |
| `search.count_few` | {{count}} logements | {{count}} مساكن |
| `search.count_many` | {{count}} logements | {{count}} مسكنًا |
| `search.count_other` | {{count}} logements | {{count}} مسكن |
| `search.sortBy` | trier par | ترتيب حسب |
| `search.emptyTitle` | Aucun logement trouvé | لم يتم العثور على مساكن |
| `search.emptyFiltered` | Élargissez vos filtres pour voir davantage d’annonces. | وسّع نطاق التصفية لرؤية المزيد من الإعلانات. |
| `search.emptyPlain` | Aucune annonce dans la région de votre profil pour le moment. | لا توجد إعلانات في منطقة ملفك الشخصي حاليًا. |
| `search.resetFilters` | Réinitialiser les filtres | إعادة تعيين التصفية |
| `search.editProfile` | Modifier mon profil | تعديل ملفي الشخصي |
| `search.showMap` | Afficher la carte | عرض الخريطة |
| `search.hideMap` | Masquer la carte | إخفاء الخريطة |
| `search.map` | Carte | الخريطة |

## Fiche d’un logement

| Clé | Français | العربية |
|---|---|---|
| `detail.photoCredit` | Photos : Pixabay | الصور: Pixabay |
| `detail.approx` | position approximative (centre du quartier) | موقع تقريبي (وسط الحي) |
| `detail.description` | Description | الوصف |
| `detail.noDescription` | L’annonce ne contient pas de description. | لا يحتوي الإعلان على وصف. |
| `detail.location` | Localisation | الموقع |
| `detail.perMonth` | / mois | / شهر |
| `detail.removeFavorite` | Retirer des favoris | إزالة من المفضلة |
| `detail.addFavorite` | Ajouter aux favoris | إضافة إلى المفضلة |
| `detail.removeCompare` | Retirer de la comparaison | إزالة من المقارنة |
| `detail.addCompare` | Ajouter à la comparaison | إضافة إلى المقارنة |
| `detail.owner` | C’est votre annonce : gérer mes annonces | هذا إعلانك: إدارة إعلاناتي |
| `detail.backFavorites` | ← Retour à mes favoris | → العودة إلى مفضلتي |
| `detail.backResults` | ← Retour aux résultats | → العودة إلى النتائج |
| `detail.notFoundTitle` | Logement introuvable | المسكن غير موجود |
| `detail.notFoundText` | Cette annonce n’existe pas ou n’est plus disponible. | هذا الإعلان غير موجود أو لم يعد متاحًا. |
| `detail.seeHomes` | Voir les logements | عرض المساكن |

## Page favoris

| Clé | Français | العربية |
|---|---|---|
| `favorites.title` | Mes favoris | مفضلتي |
| `favorites.count_zero` | {{count}} logements sauvegardés | لا مساكن محفوظة |
| `favorites.count_one` | {{count}} logement sauvegardé | مسكن واحد محفوظ |
| `favorites.count_two` | {{count}} logements sauvegardés | مسكنان محفوظان |
| `favorites.count_few` | {{count}} logements sauvegardés | {{count}} مساكن محفوظة |
| `favorites.count_many` | {{count}} logements sauvegardés | {{count}} مسكنًا محفوظًا |
| `favorites.count_other` | {{count}} logements sauvegardés | {{count}} مسكن محفوظ |
| `favorites.emptyTitle` | Aucun favori pour le moment | لا توجد مفضلات حاليًا |
| `favorites.emptyText` | Ajoutez des logements à vos favoris pour les retrouver ici. | أضف مساكن إلى مفضلتك لتجدها هنا. |
| `favorites.find` | Trouver des logements | البحث عن مساكن |
| `favorites.findMore` | Trouver d’autres logements | البحث عن مساكن أخرى |

## Dashboard

| Clé | Français | العربية |
|---|---|---|
| `dashboard.views` | Annonces consultées | الإعلانات المطّلع عليها |
| `dashboard.favorites` | Logements favoris | المساكن المفضلة |
| `dashboard.comparisons` | Comparaisons enregistrées | المقارنات المحفوظة |
| `dashboard.recommendations` | Recommandations actives | التوصيات النشطة |
| `dashboard.budgetMax` | Budget maximum | الميزانية القصوى |
| `dashboard.myBudget` | Mon budget | ميزانيتي |
| `dashboard.noFavorites` | Ajoutez des logements à vos favoris pour comparer leur coût à votre budget. | أضف مساكن إلى مفضلتك لمقارنة تكلفتها بميزانيتك. |
| `dashboard.avgRent` | Loyer moyen de mes favoris | متوسط إيجار مفضلتي |
| `dashboard.avgTotal` | Coût global moyen | متوسط التكلفة الإجمالية |
| `dashboard.margin` | Marge sur votre budget | الهامش على ميزانيتك |
| `dashboard.budgetScale` | Budget {{price}} | الميزانية {{price}} |
| `dashboard.chartTitle` | Loyers moyens par quartier | متوسط الإيجارات حسب الحي |
| `dashboard.chartHint` | Annonces en ligne ({{region}}), comparées à votre budget de {{budget}}. | الإعلانات المنشورة ({{region}})، مقارنةً بميزانيتك البالغة {{budget}}. |
| `dashboard.noDistricts` | Aucune annonce avec un quartier dans cette région pour le moment. | لا يوجد إعلان بحي محدد في هذه المنطقة حاليًا. |
| `dashboard.recommended` | Recommandations | التوصيات |
| `dashboard.noRecommended` | Aucune annonce ne correspond encore fortement à votre profil. | لا يوجد إعلان يطابق ملفك الشخصي بقوة حتى الآن. |
| `dashboard.seeAll` | Voir tous les logements | عرض جميع المساكن |
| `dashboard.activity` | Activité récente | النشاط الأخير |
| `dashboard.noActivity` | Vos consultations, favoris et comparaisons apparaîtront ici. | ستظهر هنا اطلاعاتك ومفضلتك ومقارناتك. |
| `dashboard.hello` | Bonjour {{name}} | مرحبًا {{name}} |
| `dashboard.subtitle` | Voici où en est votre recherche. | هذا هو وضع بحثك حتى الآن. |
| `dashboard.act.favorite` | Vous avez ajouté « {{name}} » aux favoris | أضفت «{{name}}» إلى المفضلة |
| `dashboard.act.view` | Vous avez consulté « {{name}} » | اطّلعت على «{{name}}» |
| `dashboard.act.viewMany` | Vous avez consulté « {{name}} » ({{count}} fois) | اطّلعت على «{{name}}» ({{count}} مرات) |
| `dashboard.act.comparison` | Comparaison de {{size}} logements enregistrée | تم حفظ مقارنة {{size}} مساكن |
| `dashboard.act.profile` | Profil de recherche mis à jour | تم تحديث ملف البحث |

## Mes annonces (page)

| Clé | Français | العربية |
|---|---|---|
| `mine.saved.active` | Annonce enregistrée : elle est en ligne. | تم حفظ الإعلان: هو منشور الآن. |
| `mine.saved.draft` | Annonce enregistrée en brouillon. | تم حفظ الإعلان كمسودة. |
| `mine.saved.archived` | Annonce retirée de la recherche. | تم سحب الإعلان من البحث. |
| `mine.noChange` | Aucune modification à enregistrer. | لا توجد تعديلات للحفظ. |
| `mine.deleted` | Annonce supprimée. | تم حذف الإعلان. |
| `mine.listTitle` | Mes annonces ({{count}}) | إعلاناتي ({{count}}) |
| `mine.emptyTitle` | Aucune annonce | لا توجد إعلانات |
| `mine.emptyText` | Ajoutez votre première annonce avec le formulaire. | أضف إعلانك الأول عبر النموذج. |
| `mine.edit` | Modifier l’annonce | تعديل الإعلان |
| `mine.add` | Ajouter une annonce | إضافة إعلان |
| `mine.title` | Mes annonces | إعلاناتي |
| `mine.subtitle` | Publiez, modifiez ou retirez vos annonces. | انشر إعلاناتك أو عدّلها أو اسحبها. |

## profileForm

| Clé | Français | العربية |
|---|---|---|
| `profileForm.errors.surface` | La superficie minimale doit être un nombre entier de m². | يجب أن تكون المساحة الدنيا عددًا صحيحًا من الأمتار المربعة. |

## compareSelection

| Clé | Français | العربية |
|---|---|---|
| `compareSelection.full` | La comparaison est limitée à {{count}} logements. Retirez-en un d’abord. | المقارنة محدودة بـ {{count}} مساكن. أزل واحدًا أولًا. |


## Ajouts et changements de la refonte « design v2 »

Textes nouveaux ou modifiés depuis `main` (ton plus direct, nouveaux écrans). À relire en priorité.

| Clé | Français | العربية |
|---|---|---|
| `comparer.reading` | Notre avis | رأينا |
| `comparer.rows.compat` | Te correspond à | درجة توافقه معك |
| `comparer.rows.flag` | Le prix est… | تقييم السعر |
| `comparer.rows.total` | Coût réel par mois | التكلفة الفعلية شهريًا |
| `cost.title` | Ce que tu paieras vraiment | ما ستدفعه فعلًا |
| `listingForm.back` | Retour | رجوع |
| `listingForm.chargesHint` | Eau, électricité, syndic… Si tu laisses vide, on estime 40 DT. | الماء والكهرباء ورسوم العمارة… إن تركته فارغًا نقدّر 40 د.ت. |
| `listingForm.estimateAfter` | Ton loyer sera comparé à l’estimation de notre IA dès l’enregistrement. | ستتم مقارنة إيجارك بتقدير ذكائنا الاصطناعي بمجرد الحفظ. |
| `listingForm.next` | Continuer | متابعة |
| `listingForm.pageTitle` | Publier une annonce | نشر إعلان |
| `listingForm.recap` | Récapitulatif | ملخص |
| `listingForm.stepOf` | {{step}} sur {{total}} | {{step}} من {{total}} |
| `listingForm.steps.home.text` | Ces infos servent à estimer le bon prix. | تُستعمل هذه المعلومات لتقدير السعر المناسب. |
| `listingForm.steps.home.title` | Le logement | المسكن |
| `listingForm.steps.photos.text` | La première photo sert de couverture. | الصورة الأولى هي الغلاف. |
| `listingForm.steps.photos.title` | Les photos | الصور |
| `listingForm.steps.price.text` | Indique le loyer demandé par mois. | أدخل الإيجار الشهري المطلوب. |
| `listingForm.steps.price.title` | Le loyer | الإيجار |
| `listingForm.steps.where.text` | Choisis le quartier dans la liste : l’estimation du prix sera plus juste. | اختر الحي من القائمة: سيكون تقدير السعر أدق. |
| `listingForm.steps.where.title` | Où se trouve le logement ? | أين يقع المسكن؟ |
| `login.badge` | Location en Tunisie, aidée par l’IA | الإيجار في تونس بمساعدة الذكاء الاصطناعي |
| `login.google` | Continuer avec Google | المتابعة باستخدام Google |
| `login.headline` | Le bon logement, au juste prix. | المسكن المناسب بالسعر العادل. |
| `login.headlineText` | Chaque annonce est comparée au marché. Tu vois tout de suite si le prix est juste et si le logement colle à ton quotidien. | تتم مقارنة كل إعلان بالسوق. ترى فورًا إن كان السعر عادلًا وإن كان المسكن يناسب يومك. |
| `login.hidePassword` | Masquer le mot de passe | إخفاء كلمة المرور |
| `login.intro` | Connecte-toi pour retrouver tes logements. | سجّل الدخول لتجد مساكنك من جديد. |
| `login.introSignup` | Quelques secondes pour des recommandations faites pour toi. | ثوانٍ قليلة لتوصيات مصمّمة لك. |
| `login.or` | ou avec ton e-mail | أو بواسطة بريدك الإلكتروني |
| `login.remember` | Tu t’en souviens ? | تذكّرتها؟ |
| `login.resetIntro` | Pas de souci. Entre ton adresse e-mail et on t’envoie un lien pour en choisir un nouveau. | لا مشكلة. أدخل بريدك الإلكتروني وسنرسل لك رابطًا لاختيار كلمة مرور جديدة. |
| `login.resetSent` | E-mail envoyé. Regarde ta boîte de réception, et aussi les spams. | تم إرسال البريد. تحقق من صندوق الوارد ومن البريد المزعج أيضًا. |
| `login.resetTitle` | Mot de passe oublié ? | هل نسيت كلمة المرور؟ |
| `login.secure` | Connexion sécurisée. Tes données restent privées. | تسجيل دخول آمن. تبقى بياناتك خاصة. |
| `login.sendLink` | Envoyer le lien | إرسال الرابط |
| `login.showPassword` | Afficher le mot de passe | إظهار كلمة المرور |
| `login.welcome` | Bon retour ! | أهلًا بعودتك! |
| `login.welcomeSignup` | Crée ton compte | أنشئ حسابك |
| `match.high` | Très adapté | مناسب جدًا |
| `match.low` | Peu adapté | مناسب قليلًا |
| `match.mid` | Adapté | مناسب |
| `mine.new` | Nouvelle annonce | إعلان جديد |
| `mine.subtitle` | Les logements que tu proposes à la location. | المساكن التي تعرضها للإيجار. |
| `mine.tabs.active` | En ligne ({{count}}) | منشورة ({{count}}) |
| `mine.tabs.all` | Toutes ({{count}}) | الكل ({{count}}) |
| `mine.tabs.archived` | Retirées ({{count}}) | مسحوبة ({{count}}) |
| `mine.tabs.draft` | Brouillons ({{count}}) | مسودات ({{count}}) |
| `myListing.complete` | Compléter et publier | أكمل وانشر |
| `myListing.estimated` | {{label}} · estimé ≈ {{price}} | {{label}} · التقدير ≈ {{price}} |
| `nav.descDash` | Ta recherche en un coup d’œil | بحثك في لمحة |
| `nav.descFav` | Tes logements gardés de côté | المساكن التي حفظتها |
| `nav.descMine` | Les logements que tu proposes | المساكن التي تعرضها |
| `nav.descSearch` | Les logements qui te correspondent | المساكن التي تناسبك |
| `nav.favoritesCount_one` | {{count}} favori | مفضلة واحدة |
| `nav.favoritesCount_other` | {{count}} favoris | {{count}} مفضلة |
| `nav.map` | Carte | الخريطة |
| `nav.menuTitle` | Menu | القائمة |
| `nav.publishShort` | + Publier | + نشر |
| `nav.tabProfile` | Profil | حسابي |
| `nav.tabs` | Navigation | التنقل |
| `options.flag.high` | Cher | مرتفع |
| `options.flag.ok` | Prix normal | سعر عادي |
| `options.flag.slight` | Un peu cher | مرتفع قليلًا |
| `priceAnalysis.headline.good` | Ce loyer est plus bas que la normale | هذا الإيجار أقل من المعتاد |
| `priceAnalysis.headline.high` | Ce loyer est plus cher que la normale | هذا الإيجار أعلى من المعتاد |
| `priceAnalysis.headline.low` | Ce loyer est très bas, à vérifier | هذا الإيجار منخفض جدًا ويستحق التحقق |
| `priceAnalysis.headline.ok` | Ce loyer est dans la normale | هذا الإيجار في المعدل العادي |
| `priceAnalysis.title` | Le prix, en clair | السعر بوضوح |
| `profilePage.account` | Mon compte | حسابي |
| `profilePage.email` | Adresse e-mail | البريد الإلكتروني |
| `score.title` | Pourquoi il te correspond | لماذا يناسبك |
| `search.budgetMax` | Budget maximum | الميزانية القصوى |
| `search.chipFurnished` | Meublé | مفروش |
| `search.countFor_one` | {{count}} logement pour toi | مسكن واحد لك |
| `search.countFor_other` | {{count}} logements pour toi | {{count}} مسكن لك |
| `search.fewerFilters` | Moins de filtres | مرشحات أقل |
| `search.hello` | Bonjour {{name}} | مرحبًا {{name}} |
| `search.heroTitle` | Trouve un logement qui te correspond, au juste prix. | ابحث عن مسكن يناسبك بالسعر العادل. |
| `search.hiddenOverBudget_one` | {{count}} logement au-dessus de ton budget ({{price}}) est caché. | مسكن واحد أعلى من ميزانيتك ({{price}}) مخفي. |
| `search.hiddenOverBudget_other` | {{count}} logements au-dessus de ton budget ({{price}}) sont cachés. | {{count}} مسكن أعلى من ميزانيتك ({{price}}) مخفية. |
| `search.moreFilters` | Plus de filtres | المزيد من المرشحات |
| `search.rooms` | Chambres | الغرف |
| `search.showHidden` | Les afficher | إظهارها |
| `search.sortLabel` | Trier les résultats | ترتيب النتائج |
| `search.sortOption` | Trier : {{label}} | الترتيب: {{label}} |
| `search.submit` | Rechercher | بحث |
| `search.viewList` | Liste | قائمة |
| `search.viewMap` | Carte | خريطة |
| `search.where` | Où ? | أين؟ |
