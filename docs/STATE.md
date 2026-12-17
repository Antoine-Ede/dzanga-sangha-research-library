# État vérifié — 17 décembre 2026

## Lot 3 — analyse interactive, branche codex/analyse-bibliographique

Base locale 76772ff qui inclut les lots 1 et 2. Voir [fiche 025](tasks/025-analyse.md).
Contrôle du 17 décembre dans l’aperçu local avec Zotero public en lecture seule.
551 notices, 152 articles ouverts sur 232 selon les tags, 74 restreints et
6 sans statut. Bai-Hokou sur 2010–2019 ouvre 22 notices distinctes. Depuis
2024, la sélection donne 57 références et 5 notices Gorilla à Bai-Hokou.
Ces comptages dépendent des métadonnées, sans vérification de gratuité.
Une cellule décrit une cooccurrence sur une notice et ne localise pas une observation.

Tests synthétiques de période, clavier, mobile, export et dédoublonnage.
Auto-revue technique. Revue utilisateur des trois lots avant publication.
Retour arrière local via la branche codex/guide-filtres-apds ou annulation
du commit du lot 3. Aucun changement Zotero ou SharePoint.

## Guide et filtres — branche locale codex/guide-filtres-apds

[Fiche 024](tasks/024-guide-filtres.md). Base publique fbfecf1, lot 1 en
4b58204. Aucun changement à Zotero ou SharePoint. Prévisualisation locale
avec Zotero public le 17 décembre : 551 notices, dont 119 scans. Filtre
SharePoint sur les rapports conservé après retour depuis les publications
(86 sur 131). Qualité des rapports : 87 sur 131. Accès déclaré du catalogue :
312 ouverts, 145 restreints, 94 sans statut principal, 26 originaux encadrés
comptés séparément. Les chiffres évoluent avec Zotero.

Les recherches par rubrique durent pendant la navigation dans la page.
Les projets dépendent des tags PROJECT: et restent masqués en leur absence.
Les langues et organismes reprennent les valeurs Zotero, sans rapprochement.
Contrôles synthétiques dans tests et preuve locale .local/verification.json.
Auto-revue technique, revue utilisateur attendue avant publication, puis lot 3.
Pour annuler, revenir sur la branche de départ codex/apds-direct-links
ou annuler les deux commits en ordre inverse. Historique ci-dessous.

## Accès direct aux scans — 16 décembre 2026

Le responsable accepte la visibilité des 119 chemins de fichiers et gère les
invitations dans SharePoint. Ce choix remplace le chargement manuel et le
coffre local décrits dans les sections historiques suivantes. Aucun PDF ni
jeton de partage dans les nouveaux liens. Les chemins publiés resteront dans
l’historique Git. Une ancienne copie chiffrée éventuelle reste dans les données
locales du navigateur, sans utilisation par le site.

Les 119 couples clé Zotero et cote APDS ont été rapprochés du catalogue
public. Ouverture authentifiée testée sur APDS-041, APDS-042 et APDS-131.
Une cote différente masque le bouton. Après déplacement ou renommage,
mettre à jour le chemin relatif dans reserved-archives.js. Tester ensuite
avec un lecteur invité puis révoqué. Pour rétablir l’interface précédente,
annuler le commit des liens directs. Gérer les droits dans SharePoint.

## Index chiffré facultatif — 14 décembre 2026

Sur codex/apds-existing-links, le Guide propose la mémorisation chiffrée
sur appareil personnel. Le déverrouillage reste volontaire à chaque visite.
La bibliothèque dispose désormais de droits propres. Le contrôle nominatif
SharePoint confirme le contrôle total du responsable et la lecture seule
des deux autres membres. La lecture permet le téléchargement. Vérifier
la composition des groupes lors de futures invitations. Les accès
particuliers aux fichiers et la révocation restent à vérifier. Tests sur
données fictives et retour arrière dans la [fiche 023](tasks/023-sharepoint-archives.md).

## Liens vers le fonds existant — 14 décembre 2026

Le pilote a été publié sur main (6a1c4d2). Sur codex/apds-existing-links,
le bouton général vise la bibliothèque existante. Les chemins des 170 PDF
correspondent à l’inventaire local par empreinte de la liste des chemins,
sans comparaison des octets. 118 identifiants de notice uniques correspondent
à des originaux canoniques. Un PDF a été prévisualisé avec la session WWF.
L’index reste privé, hors dépôt. Tester la
révocation avec un deuxième compte avant toute extension des accès.
Pour revenir au pilote, rétablir les fichiers de la version 6a1c4d2.
Voir [la fiche 023](tasks/023-sharepoint-archives.md).

## Pilote SharePoint pour les archives APDS — 11 décembre 2026

Sur la branche de test, « Archives réservées » ouvre « APDS Archives Pilote ».
Lors du contrôle manuel du 11 décembre, le clic depuis le catalogue servi en
local a ouvert la bibliothèque dans un nouvel onglet de la session WWF. La
visionneuse SharePoint a affiché le PDF fictif et son repère « ACACIA 27 ».
Le fichier témoin se trouve uniquement dans le pilote. Aucune notice Zotero
ne lui est associée. Le contrôle automatisé distinct emploie des fixtures.

Le pilote dispose d'autorisations uniques. Le contrôle nominatif a confirmé
le contrôle total de l'administrateur via le groupe des propriétaires. Une
requête anonyme sur le PDF a reçu HTTP 401. La bibliothèque contenant la
copie du fonds est distincte du pilote.

Le responsable confirme utiliser SharePoint sans paiement supplémentaire.
Le test de lecture puis de révocation d'un lecteur attend un deuxième compte.
La capacité disponible pour les scans réels reste à vérifier avant leur ajout.
Pour masquer le bouton, vider `library` dans `reserved-archives.js`.
[Procédure du pilote](tasks/023-sharepoint-archives.md).

## Rapprochement des prépublications sur les gorilles — 18 novembre 2026

La [comparaison](../reviews/2026-11-18-gorilla-preprint-versions.md) documente
une filiation probable entre les dépôts Research Square 2022 et bioRxiv 2026,
sur la base d’une lecture déléguée avec preuves distinctes par version.
Proposition de conserver une seule notice et de signaler le second DOI
dans une note de version. Aucune écriture Zotero effectuée.

## Tri ciblé des conférences et prépublications — 18 novembre 2026

Le [registre de suivi](../reviews/2026-11-18-scientific-corpus-followup.md)
consigne le tri de métadonnées de 276 notices scientifiques hors livres et
chapitres et la revue de 12 signaux. Perplexity standard a vérifié sept cas,
dont deux compléments sur les ouvrages. Les décisions du hub sont conservées.
Une prépublication bioRxiv apparentée est absente du relevé public. Le
rapprochement des versions et la portée de deux notices restent à préciser.
Aucune écriture Zotero ni publication. Retour arrière : retirer ce lot documentaire.

## Clôture du classement des livres et chapitres — 18 novembre 2026

Les neuf dernières décisions de corpus sont documentées dans la
[revue des 26 notices](../reviews/2026-11-18-books-and-chapters.md).
Le hub local comporte neuf reclassements au total et 17 maintiens. Les
versions française et anglaise de Blom sont conservées. La date du chapitre
de Crayne et Haenlein et le lien externe du manuel Caughley restent à préciser.
Contrôle de quatre cas via Perplexity standard et cinq sur preuves archivées.
Retour arrière par annulation du correctif local. Aucun changement Zotero.

## Revue des livres et chapitres — 18 novembre 2026

Les 26 notices du relevé public figurent dans la [revue](../reviews/2026-11-18-books-and-chapters.md).
Sept décisions sont appliquées au classement local du hub, dix maintiens
sont proposés et neuf identités ou types demandent un contrôle de source.
Les décisions partagent la règle du catalogue et des analyses. Aperçu local.
Retour arrière : annuler ce lot du hub. Aucun changement dans Zotero.

## Périmètre de l’onglet scientifique — 18 novembre 2026

La remise à zéro laissait l’onglet scientifique actif tout en réaffichant le
catalogue entier. Le corpus est désormais imposé dans la recherche, les
facettes, le compteur et l’export de cet onglet. Les jeux de données et les
années tous corpus ouvrent la vue Explorer le catalogue. Correctif local.
Lecture publique : 302 notices classées scientifiques par la règle existante,
dont 9 livres et 17 chapitres. Leur nature documentaire reste à contrôler.
Aucune reclassification Zotero. Retour arrière : annuler le diff de ce lot.

## Simplification des analyses Communication — 18 novembre 2026

La carte des pays des éditeurs et le message d'indisponibilité sont retirés
de l'aperçu local. Les analyses conservent les 15 sources les plus représentées,
avec le nombre de contenus dont la source est renseignée, ainsi que les trois
classes du graphique annuel et les sites documentés. Revue de l'aperçu avant
publication. Retour arrière possible en annulant ce seul correctif d'interface.

## Accord de publication du lot 022 — 12 novembre 2026

Le responsable demande la fusion après les corrections des trois classes et de
la carte vide. Les commits f28702b et 9ba2fe9 sont sur main local, deux commits
devant origin/main sans divergence au contrôle. Publication autorisée ; le pays
des médias reste un enrichissement ouvert et la carte ne doit pas être annoncée
comme opérationnelle. Pas d'écriture Zotero ni de reprise de la veille mensuelle.

## Correction graphique et diagnostic carte — 12 novembre 2026

Retour utilisateur : remplacer les types Zotero par trois classes dans
l'histogramme. Corrigé avec couleurs fixes et total des trois classes ; autres
catégories exclues explicitement. Lecture publique : 28 médias reconnus, aucun
pays d'éditeur explicite. Le fond de carte vide est retiré lorsque les pays
manquent ; l'enrichissement reste nécessaire avant carte exploitable. Tests
synthétiques et navigateur passent. Modification locale seulement.

## Finalisation locale du lot 022 — 12 novembre 2026

Navigation rapports persistante, transitions données/rapports corrigées et
analyses en page unique validées sur fixtures desktop/mobile. Pagination publique
limitée à trois requêtes simultanées, contrôle de version et de complétude.
Benchmark 501 éléments top-level : 16 302 ms séquentiel contre 10 405 ms en lots,
une comparaison avec mêmes identités ; variabilité réseau/cache non isolée.
Fiche 022 et roadmap actualisées. Pas de push ni déploiement ni écriture Zotero.
Suite : revue de l'aperçu, puis accord de publication ; pays des médias à enrichir
sur preuves via Perplexity. Retour arrière : revert du commit local du lot.

## Révision locale des analyses — 11 novembre 2026

À la demande du responsable, le lot 022 remplace les sous-vues analytiques par
une page à sections visibles. Histogramme annuel empilé par type Zotero et
tableau avec total ; Communication incluse. Classement des sources médiatiques,
carte schématique alimentée uniquement par pays d'éditeur explicites et décompte
des inconnus. Qualité reste visible au bas des analyses. Tests synthétiques et
navigateur passés ; enrichissement documentaire des pays non réalisé.
Modifications locales, aucune publication ni écriture Zotero. Retour arrière :
retirer le diff du lot 022 après sauvegarde, sans toucher aux registres.

## Correctif de prélecture Zotero Communication — 4 novembre

La prélecture de `import_verified_communication.ps1` a refusé une clé chargée localement avant tout appel d’écriture, car elle ne reconnaissait que l’ancienne forme `access.group`. Le script accepte maintenant le schéma courant `access.groups`, en privilégiant la règle spécifique au groupe `6701789`, puis `all`, tout en conservant une compatibilité avec l’ancienne forme. Un test de non-régression et l’analyse syntaxique PowerShell couvrent ce chemin. Aucune clé, réponse d’API ou donnée Zotero n’est enregistrée par cette correction ; l’import reste en attente d’une nouvelle prélecture réussie dans le shell authentifié de l’utilisateur.

Une première tentative `-Apply` a ensuite obtenu une prélecture valide, puis un HTTP 404. Le script interprétait potentiellement l’objet de succès Zotero v3 comme une clé textuelle pendant la vérification immédiate, ce qui pouvait viser une URL d’item invalide après une création réussie. Le correctif lit désormais explicitement `successful[index].key`, conserve la compatibilité avec une réponse historique sous forme de chaîne et rend seulement la méthode, le statut HTTP et le chemin public en cas d’échec. La prochaine prélecture déterminera le nombre de créations déjà reconnues sans dédoublon dangereux ; aucun nouvel appel n’est lancé par Codex.

Après ce correctif, la relance a reconnu 28 notices existantes sur 33, créé SUP-59, puis arrêté la vérification de SUP-60. La vérification compare maintenant titre et URL après normalisation Unicode FormKC, espaces, ponctuation et casse ; si une différence subsiste, elle indique seulement quel champ ne concorde pas, sans exposer de réponse API. La prélecture suivante reste l’autorité de dédoublonnage avant toute création supplémentaire.

La prélecture finale exécutée dans le shell authentifié du responsable reconnaît 33 candidats sur 33 et annonce `planned creations: 0`. Les trois notices déjà présentes et les trente créations prévues sont donc toutes dédoublonnées dans Zotero. Aucun second `-Apply` n’est nécessaire ; le contrôle immédiat interrompu pour SUP-60 ne justifie ni suppression ni recréation puisque la prélecture suivante retrouve l’ensemble des identités par URL ou titre normalisé. Cette constatation provient de la sortie utilisateur : Codex n’a effectué aucun appel Zotero.

## Livraison Perplexity des 64 entrées SUP — 4 novembre

Deux fichiers transmis par le responsable sont préservés et [intégrés comme preuve déléguée](../reviews/communication-supplement-2026-10-25/perplexity-final-2026-11-03/INTEGRATION.md), sans écraser `reported-sources.tsv`. Le contrôle fail-closed valide 64/64 identifiants attendus, les six exclusions, le schéma à 12 colonnes et les statuts rapportés : 35 `verified_delegated`, 25 `partial`, 4 `blocked`. Codex n'a relu aucune URL : ces statuts ne sont pas une vérification primaire indépendante, ni une autorisation d'import, de fusion, de droits ou de classement scientifique. Les quatre blocages et la décision de pertinence de SUP-47 restent ouverts. Aucun import Zotero, push, fusion ou déploiement. Retour arrière : retirer seulement ce paquet reçu et son manifeste ; les registres sources et le catalogue restent inchangés.

## Décision SUP-47 et import Communication préparé — 4 novembre

Le responsable exclut SUP-47 du périmètre Communication Dzanga-Sangha : son contenu identifié concerne le Gabon et ne démontre pas de pertinence APDS. La [décision humaine](../reviews/communication-supplement-2026-10-25/human-dispositions.tsv) ne modifie pas la livraison Perplexity brute. Un manifeste de 33 notices `webpage` et un script PowerShell idempotent sont prêts ; trois pages non individuelles et tous les statuts partiels/bloqués restent hors import. La clé Zotero n'est pas chargée dans cette session Codex : aucun appel ou import n'est réalisé ici. L’exécution exige le shell authentifié de l’utilisateur et le flag explicite `-Apply`; les tags et `extra` conservent la provenance déléguée. Retour arrière : aucun élément n’étant encore créé, retirer seulement le manifeste/script et la décision locale.

## Publication de la revue Communication — 4 novembre

La PR [#16](https://github.com/Antoine-Ede/dzanga-sangha-research-library/pull/16) a été fusionnée à `main` (commit de fusion `64dc100`) après contrôles locaux. GitHub Pages, publié depuis `main` à la racine, a terminé sa construction et le hub répond en HTTPS avec HTTP 200. Cette publication livre la documentation et le script d’import, pas une écriture Zotero : la clé n’étant pas dans l’environnement Codex, les 33 candidats n’ont pas été créés. Le prochain acte authentifié est une prélecture locale puis un `-Apply` depuis le shell utilisateur ; aucun retour arrière de catalogue n’est nécessaire avant cette étape.

## Mesure du recours à Perplexity — 29 octobre

Le suivi local mesure six missions navigateur, 54 identifiants distincts demandés et six réponses conservées (56 640 octets, 54 952 caractères, 6 710 mots par séparation d'espaces). Une seule durée explicitement affichée est exploitable : 72 secondes ; les autres ne sont pas inférées. Les jetons et coûts du fournisseur, ainsi qu'une baseline de recherche directe comparable, ne sont pas disponibles : **aucune économie de jetons n'est mesurée ni revendiquée**. [Méthode et limites](PERPLEXITY_MEASUREMENT.md). Le script reproductible lit seulement les preuves privées locales ; aucun service, secret, import Zotero, push, fusion ou déploiement n'est sollicité. Retour arrière : retirer ce seul ajout documentaire et l'outil ; les preuves et registres restent inchangés.

## Paquet portable pour la revue SUP — 2 novembre

Perplexity ne dispose pas du registre local SUP ni des rapprochements hors ligne. Un [paquet autonome de 64 blocs](../reviews/communication-supplement-2026-10-25/PERPLEXITY-VERIFICATION-PACKET-64.md) a donc été généré : 64 entrées exactes, les six déjà traitées exclues, 19 rapprochements uniquement candidats et contrat TSV explicite. Le paquet n'affirme aucune métadonnée ni identité comme vérifiée et n'expose ni accès Zotero, ni accès Git, ni secret. Il est prêt à être transmis manuellement ; aucun envoi externe n'a été fait. Retour arrière : retirer le paquet et son générateur, sans effet sur les registres source, Zotero ou Pages.

## Reprise du 29 octobre — preuves Perplexity consolidées

[Six vérifications prioritaires](../reviews/communication-supplement-2026-10-25/PRIORITY-REVIEW.md), consultations déléguées du 25 octobre : une confirmation, quatre partiels, un blocage  ; 64 autres entrées SUP non examinées dans ces deux missions. Réponse02 récupérée le 29 dans le DOM visible (presse-papiers vide), pas nouvelle consultation de source. SUP-51, LA Times 1994, documenté ; CARPO fin d'entretien et original Chadwick restent incomplets ; dates El País/WWF/Carroll non corrigées. Registres originaux intacts,preuves privées et SHA archivés. Aucun import Zotero, push, fusion, déploiement ou accès à la session externe. Auto-revue hors ligne, pas de confirmation scientifique globale. Suite : autres entrées SUP et preuves nouvelles pour les blocages ; ne pas répéter les mêmes échecs sans nouvel élément. Contrôle commun et preuve fraîche sur commit final requis. Retour arrière : retirer seulement ce lot documentaire en conservant toutes les preuves.

## Supplément rapproché — 25 octobre 2026

[Lot 020](tasks/020-communication-supplement.md), [bilan](../reviews/communication-supplement-2026-10-25/RECONCILIATION.md). Premier commit de conservation 6c581e7,70 blocs et101 liens préservés. Rapprochement hors ligne terminé : sept entrées SUP avec URL correspondante dans l'instantané Zotero complet du 24 octobre (458 références),63 sans correspondance exacte par cette méthode ;12 candidats locaux et5 enrichissements DSC déclarés. Pas de nombre d'œuvres nouvelles déduit, aucune décision automatique de doublon. Sept alertes conservées, notamment dates El País/WWF et identité des versions. Zéro source nouvellement vérifiée ; les valeurs du supplément restent conversation_reported. Source privée avec SHA, réception COMM-EXTERNAL consignée ; session externe non consultée.

Base DSC/HIS intacte, autres worktrees préservés. Aucun accès web nouveau, import Zotero, push, fusion ou déploiement. Prochaine étape : preuves ciblées via Perplexity pour SUP-65, CARPO/entretien, SUP-64, National Geographic, SUP-51, presse de 1994, puis dates/versions. Auto-revue hors ligne ; contrôle commun et preuve fraîche sur commit final requis. Retour arrière : retirer seulement le rapprochement en conservant la première sauvegarde et les sources privées. Les sections suivantes conservent les étapes antérieures.

## Supplément reçu — 25 octobre 2026

Le responsable transmet le Markdown de la session parallèle. [Lot 020](tasks/020-communication-supplement.md), [supplément](../reviews/communication-supplement-2026-10-25/README.md) : 70 identifiants SUP préservés avec blocs exacts et liens multiples, tous conversation_reported. Original intégral privé et empreinte vérifiée ; aucun lien consulté dans cette conservation. Les propositions du document ne remplacent pas les autorisations utilisateur. Le premier registre DSC/HIS reste intact. Suite : rapprochements hors ligne, sans déduire 70 œuvres nouvelles. Aucun import Zotero, push, fusion ou déploiement ; pas d'intervention dans la session externe. Les sections suivantes décrivent les étapes précédentes.

## Dernière reprise — première passe du registre terminée, 25 octobre

[Revue déléguée](../reviews/communication-discovery-2026-10-24/DELEGATED-REVIEW.md), [état des 60 identifiants](../reviews/communication-discovery-2026-10-24/register-status-2026-10-25.tsv). Les lots Perplexity 02–04 ont terminé : original AMNH toujours inaccessible, quatre pages WWF/Smithsonian documentées puis 39 pistes contrôlées en première passe. Bilan calculé : 60/60 avec revue initiale, dont 15 métadonnées confirmées directement, 25 selon consultation déléguée et 20 dossiers partiels. Aucun de ces statuts n'est une acceptation/import automatique. Toutes les recherches web supplémentaires ont été confiées à Perplexity Recherche standard ; Computer reste décoché.

Réponses complètes et TSV copiés, empreintes contrôlées, provenance privée `.local/perplexity-handoffs/jobs.json`. Les artefacts annoncés par Perplexity ne sont pas présentés comme téléchargés ; le dernier lot n'annonce aucun fichier créé. Codex a contrôlé les identifiants, la couverture, les champs, les statuts et les limites hors ligne, sans relecture indépendante des pages. Les 60 blocs initiaux et les 22 lignes de métadonnées directes sont inchangés. La session Communication externe attend toujours le Markdown utilisateur, aucune intervention dans cette session.

Branche documentaire existante ; contrôle commun et preuve fraîche sur le nouveau commit local requis. Aucun import/écriture Zotero, push, fusion ni déploiement. Prochain pas : compléter de manière ciblée les 20 cas, les originaux historiques et leurs preuves locales, puis rapprocher le Markdown Communication quand reçu. Retour arrière : retirer le commit de revue uniquement en conservant les exports privés et le registre initial ; pas de restauration Zotero nécessaire. Les paragraphes suivants conservent les étapes intermédiaires.

## Suivi Perplexity — 25 octobre 2026

L'utilisateur demande de déléguer toute nouvelle recherche web à Perplexity et de suivre directement les résultats, en préservant la session Communication parallèle qui sera transmise par Markdown. [Protocole](PERPLEXITY_WORKFLOW.md). Mission dédiée HIST-2026-10-25-01, cinq incertitudes historiques uniquement : https://www.perplexity.ai/search/12d2a0cb-3d47-4862-81b9-b06f49fad325 . Recherche standard, Computer décoché ; le choix Recherche approfondie a affiché une proposition Max, pas une activation confirmée. Aucun abonnement changé.

Mission affichée « Terminé 1min 12s ». Réponse complète récupérée par Copier, sauvegardée avec empreinte SHA-256 et URL dans le registre privé `.local/perplexity-handoffs/jobs.json`. Artefact Markdown visible mais téléchargement non confirmé : ne pas prétendre avoir récupéré ses octets. Bilan rapporté : trois cas partiels, deux bloqués, zéro dossier totalement confirmé ; aucune promotion du registre de sources vérifiées. Les 60 blocs initiaux et les résultats du 24 octobre restent inchangés. COMM-EXTERNAL attend le Markdown utilisateur, aucune intervention dans sa session.

Le script local `tools/perplexity_handoff.py` conserve les exports sans écraser, déduplique les captures et refuse les missions/URL incompatibles ; quatre tests fictifs couvrent ces propriétés. Ce suivi intervient pendant le travail actif, pas en surveillance permanente. Aucun import Zotero, push, fusion ou déploiement. Branche documentaire existante conservée. Suite : revoir le rapport reçu et, via Perplexity seulement, demander les preuves originales encore manquantes ; aucune découverte Communication parallèle à relancer. Retour arrière : retirer le commit de suivi en conservant les preuves privées ; aucun effet à restaurer dans Zotero ou Pages.

## Lot 019 — Conservation de la passation, reprise documentaire

L'utilisateur fournit `PASSATION-CODEX.md` et demande explicitement une sauvegarde sur branche dédiée, un commit documentaire contrôlé, puis la recherche historique. Branche propre créée depuis main `a444984` : `research/communication-register-recovery-2026-10-24`. [Tâche 019](tasks/019-communication-register-recovery.md), [registre](../reviews/communication-discovery-2026-10-24/README.md). Les 60 identifiants et leurs blocs de texte sont conservés, tous `reported_unverified` ; deux liens individuels manquent et cinq clés Zotero sont seulement annoncées. Journaux de vérification et de rapprochement séparés, initialement sans preuve de consultation. Le premier commit est un acte de conservation, pas une validation globale. Contrôles avant commit puis preuve à relancer sur son SHA ; détails dans `.local/communication-register-recovery/` et `.local/verification.json`.

Conservation réalisée au commit `292fe926c1e7eea2b972a400d5cb10a150545428`, contrôles passés avant/après. Première passe historique : 17 identifiants initiaux consultés, 15 avec métadonnées confirmées ; dix nouvelles entités dont sept documentées (22 lignes de métadonnées au total, pas 22 œuvres nouvelles). [Bilan et limites](../reviews/communication-discovery-2026-10-24/HISTORICAL-REVIEW.md). Critique Kirkus du numéro de décembre 1992, mémoire Sarno 1993, reprise d'un texte attribué à 1994 ; dates de terrain 1987/1992 distinctes des publications. Cinq clés annoncées retrouvées par lecture publique complète de 458 références. Les 43 pistes initiales restantes ne sont pas déclarées vérifiées.

Les autorisations antérieures de fusion/publication ne s'étendent pas à ce lot : **aucun import Zotero, aucune fusion à main et aucun déploiement sans nouvel accord**. Deux commits documentaires locaux, sans push ; preuve commune à jour attendue sur le SHA final dans `.local/verification.json`. Les anciennes branches, worktrees et preuves privées restent préservés. Aucun appel Perplexity payant. Suite : retrouver les originaux Boston Phoenix/Natural History/National Geographic, puis les identités de versions ; limites techniques AMNH/NYT conservées comme incertitudes, pas comme rejets. Retour arrière : retirer séparément le commit d'interprétation, conserver le premier registre et ses preuves ; aucune restauration Zotero nécessaire.

## Livraison du lot 018

L'utilisateur demande de terminer cette branche et confie les nouvelles recherches Communication à Perplexity. [PR 15](https://github.com/Antoine-Ede/dzanga-sangha-research-library/pull/15) fusionnée le 24 octobre à `7542f715381bf370379487dee6372092e50c58db`. Correctif des champs et rôles média intégré sans nouvelle mise en page. Aucun nouvel import, aucune modification Zotero ni lecture de clé dans cette clôture ; les 23 ajouts du 22 octobre ne doivent pas être rejoués. Les bilans et compteurs ci-dessous restent datés de leurs contrôles.

Les deux branches distantes `research/communication-discovery-2026-10-23` et `research/communication-sources-2026-10-23` sont préservées. Les 22 pistes non validées et quatre métadonnées incomplètes restent dans le registre ; leur traitement n'est pas déclaré terminé par la fusion du code. APDS reste dans l'autre session. Preuve finale liée au SHA de main, contrôle commun, construction Pages et navigateur public : `.local/media-review/integration-2026-10-24.json`. Vérifier ce fichier avant de conclure à la publication effective. Les preuves et décisions privées sont conservées, aucun worktree ancien supprimé.

Retour arrière du code : examiner les évolutions ultérieures puis révoquer seulement le changement concerné par un commit de revert ; ne pas restaurer globalement Zotero ou les branches de recherche. La clé exposée reste à révoquer quand les travaux authentifiés des deux conversations sont finis. Les paragraphes suivants sont l'historique de préparation, avant cette fusion.

## Lot 018 — Premier corpus médiatique

Recherche sur les sources demandées : Mongabay, WWF Allemagne/US, National Geographic, BBC, médias espagnols dont El País/RTVE/WWF España et EarthRanger. **23 créations vérifiées, couverture 23/23 ; relance 0 création, 23 déjà présentes.** Le groupe passe de 435 à **458 références**, dont **24 contenus Communication** : 15 journalistiques, 8 institutionnels et une ancienne notice dont la nature reste à préciser. Le dénominateur Recherche reste **434**. 19 collections, seed 31/31, une note de gouvernance, Harris présent, aucun titre vide ni doublon DOI/titre détecté par l'audit public. Les données des 436 objets préexistants, dont une note, restent identiques avant/après ; aucune modification APDS.

[Registre et limites](../reviews/media-2026-10-22/README.md), [23 notices](../reviews/media-2026-10-22/selected.json), [couverture et clés](../reviews/media-2026-10-22/verification.json). Le registre contient 48 pistes : 23 retenues, un alias, deux reprises écartées de ce premier lot, 21 pistes non achevées et un clip en attente pour l'accès. Pas d'exhaustivité revendiquée ni d'audience inventée ; notices et liens seuls, aucun contenu média republié. Quatre nouveaux cas incomplets sont assumés : trois dates initiales WWF Allemagne non attestées et les crédits de réalisation d'un extrait BBC. Les dates de mise à jour restent dans la provenance, pas dans le champ date de publication.

Correctif limité du hub : prise en compte de `websiteTitle` dans les sources et de rôles de responsabilité média valides dans Qualité, avec cas de non-régression où un invité seul ne suffit pas. Pas de changement CSS, disposition ou fonctions. Avec ce code, **126/458** alertes : les 122 antérieures et quatre nouvelles notices réellement incomplètes ; 110 archives restent réservées à l'autre session. L'affichage public conserve encore le code précédent jusqu'à revue/fusion du correctif. Contrôle commun, rendu synthétique et navigateur réel consignés dans `.local/verification.json` et `.local/media-review/browser-result.json` ; ne pas confondre preuve locale et code publié.

L'import initial s'est interrompu après 20 créations car le type TV n'accepte pas le rôle générique `creator`. Aucune notice partielle créée pour le clip. Reprise après contrôle des rôles autorisés par l'API : crédits non attestés laissés vides, trois ajouts restants, puis relance sans écriture. Comparaison publique des champs, tags (type manuel implicite 0 normalisé), créateurs et textes (espaces de bord normalisés par Zotero). Auto-revue dans la même session, pas de seconde revue indépendante revendiquée.

Retour arrière : examiner chaque clé créée dans le bilan et sa version actuelle, sauvegarder le JSON avant une éventuelle suppression individuelle ; aucun instantané global à restaurer. Le correctif web forme un commit distinct des données Zotero et peut être retiré sans supprimer le corpus. Prochain pas : revue du correctif puis sélection complémentaire parmi les pistes restantes, en distinguant reprises et productions originales. Révoquer la clé temporaire exposée quand les deux conversations ont terminé leurs écritures authentifiées.

## Lot 017 — Communication, développement du 22 octobre

Revue utilisateur acceptée le 22 octobre après présentation de l'aperçu : conserver le style et les fonctions de la bibliothèque, condition respectée par les composants existants et les contrôles. Fusion des PR 13 et 14 et publication autorisées. PR 13 fusionnée à `3ef5c6319f392e4b28ebad3c9b063ad438eb14e3` ; PR 14 réorientée vers main. Les paragraphes suivants conservent l'état de préparation antérieur à cette validation. Preuve finale de livraison, SHA, construction Pages et contrôle du site public dans `.local/communication-preview/integration.json` ; ne pas confondre autorisation et publication effectivement vérifiée.

L'utilisateur demande de créer Communication et confirme l'inclusion des contenus journalistiques et institutionnels avec distinction claire. Extension du style existant : filtres propres (texte, format, année, média/diffuseur, nature), tableau de liens directs, export de la sélection, compteurs descriptifs et lien profond. Types médiatiques reconnus ; pages et types ambigus seulement avec `CORPUS:Communication`. Nature uniquement selon les tags `COMMUNICATION:Journalistic` ou `COMMUNICATION:Institutional` ; inconnue ou contradiction affichée « À préciser ». Aucun contenu, audience ou impact inventé.

Les médias restent dans le catalogue général mais sont séparés de l'analyse de la recherche, dont le dénominateur exclut cette catégorie. Aucun changement des décisions d'accès ou des tags Zotero. L'instantané public du 22 octobre contient 435 références, dont une notice magazine éligible, nature à préciser ; aucune recherche exhaustive de médias ni import effectué. Les 110 archives restent réservées à l'autre session. [Règles et limites](COMMUNICATION.md), [tâche](tasks/017-communication-tab.md).

Branche `codex/communication-tab` basée sur `08b7338` de la PR 13, qui reste en revue. PR de communication à comparer à cette branche, pas à main, pour garder les lots distincts. Contrôles synthétiques : modèle, sécurité du rendu, filtres, clavier, export et lien profond, séparation des panneaux et mobile. Navigateur sur données publiques réelles : une ligne Communication, nature à préciser, 435 références ; dénominateur recherche 434, compteur qualité 122, aucune erreur JavaScript. Captures privées dans `.local/communication-preview/` ; auto-revue dans la même session. Revue utilisateur avant fusion ; aucun déploiement implicite. Retour arrière : retirer le commit Communication sans retirer le correctif des titres ; aucune restauration Zotero nécessaire.

## Point de reprise courant — lot 016, affichage en revue

Précision utilisateur du 22 octobre après l'aperçu : le clic sur le titre doit ouvrir le PDF disponible, sinon la page officielle. Correctif ajouté à la PR 13 : URL PDF publique renseignée dans Zotero prioritaire, puis URL du document, puis DOI en recours ; les notices HAL/PubMed restent complémentaires si un DOI existe. Les six copies publiques existantes sont couvertes ; aucun fichier Windows privé publié ni pièce jointe découverte automatiquement. Le guide et les tests de navigation du titre sont adaptés. Cette règle remplace la priorité DOI décrite dans le bilan initial ci-dessous et dans les livraisons historiques. Fusion toujours en attente, aucune écriture Zotero supplémentaire.

À la demande du responsable, six liens officiels ajoutés au champ URL : HAL `pasteur-00540435v1` pour Diallo et pages primaires Wiley déposées dans Crossref pour cinq autres DOI. Aucune copie intégrale gratuite ou licence de diffusion déduite de ces notices. Six sauvegardes, PATCH conditionnels, lectures publiques conformes ; relance zéro écriture, six déjà conformes. Comparaison du catalogue complet : URL/Extra seuls changés sur les six cibles, autres champs et notices (dont APDS) identiques. **435 références, 19 collections, seed 31/31, aucun titre vide ou doublon détecté. Compteur 122/435 inchangé : 110 archives réservées, neuf accès, deux URL de thèses et une date hors archives encore incertains.**

Le contrôle réel du hub a révélé que la vue Tableau masquait les URL complémentaires non PDF. Le correctif utilise le même lien dans les trois vues : « Notice HAL », « Source en ligne » ou « Consulter le PDF », distinct de « Notice Zotero » ; le titre conserve la priorité DOI. [Lot 016](tasks/016-official-source-links.md), [bilan et preuves](../reviews/official-source-links-2026-10-20/README.md). Revue utilisateur requise avant fusion de cette modification d'interface ; les changements Zotero sont déjà appliqués et ne nécessitent pas de réimport. Contrôle commun réussi (syntaxe, tests Python, rendu et navigateur synthétiques, dont ouverture clavier des sources dans les trois vues et mobile). Aperçu local sur données publiques réelles : HAL exact, titre DOI et Zotero distincts, capture conservée ; le correctif n'est pas encore publié sur Pages. Détecteur Impeccable : avertissement sur une bordure d'archive préexistante, hors périmètre. Auto-revue dans la même session, aucune revue indépendante revendiquée.

Preuves privées : `.local/quality-access-batch/` et dossier canonique `reports/nonarchive/official_source_links_2026_10_20/`. Retour arrière : comparer les versions courantes avant restauration sélective des seuls URL/Extra ; correction d'affichage réversible séparément. Prochaine étape : revue de l'aperçu, puis fusion autorisée par le responsable. Archives dans l'autre session ; révoquer la clé temporaire après les opérations authentifiées des deux sessions.

## Livraison précédente — lot 015

Six cas examinés par de nouvelles voies historiques/éditeurs. Deux classifications d'accès désormais étayées : Marasse, code closedAccess fourni par le CIRAD à AGRIS et absence de texte dans les notices communication/actes ; Entangled Realms, restriction propre à l'article sur le sommaire MUSE. Pas de décision déduite d'une erreur technique ni d'un ancien extrait de recherche. Tag `ACCESS:Restricted` et provenance ajoutés, auteurs/dates/titres préservés. Deux sauvegardes, PATCH conditionnels et lectures publiques ; relance zéro écriture, deux conformes. **435 références, 19 collections, seed 31/31, aucun titre vide ou doublon détecté.** Toutes les autres données, dont APDS, identiques avant/après.

Compteur réel **122/435**, dont 110 archives réservées à l'autre session et [12 cas hors archives](../reviews/historical-access-2026-10-20/remaining-nonarchive.csv) : neuf accès, deux liens de thèses, une date FTNS. Quatre des six cas examinés restent incertains ; huit autres sont reportés sans nouvelle recherche répétitive. Ancien domaine Remis expiré, index d'archives non assimilés à des textes intégraux. [Lot 015](tasks/015-historical-access.md), [preuves et limites](../reviews/historical-access-2026-10-20/README.md). Auto-revue ciblée ; aucun PDF publié ni import ou règle de qualité modifié. Contrôle commun et navigateur consignés localement à la clôture. Scripts/preuves : `.local/quality-history/` et dossier canonique `reports/nonarchive/quality_history_2026_10_20/`. Pour annuler, comparer les versions actuelles aux sauvegardes avant restauration sélective des tags/Extra. Les restrictions concernent les voies attestées ; une copie gratuite vérifiée permettra de réviser le classement. APDS reste dans l'autre session ; révoquer la clé temporaire après les écritures authentifiées des deux conversations.

## Livraison précédente — lot 014

Une correction supplémentaire : URL propre de la thèse Goldsmith 1996 retrouvée et ajoutée, avec sauvegarde v761, PATCH conditionnel et lecture publique v986. La fiche ne donne pas le texte ; accès indéterminé conservé. Relance : zéro écriture, une déjà conforme. **435 références, 19 collections, seed 31/31, aucun titre vide ou doublon détecté.** Toutes les autres données de notices, dont les archives APDS, sont identiques entre les instantanés. Le compteur reste **124/435**, car Goldsmith garde une autre alerte ; les liens externes manquants hors archives passent de trois à deux.

Huit cas ont reçu de nouvelles recherches ciblées, six ne sont pas relancés faute de piste nouvelle. Résumé institutionnel Fuh retrouvé, sans substitution à sa thèse ; communiqués, résumés structurés et bibliographies ne sont pas du texte intégral. Les dossiers `Downloads/Researchgate` et `Downloads/OneDrive_2_05-10-2026` sont absents de ce poste ; aucune nouvelle lecture de leurs anciens fichiers. Les registres APDS restent sur l'autre ordinateur et dans l'autre session. [Lot 014](tasks/014-author-copies.md), [bilan et preuves](../reviews/author-copies-2026-10-19/README.md), [14 cas restants](../reviews/author-copies-2026-10-19/remaining-nonarchive.csv).

La suite utile demande des liens ou modalités de consultation des auteurs/organismes : onze accès à établir, deux liens de thèses (Masi/Fuh), une date FTNS. Ne pas transformer l'absence de piste en décision d'accès ni répéter les mêmes imports. Scripts, sauvegardes et preuves privés : `.local/quality-author-copies/` et `reports/nonarchive/quality_author_copies_2026_10_19/` du dossier canonique. Auto-revue ciblée ; aucun PDF republié. Retour arrière : comparer la version courante avant restauration des seuls champs URL/Extra. Révoquer la clé temporaire quand les écritures authentifiées des deux conversations sont terminées.

## Livraison précédente — lot 013

Suite des 17 incertitudes hors archives : trois corrections Zotero vérifiées le 19 octobre, relance zéro écriture. GPS Blake : texte HTML d'auteur gratuit ; Osiak : PDF éditeur de cinq pages, URL et accès corrigés ; Kamiss/Turkalo : organisme AfESG établi par les publications du programme. Aucune création ni règle de qualité modifiée. Sauvegardes, versions conditionnelles, conservation des autres champs et lecture publique contrôlées. **435 références, 19 collections, seed 31/31, aucun titre vide ou doublon détecté.** [Lot 013](tasks/013-quality-followup.md), [bilan et preuves](../reviews/quality-followup-2026-10-19/README.md).

Le navigateur public confirme **124/435**, export actif, aucune erreur JavaScript. Restent les 110 archives réservées à l'autre session et [14 incertitudes hors archives](../reviews/quality-followup-2026-10-19/remaining-nonarchive.csv). Métadonnées APDS identiques entre les instantanés. Quatorze des 17 cas ont reçu de nouveaux contrôles ; trois conservent les conclusions du lot 012 sans preuve nouvelle. Résumés, références citées et blocages techniques ne sont pas convertis artificiellement en décisions d'accès. Auto-revue ciblée, aucune copie PDF republiée. Scripts, sauvegardes et preuves privées dans `.local/quality-followup/` et le dossier canonique `reports/nonarchive/quality_followup_2026_10_19/`, à conserver. Pour annuler, comparer les versions courantes et restaurer seulement les champs visés depuis les sauvegardes. Prochain pas : liens propres et modalités de consultation auprès des auteurs/organismes ; audit APDS dans l'autre session. Révoquer la clé temporaire exposée dès que les deux conversations ont terminé leurs écritures authentifiées.

Les paragraphes datés ci-dessous restent l'historique, avec leurs compteurs à cette date.

Validation du lot 013 : contrôle commun réussi (tests Python, syntaxe JavaScript, rendu et navigateur synthétiques), plus contrôle du navigateur avec données Zotero publiques réelles. Preuve de code liée à l'état testé dans `.local/verification.json`, à revérifier après tout changement de HEAD ou de fichier. Aucune modification du code du hub. Le PDF dentaire passe par une route sans suffixe `.pdf` dans le chemin : son URL est conservée dans la notice Zotero, mais le bouton PDF dédié du hub ne reconnaît actuellement que les chemins se terminant par `.pdf`. Cette limite d'affichage reste distincte de l'accès gratuit vérifié.

## Historique — lot 012 et livraisons précédentes

À la demande du responsable d'examiner les 145 notices affichées en qualité, l'instantané public après Flahou en compte 144 sur 435 : 110 archives réservées à l'autre session et 34 notices hors archives. [Lot 012](tasks/012-quality-review.md) : ces 34 ont reçu une revue et une décision sourcée ; 23 notices ont été corrigées avec sauvegarde/version et lecture publique. Quatre textes intégraux gratuits et douze voies d'accès restreintes confirmés, liens originaux retrouvés, casse des noms et métadonnées bibliographiques corrigées. Aucune règle de qualité modifiée, aucune archive ou référence nouvelle créée.

**Compteur après : 127 sur 435**, dont les 110 archives et 17 incertitudes hors archives conservées. Dix-sept notices ne présentent plus d'indicateur ; six ont été enrichies mais gardent une incertitude ; onze n'avaient pas de correction suffisamment établie. Relance : zéro écriture, 23 déjà conformes ; audit public : 19 collections, seed 31/31, aucun titre vide ni doublon détecté. Toutes les métadonnées d'archives sont inchangées entre les instantanés. Le navigateur public confirme 127 lignes, l'export qualité et le nouveau lien PDF UICN. [Bilan](../reviews/quality-2026-10-17/README.md), [17 cas restants](../reviews/quality-2026-10-17/remaining-nonarchive.csv). Auto-revue, pas de revue indépendante ; les contrôles ciblés des originaux ne sont pas une lecture exhaustive des documents. Scripts et sauvegardes restent locaux, aucune clé ou copie PDF republiée. Pour annuler, comparer les versions actuelles avant restauration des seuls champs visés. Prochain pas : obtenir des preuves/copies pour ces 17 cas ; APDS reste dans l'autre session.

Le responsable autorise la poursuite après l'aperçu du guide, en imposant la vérification des PR et la conservation des preuves. La PR 4 est fusionnée à `fb60b7807b4205d342ece7c1d84494a501362fd9` le 16 octobre à 19:34 UTC ; GitHub Pages confirme ce commit `built` à 19:35 UTC. Le pilote PDF Bayanga est livré, pas en attente d'intégration.

La PR 5 est fusionnée le 17 octobre à 19:30 UTC, commit `34a8c2e59d983b307e6384b338a1fc87fc828b80`. Les huit ajouts Zotero étaient déjà réalisés : aucun import relancé. La branche du guide a intégré ce nouveau main en conservant les deux historiques. La revue utilisateur du guide est acceptée par l'accord de continuation du 17 octobre après présentation de l'aperçu et de la proposition de fusion ; ce n'est pas une revue scientifique indépendante. La PR 6 est fusionnée à 19:35 UTC, commit `dc5f1a136d771440146117904ed4a8e93db568df` ; Pages confirme `built` à 19:35:26 UTC. Le GET public contient le guide et la version de cache attendue ; son JavaScript est identique au source fusionné après normalisation CRLF/LF et passe `node --check`. Guide et six PDF publics sont livrés. [Preuve de publication](verification/integration-2026-10-17.json).

Répartition APDS clarifiée le 17 octobre : après le transfert initial à cette conversation, le responsable précise que les registres privés (`outputs/`, `work/`, `.local`) sont sur l'autre ordinateur et que l'audit continuera dans l'autre session. Ne pas reprendre cet audit ici ni reconstituer ses décisions à partir du dépôt public. Les compteurs du lot 20 ci-dessous restent historiques. Le message de l'autre session signale quatre copies propres ; trois copies de ce jeu Git ont été contrôlées propres ici avant création du nouveau checkout de clôture, sans prétendre avoir relocalisé les quatre autres dossiers.

Récupération préalable vérifiée : bundle Git complet et copies des deux preuves de contrôle PR 5/6, conservés dans `.local/recovery-2026-10-17/` du worktree du guide. Anciens worktrees et fichiers ignorés préservés. Aucun original, PDF ou pièce jointe Zotero modifié par cette intégration. [Fiche 009](tasks/009-integration-reconciliation.md), close pour la livraison ; l'audit APDS reste affecté à l'autre session. Les sections datées du 16 octobre décrivent leurs étapes historiques ; ce point courant les remplace pour le statut de reprise.

Suite ciblée [010](tasks/010-source-closeout.md) : MCCPAMU3 corrigée depuis PubMed 24062800, treize créateurs remis dans le bon ordre de champs et titre sans espaces parasites, sans développer les initiales. Sauvegarde v82, écriture conditionnelle, lecture publique v958 ; relance : zéro écriture. Tags, collections et autres champs préservés. Script et preuves privées dans l'espace local de recherche, pas dans le site. Le premier contrôle de Flahou avait laissé son téléchargement non confirmé ; ce constat historique est conservé dans le [bilan 010](../reviews/source-closeout-2026-10-17/README.md).

Point restant résolu par le [lot 011](tasks/011-flahou-fulltext.md) après la demande de continuation : les deux URL UGent ont répondu anonymement HTTP 200 avec un PDF identique de neuf pages. Identité DOI et méthodes contrôlées en texte et en image sur les pages 1–2, empreinte consignée. Notice 597KZ93P v956 sauvegardée ; URL PDF, `ACCESS:Open` et preuve ajoutés, v959 vérifiée publiquement ; relance sans écriture. **435 références, 19 collections, seed 31/31, zéro titre vide ou doublon détecté ; couverture PubMed 8/8 maintenue.** Le navigateur public affiche le lien dans les trois vues, avec données réelles et sans authentification. Aucun code du hub, PDF ni pièce jointe modifié. [Rapports et limites](../reviews/fulltext-2026-10-17/README.md). Consultation gratuite confirmée, aucune licence de redistribution inférée. Pour annuler, comparer la notice actuelle à la sauvegarde avant de restaurer uniquement les champs visés ; préserver les enrichissements ultérieurs.

## Clôture bibliographique du lot 007 — 16 octobre

Reprise depuis `origin/main` fb60b78 dans un worktree isolé ; les changements des PR 1–4, le pilote PDF et les travaux APDS sont préservés. La branche préexistante du guide est conservée séparément, sans réapplication d'anciens fichiers du site sur le nouveau main. [Fiche 007](tasks/007-pubmed-closeout.md), [registre et bilan](../reviews/pubmed-2026-10-16/README.md).

Les six notices du dernier lot étaient déjà importées. Audit de reprise : 427 références. Les dix candidats PubMed encore ouverts ont reçu huit acceptations et deux exclusions motivées ; les huit acceptations sont importées et contrôlées publiquement. **État après : 435 références, 19 collections, seed 31/31, aucun titre vide ni doublon détecté.** Une pagination absente de Crossref a été complétée à partir de PubMed et de l'original avec sauvegarde et contrôle de version. Relance réelle sous Windows PowerShell : **zéro création, huit déjà présentes, zéro correction supplémentaire, zéro échec**. Couverture publique : 8/8.

Les décisions sont celles de l'assistant sur sources originales ciblées, pas une revue indépendante. L'article mpox est Relevant sur la preuve régionale Sangha-Mbaéré, sans tag de site APDS inventé. Un accès intégral reste non confirmé ; aucune autorisation de redistribuer les PDF n'est déduite de leur consultation. Les deux corrections associées aux études antérieures sont tracées sans créer de nouvelles études. Les 22 candidats initiaux sont triés : 13 acceptations, 7 exclusions et 2 corrections associées. Cela ne clôt pas toutes les pistes des autres bases ou des archives.

La clé locale a été lue uniquement en mémoire pour ce lot, fournie aux API Zotero par l'environnement du processus puis retirée. Aucun secret ni PDF d'éditeur ajouté au dépôt. Révoquer la clé temporaire exposée dès que le travail authentifié des deux conversations est terminé ; la clôture de ce lot ne vaut pas confirmation de fin du chantier APDS parallèle.

Validation : prévalidation des huit DOI, lecture après écriture, audit public et relance ; commande commune avec 34 tests Python, syntaxe JavaScript, rendu synthétique et navigateur réussis. Le premier lancement navigateur en sandbox n'avait pas accès au binaire installé ; la relance autorisée hors sandbox a passé sans nouvelle installation. Preuve finale liée au commit dans `.local/verification.json`, à contrôler avec `--verify-proof`. Aucun fichier applicatif du hub modifié ; les ajouts Zotero apparaissent au rechargement sans déploiement.

Retour arrière : revert du bilan Git si nécessaire ; pour les données, inspecter la notice actuelle avant toute annulation et utiliser la sauvegarde de pagination, sans écraser des enrichissements ultérieurs. Les scripts ciblés et rapports complets sont conservés dans l'espace local de recherche, hors du dépôt public : `prepare_pubmed_closeout.py`, `import_pubmed_closeout.ps1`, `check_pubmed_closeout.cjs`, dossier `reports/nonarchive/pubmed_closeout/`. Ce ne sont pas de nouvelles commandes génériques de reprise du dépôt. Prochain pas : choisir un nouveau lot borné de découverte ; les archives APDS et l'ancien guide restent des chantiers séparés.

## Lot 006 — pilote PDF livré, détails et historique

Le lot 005 a été fusionné (PR nº 3, main `3ee16aa0592f816c75cc93bebd3c5a58622fa8fb`) et Pages déployé ; preuve dans l'ancien worktree `.local/notice-quality-delivery.json`. Les sections ci-dessous conservent la chronologie et ne remplacent pas ce point actuel. Nouveau travail isolé dans `library-pdf-access`, branche `codex/library-pdf-access`, [fiche 006](tasks/006-pdf-access.md). Main et les anciens worktrees sont préservés.

Implémentation publiée par la PR 4 : lien « Consulter le PDF » distinct de « Notice Zotero » dans les trois vues pour le champ URL HTTP(S) se terminant en `.pdf` (paramètres acceptés, identifiants dans l'URL refusés). Le DOI garde la priorité du titre. Aucun droit de diffusion ni accès gratuit n'est déduit du suffixe ; aucune pièce jointe Zotero n'est découverte automatiquement. Les avertissements sur l'original restent visibles.

Pilote réel APDS-069, Bayanga : GET anonyme HTTP 200 et téléchargement dans un contexte Chrome vierge le 16 octobre 2026. Copie publique expurgée de 27 pages selon manifeste, 8 049 498 octets, SHA-256 `f2822980398e42d628cf736e79a6fdaea84cd0b00520e0d0d30f596086cff448`, identique au manifeste et au fichier versionné. L'URL immuable existante du champ Zotero est conservée. GitHub répond `application/octet-stream` : téléchargement du PDF, pas lecteur intégré. Preuves : `.local/pdf-public-check.json` et `.local/pdf-browser-check.json`. Cette vérification d'identité ne constitue pas une nouvelle lecture des 27 pages.

**Stockage Zotero réalisé — 16 octobre, 19:29 UTC.** La clé locale fournie par le responsable a permis de joindre uniquement la copie publique expurgée à `NJ4EAIJT` : pièce jointe `CM5RDMRW`. Sauvegarde préalable de la notice et des enfants (aucun), journal de reprise et lecture après écriture dans `.local/zotero-pdf-*`. Téléchargement authentifié vérifié par SHA-256, identique au manifeste ; notice parent inchangée. Aucun original ni autre notice modifié. La clé n'est ni copiée dans Git ni incluse dans le site.

L'appel anonyme au fichier Zotero renvoie HTTP 404 : l'accès public au fichier Zotero n'est pas établi. Le site conserve donc l'URL publique complémentaire immuable déjà testée sans connexion. Ne pas remplacer cette URL par un lien de fichier Zotero exigeant une authentification. Preuve : `.local/zotero-pdf-upload.json`, étape `verified`, et `.local/zotero-pdf-attachment-after.json`. Le script ciblé ignoré `.local/upload-bayanga.py` ne doit pas servir d'import générique. La reprise retrouve la clé de pièce jointe consignée et refuse d'écraser un fichier différent.

Validation locale : commande commune, 34 tests Python, tests JavaScript et navigateur synthétique (trois vues, liens distincts, activation au clavier, filtres, analyse, qualité, mobile et export). La destination PDF est simulée dans ces tests ; le téléchargement réel anonyme est une preuve séparée ci-dessus. Auto-revue dans la même session, pas de relecteur indépendant. Preuve exacte du commit livré : `.local/verification.json`, à confirmer avec `--verify-proof`. Le responsable a demandé « fusionne » après présentation de l’aperçu et du bilan : intégration et publication autorisées. Résultat de fusion, SHA, déploiement et contrôle public à consigner dans `.local/pdf-access-delivery.json` ; cette autorisation ne vaut pas preuve de publication.

Retour arrière : revert ciblé du code après inspection, conservation des données ignorées et worktrees antérieurs. La fusion et le déploiement du lien sont terminés ; prochaine reprise : lot APDS borné selon D005. Le stockage Zotero du pilote est terminé ; son accès anonyme passe par le dépôt public complémentaire. Audit APDS lot 20, propositions d'auteurs et file bibliographique restent conservés ; aucune nouvelle page auditée par ce pilote.

## Base et diagnostic

Base inspectée : `fbac9cd2cd81a06c6f3b1421a8cf225a4383b1bd`, identique à `origin/main` au démarrage. Dépôt distant : `Antoine-Ede/dzanga-sangha-research-library`. Checkout initial propre, PR APDS nº 1 fusionnée ; aucune PR ouverte observée. Travail actuel dans un worktree distinct, branche `codex/library-development-system`, sans upstream de publication. Une sauvegarde Git complète a été vérifiée avant sa création ; le checkout initial reste sur main.

Pas d’AGENTS, CLAUDE, tests versionnés, commande de contrôle ou CI métier à la base. GitHub ne présente que le déploiement Pages. La roadmap décrit correctement l’audit partiel mais mélangeait le prochain développement et le bilan historique.

Les scripts `curate_archive.py`, `archive_updates.py`, `text_audit.py`, `summarize_text_review.py`, `finalize_secondpass.py` et `verify_*` existent dans le dossier de travail parent, hors dépôt. Inspection du code seulement : pas de relance. Ils contiennent des chemins locaux, compteurs figés et, pour certains, anciennes URL de copies publiques. Ne pas les exécuter comme découverte générique. Réutilisation : conventions de tags, distinction proposition/application et test de rendu APDS ; aucun inventaire privé copié.

Écart observé : `Restricted-Original` est affiché par l’interface mais reste signalé comme accès à préciser par le modèle de qualité. Ce point reste dans ROADMAP ; il n’est pas corrigé dans ce lot sans décision sur la sémantique des deux accès.

## Mission locale livrée

Fiches : [lot 1](tasks/001-development.md), puis [lot 2](tasks/002-bibliography.md).
Rôles exercés successivement par la même session ; aucune revue indépendante déclarée.
Limites de la mission initiale : écriture Zotero, push, publication, fusion et IA externe interdits. L'autorisation ultérieure de fusion et de publication induite est consignée dans la dernière section ; les autres limites demeurent. Les chiffres APDS du bilan du 14 octobre sont historiques, pas un décompte actualisé du catalogue vivant.

## Validation et limites

Lot 1 réalisé et committé séparément : `45aa27c22ff175cd247e1d1e4cb45c5489e6e234`. Points d’entrée, documents, commande commune, scanner, preuve avec péremption, protection des artefacts APDS, test de rendu synthétique repris du travail existant. Preuve du lot isolé : `.local/lot1-verification.json` (historique, son SHA diffère du code actuel).

Lot 2 : CLI locale, normalisation et preuves par champ, instantané public Zotero versionné, découverte Crossref paginée, décisions avec historique, export JSON et sauvegarde SQLite. [Mode d’emploi](BIBLIOGRAPHY.md). Aucun fournisseur IA réel ; comparaison Pydantic AI / mode déterministe dans DECISIONS. Pas de hook, plateforme ou configuration globale ajoutés.

Le contrôle complet comprend 32 tests Python, syntaxe Python/JavaScript, rendu synthétique des trois vues, différences Git, données publiques historiques, empreintes des PDF inchangés, scanner de secrets/fichiers interdits et péremption des preuves. Les scénarios couvrent relance sans doublons, décisions conservées, métadonnées incomplètes, conflits, faux rapprochements, erreurs et reprises réseau simulées, catalogue changeant, absence d’IA, sauvegarde restaurable et refus des sorties prétendument validées. Résultat final, SHA complet et empreintes : `.local/verification.json` ; `./dev.ps1 check --verify-proof` doit réussir avant toute réutilisation. Les données ignorées sont hors de cette preuve.

Essai public distinct du 15 octobre : GET du groupe 6701789, version 946, 427 notices bibliographiques (428 éléments de premier niveau avant exclusion des notes/pièces non bibliographiques). Deux petites requêtes Crossref ont donné dix candidats conservés sans décision : cinq résultats larges bruités, puis cinq résultats ciblés sur le titre, dont quatre rapprochés du catalogue. Ces nombres décrivent cet essai, pas une constante du catalogue ni une sélection scientifiquement validée. Rapport local : `.local/public-smoke-report.json`, avec code et fichiers réellement éprouvés. Les exports publics de revue restent locaux.

Auto-revue critique : corrections sur les dates contradictoires, l’identité lors d’un DOI tardif, les titres avec guillemets/balises, la péremption après changement de catalogue et les pauses serveur, y compris lors d’un redémarrage. Aucune revue indépendante. Le site et les artefacts APDS restent inchangés : pas de test navigateur ni de publication revendiqués. Le scanner n’est pas une barrière complète ; le statut public d’une entrée reste une déclaration à vérifier humainement. Les tests ne prouvent ni la vérité des sources, ni la pertinence scientifique, ni les droits de diffusion.

## Reprise

Correctif local après essai dans le terminal utilisateur : les tests Python passaient, mais Node absent de PATH provoquait `FileNotFoundError`. Le lanceur Python cherche maintenant le runtime Node existant de Codex sous Windows après PATH, sans installation ni changement global. README donne aussi l’appel Python absolu depuis n’importe quel dossier lorsque `.ps1` est interdit. Deux tests de résolution ajoutés (34 tests au total) ; contrôle complet réussi avec Node retiré de PATH depuis le dossier utilisateur. La preuve finale et sa fraîcheur sont vérifiées sur le commit du correctif ; consulter son SHA dans .local/verification.json. L’échec utilisateur est conservé dans `.local/verification-user-node-missing.json`. Petit correctif limité à `tools/check.py`, ses tests et ces documents ; retour arrière par revert du correctif. Auto-revue, aucun changement du site ou des données. Le rapport public du lot 2 reste historique sur son SHA, pas une preuve de ce correctif.

Première revue locale consignée après l’accord utilisateur « Ok continue » sur la recommandation concernant Giles-Vernick : conserver en `DSPA-Relevant`, sur la base du résumé, avec provenance APDS des observations non établie et texte intégral non obtenu. L’accord a été saisi par Codex pour le compte de l’utilisateur ; il ne constitue pas une lecture indépendante de l’article. La nouvelle base de travail est `.local/bibliographic-review.sqlite`, issue d’une copie SQLite vérifiée de l’essai public ; `.local/public-smoke.sqlite` reste inchangée. Export des décisions : `.local/review-decisions-01.json`. Une seule décision humaine est consignée ; les dix candidats sont conservés.

Quatre références ciblées ont le même DOI et titre que des notices de l’instantané Zotero. Les écarts de date sont de précision ou de format, sans contradiction démontrée. Propositions séparées de l’assistant : `.local/duplicate-proposals-01.json`, action « ne pas créer de doublon », sans décision humaine inventée. Synthèse lisible : `.local/revue-01.md`. Sauvegarde après décision : `.local/bibliographic-review-after-decision-01.sqlite` ; intégrité, conservation de la source et empreintes contrôlées dans `.local/review-decision-01-evidence.json`. Aucun appel distant ni changement du code applicatif lors de cet enregistrement.

Premier lot de dix candidats désormais entièrement trié localement : **1 référence contextuelle retenue, 4 déjà présentes dans l’instantané, 5 écartées de cette sélection**. Les cinq dernières portent sur les corticostéroïdes topiques, le corps jaune des petits ruminants (chèvres/moutons), la fixation de lentilles intraoculaires, le syndrome de Posner-Schlossman et le cancer de la prostate. Notices/résumés publics et lettre de l’éditeur consultés ; aucun lien APDS ni usage de gestion identifié dans ces éléments. Le patronyme Sangha figure parmi leurs auteurs : cause plausible du bruit de la recherche large, sans preuve du mécanisme de classement. Pas de règle d’exclusion automatique par patronyme.

Bilan lisible : `.local/revue-finale.md`. Export des dix résultats avec motifs et sources : `.local/review-outcomes-final.json`. Contrôles : `.local/review-final-evidence.json` (dix identifiants couverts, comptes 1/4/5, intégrité et empreinte inchangée de la base). Une décision humaine reste conservée, neuf conclusions sont celles de l’assistant. Pour ne pas usurper une validation humaine, les neuf statuts SQLite restent `pending` ; le tri assistant est clos dans cet export séparé, lié aux observations et à l’empreinte de la base. Ce fichier n’est ni un import ni un remplacement du catalogue. Toute nouvelle preuve ou modification du catalogue nécessite un réexamen. Aucune suppression de candidat, aucune écriture Zotero ou publication.

Le lot local demandé est clos. Suites éventuelles, hors de ce lot : obtenir le texte intégral de Giles-Vernick pour préciser la provenance des observations ; tester d’autres sources couvrant archives/thèses et références sans DOI ; évaluer un statut de tri assistant natif dans la CLI si ce parcours devient récurrent. Les limites actuelles ne bloquent pas la conservation contextuelle acceptée. Toute écriture Zotero nécessitera une mission distincte autorisée.

## Revue finale et reprise limitée — 15 octobre 2026

Suite à « continue comme recommandé », [fiche 003](tasks/003-review-and-apds-resumption.md) : auto-revue locale et petit lot APDS, sans extension aux écritures distantes. État distant revérifié par `git ls-remote --heads origin`, `gh pr list` et lecture de la configuration Pages : seule `main` existe à distance à `fbac9cd2cd81a06c6f3b1421a8cf225a4383b1bd` ; PR nº 1 fusionnée ; aucune autre branche APDS/mode d’emploi distante trouvée. Les deux worktrees locaux sont main et notre branche dédiée. Les changements de celle-ci restent locaux.

Revue du socle et du prototype à `6cebb2d07e8752c4aa35ac8119d1b2185c3c9128` : aucun défaut bloquant nouveau identifié dans le périmètre inspecté. Le code du site, ses données et les copies PDF publiques sont inchangés depuis main. Limites maintenues : rapprochement de titres à revoir humainement, précision des dates pouvant produire une alerte, tri assistant exporté séparément, absence de preuve scientifique par les tests. Relecture par la même session, pas de second agent. Le commit qui ajoute ce bilan doit être contrôlé à nouveau ; le SHA exact et le résultat exécuté sont dans `.local/verification.json`, à vérifier avec `--verify-proof`.

GitHub Pages est configuré en mode legacy depuis `main`, dossier `/`. Une fusion peut donc déclencher une publication automatique. Aucune fusion, publication ou écriture distante n’a été effectuée ; une mission d’intégration doit autoriser explicitement ces effets. L’ancêtre commun est main : aucun conflit actuel identifié, mais revérifier les références avant intégration.

**Lot documentaire 20 réalisé localement : deux rapports, neuf pages examinées en OCR et en image.** Deux pages restent partiellement illisibles ; les sept autres sont lisibles. Les auteurs, dates et identité concordent avec les deux notices Zotero relues par GET public, déjà classées DSPA-Core, étayé ici par les observations directes. Les propositions portent sur les réserves de lecture, une incohérence arithmétique du document original et une contradiction interne de date de comparaison. Aucun DOI d’une référence citée n’est transféré au rapport. Deux recherches ciblées n’ont pas confirmé de version complète identique en ligne ; elles ne prouvent pas son absence.

Aucune alerte personnelle grave ou carte sensible relevée dans les parties lisibles. Une annotation marginale non déchiffrée reste à retirer d’une éventuelle copie publique ; une adresse professionnelle n’est pas reprise dans les propositions. Les originaux restent conservés et aucune copie publique n’a été produite. Les droits de diffusion ne sont pas validés par cet examen.

Registres privés recalculés : **43 scans / 565 pages OCR examinées**, dont 334 lisibles et 231 insuffisantes ; **54 scans / 800 pages visuellement examinées**, dont 740 lisibles et 60 partiellement illisibles. Reste : **5 447 pages en OCR, 5 212 en visuel**. L’union des pages lisibles est 745, intersection OCR/visuel 329 ; ne pas additionner les deux couvertures. Le bilan lot 19 dans ROADMAP est conservé comme historique.

Preuve séparée hors dépôt : `outputs/verification-revue-ocr-2026-10-15-lot20.json`. Elle vérifie neuf transitions de pages, 168 autres documents strictement inchangés dans chaque registre, conservation des originaux/transcriptions et des décisions bibliographiques antérieures. Les images, notes, instantané GET Zotero et propositions sont privés, hors Git. L’examen des pages est une lecture de cette session ; les empreintes prouvent l’identité des fichiers, pas la justesse de leur interprétation. Aucun enrichissement Zotero appliqué.

Récupération vérifiée avant les enregistrements : `outputs/recovery-library-review-2026-10-15/branches.bundle` (vérification Git) et `local-and-audit.zip` (CRC et SHA-256 des 36 fichiers). Ne pas publier ces sauvegardes. Pour revenir sur le lot, comparer les entrées concernées avec cette archive et préserver tout travail ultérieur ; ne pas remplacer aveuglément l’ensemble du registre. Les ajouts documentaires Git sont annulables séparément du code. Ne pas supprimer `.local/` sans sauvegarde.

Prochaine petite tâche : décider de l’intégration de la branche, puis poursuivre un lot documentaire borné depuis les statuts encore `pending`. Les compléments des deux notices restent à valider avant toute application dans une mission Zotero autorisée. Les futures sessions doivent relire cet état et la fiche applicable avant d’agir.

## Autorisation d'intégration et suites — point de reprise actuel

Le responsable a demandé ensuite « fusionne main au moment le plus opportun ». Cette instruction autorise désormais le push de la branche, la PR, sa fusion après contrôles et la publication Pages induite. Elle remplace l'interdiction Git de la mission initiale ; aucune écriture Zotero ni tâche semestrielle n'est activée dans ce lot. [Fiche 004](tasks/004-integration-and-follow-up.md). Au contrôle préalable, main distant reste `fbac9cd`, aucun PR ouvert, et le worktree main est propre. Le résultat de l'intégration devra être lu dans l'historique Git/PR et la preuve locale de livraison, plutôt que déduit de cette autorisation.

Nouvelle règle active : [D005](DECISIONS.md), tri documentaire proportionné sans obligation de lire chaque page pour orienter le traitement. Conserver les compteurs réels du lot 20 ; ne pas convertir un tri rapide en certification des pages. Les exigences de préservation et les contrôles d'expurgation restent applicables.

Six suites enregistrées dans ROADMAP avec critères : tri proportionné ; auteurs et résumés de notices ; PDF APDS dans Zotero et accès depuis Pages ; proportions d'accès gratuit/restreint/inconnu ; récits historiques de navigation ; veille semestrielle. Diagnostic confirmé sur l'exemple d'auteur par GET public et source bibliographique ; aucun créateur corrigé à distance. La présentation brute du texte Extra explique les répétitions de la capture. Trois premières pistes historiques sont consignées avec limites ; aucune ajoutée à Zotero.

Le changement de ce lot est documentaire. Aucun code d'interface, PDF public ou catalogue historique modifié ; pas de nouvelle validation navigateur revendiquée. Contrôles communs à exécuter sur le commit final avant intégration, puis sur le SHA fusionné. Conserver la preuve avant fusion dans `.local/premerge-verification.json` et la preuve finale dans le worktree main `.local/verification.json`. Résultat distant, récupération et URL de PR : `.local/integration-delivery.json` du worktree de développement après l'opération. Ne pas confondre réussite des tests et état du déploiement Pages.

Prochaine petite tâche recommandée : correction sourcée des auteurs et présentation concise des notices, dans une nouvelle branche et avec tests navigateur pour le changement d'affichage. Pour les PDF, commencer par un pilote avec accès anonyme réellement vérifié ; stockage de groupe ≠ accès public aux fichiers. La veille reste un projet de file de propositions semestrielle, pas une importation automatique acceptée ni une garantie de PDF gratuits.

## Point de reprise actuel — lot 005, 16 octobre 2026

La mission précédente est terminée : PR nº 2 fusionnée à `807dfc4bcc55eb7672dc933b4ba92a1b7707cdf8`, Pages déployé et contrôle complet réussi sur ce SHA. Preuve : `.local/integration-delivery.json` dans l'ancien worktree de développement. Main reste à ce commit, vérifié au démarrage ; aucun PR ouvert. Le nouveau lot utilise un troisième worktree, branche `codex/library-notices-quality`, issu de main. Les deux anciens worktrees et leurs données ignorées sont préservés.

[Fiche 005](tasks/005-notice-quality.md) : résumés d'archives compacts dans les trois vues, texte Extra complet repliable, provenance/lacunes et avertissement sensible conservés. Signalement prudent des noms réduits à des initiales dans la qualité ; aucune permutation des données ni correction cachée dans le filtre. Une institution et les noms courts usuels restent inchangés. Le signalement peut produire des faux positifs et nécessite une revue, pas une correction en masse.

Exemple réel : proposition locale pour les treize créateurs et le titre de `MCCPAMU3`, version observée 82, DOI `10.1111/eva.12075`. La réponse Crossref reproduit l'erreur ; PubMed permet le rapprochement par nom et initiales. Sources/empreintes, avant et proposition : `.local/author-correction-proposal.json`, version lisible `.md`. Pas d'écriture Zotero : « A » reste donc présent dans le filtre du catalogue réel jusqu'à correction de la source. Ne pas annoncer l'exemple comme réparé à distance. Une relance doit relire la version et préserver les éventuels changements intervenus depuis.

Validation de l'interface : test Playwright/Chrome en vrai navigateur avec données fictives et zéro trafic externe, trois vues, ouverture/fermeture au clavier, contenu échappé, mobile, filtres, recherche, analyse, qualité et export CSV. Captures inspectées dans `.local/browser/`. La commande commune lance ce test via le Node déjà disponible ; détails de dépendances dans WORKFLOW. Échec initial du test VM dû à la comparaison d'objets entre contextes corrigé ; échec réseau localhost de la sandbox résolu avec permission d'exécution, sans modifier les protections. Pas de revue indépendante ni d'audit complet lecteur d'écran. Résultat final sur le commit livré : `.local/verification.json`, à confirmer par `--verify-proof`.

**Continuité des travaux précédents** : audit APDS au lot 20 (43 scans OCR / 54 visuels entièrement parcourus), deux propositions de notices non appliquées ; première file bibliographique de dix candidats et décision humaine conservées. Empreintes des deux registres APDS et de la base/export bibliographiques vérifiées inchangées. Restent pilote PDF Zotero/accès anonyme, récits historiques de la Sangha, indicateurs d'accès et veille semestrielle ; aucune de ces tâches n'est remplacée par le lot d'interface ni marquée accomplie. Reprendre le tri proportionné D005 après ce lot, sans réinitialisation.

Prochaine étape immédiate : revue utilisateur de l'aperçu local, puis intégration de l'interface et application éventuelle de la correction Zotero comme opérations distinctes. Aucun push, fusion, publication ou téléversement dans ce lot local. Retour arrière : revert de ce commit après sauvegarde de `.local`, ou retour au worktree main préservé ; ne pas supprimer les anciens dossiers privés.

### Revue utilisateur validée et priorité PDF — 16 octobre

Le responsable a validé l'aperçu (« Ça semble ok »). Le lot 005 peut être intégré selon l'autorisation de fusion au moment opportun, après contrôle du commit final et sauvegarde Git vérifiée. État distant, SHA fusionné, tests et publication à consigner dans `.local/notice-quality-delivery.json` du worktree de ce lot ; les anciens résultats de contrôle ne remplacent pas cette preuve. La correction des auteurs est toujours une proposition locale, aucune écriture Zotero réalisée.

Prochaine priorité demandée : rendre les PDF APDS autorisés à la diffusion publique consultables depuis le site. Aujourd'hui `articleUrl()` utilise seulement le DOI ou le champ URL de la notice ; le site ne récupère pas les pièces jointes PDF Zotero. Une notice sans DOI ni URL de document renvoie donc seulement vers Zotero. Un tag d'accès ne suffit pas à rendre le fichier accessible.

Le pilote doit établir un parcours complet : PDF de diffusion identifié et conservé dans Zotero, URL de lecture publique durable (ou dépôt public complémentaire si Zotero impose une connexion), lien « Consulter le PDF » distinct de « Notice Zotero », test sans connexion et contrôle du bon fichier/version. Cette fonction et le stockage des fichiers ne sont pas livrés par le lot 005. Les six copies publiques préexistantes sont préservées ; les autres originaux ne sont pas téléversés implicitement. Audit APDS, histoire de la Sangha et veille restent suivis dans ROADMAP.

## Mode d'emploi et PDF publics — lot 008

Le mode d'emploi du commit local f04245a n'avait pas été fusionné. Il est maintenant porté sur main fb60b78 dans une branche isolée, avec les dernières fonctions de notices et d'accès PDF conservées. Onglet « Mode d'emploi », lien profond `?section=help`, ajout d'une référence, classement, veille et ouverture des PDF. Recherche, statistiques et export sont masqués dans le guide ; leur état est conservé au retour. Le guide reste lisible quand Zotero renvoie une erreur 403. [Fiche 008](tasks/008-guide-and-public-pdfs.md). La PR de ce lot doit recevoir sa revue utilisateur avant fusion ; les travaux APDS et la PR bibliographique nº 5 restent séparés.

**Six PDF APDS déjà publics contrôlés le 16 octobre, 20:47 UTC** : APDS-067, 068, 069, 070, 112 et 113. Chaque notice fournit son URL PDF publique ; six téléchargements anonymes HTTP 200 et six empreintes/tailles conformes au manifeste, y compris la révision de Yandoumbé. [Preuve publique](verification/public-plans-2026-10-16.json). La fonction « Consulter le PDF » est déjà fusionnée par la PR nº 4. Ces fichiers peuvent se télécharger au lieu de s'afficher dans un lecteur intégré. Les pièces jointes Zotero réservées aux membres ne sont pas utilisées comme seul accès public.

Aucun original, copie expurgée, manifeste ou champ Zotero modifié par ce contrôle. Il ne donne pas une autorisation nouvelle de diffusion aux autres archives. Les documents en attente d'examen dans la conversation APDS restent dans ce suivi.

Validation : 34 tests Python, syntaxe JavaScript, rendu synthétique et test navigateur (guide desktop/mobile, clavier, recherche conservée et erreur API). Captures inspectées en une passe, styles existants conservés. Auto-revue, aucun relecteur indépendant ni audit complet lecteur d'écran. La preuve finale du commit doit être vérifiée avec `tools/check.py --verify-proof`. Retour arrière par revert du lot, anciens checkouts conservés ; aucun retour arrière Zotero requis. Prochain pas : revue de l'aperçu du guide et fusion de sa PR, puis poursuite du lot APDS séparé.
