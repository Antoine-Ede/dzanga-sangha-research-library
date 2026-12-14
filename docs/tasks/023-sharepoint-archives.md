# 023 — Consultation des scans réservés depuis le catalogue

## Fonds existant — 14 décembre 2026

Le responsable demande de réutiliser les fichiers en place. Le bouton général
ouvre la bibliothèque existante. Pour les liens individuels, choisir dans
Guide un index JSON privé, tableau de triplets [clé Zotero, cote APDS, chemin
relatif du PDF]. Conserver cet index avec les mêmes restrictions que les noms
des scans. Ne jamais le déposer dans Git ou Zotero public. Les deux identifiants
doivent correspondre à la notice actuelle. Le navigateur construit uniquement
des liens vers la bibliothèque configurée, avec le dossier parent pour la
prévisualisation. Retirer les liens ou recharger pour vider l’index en mémoire.
Les URL ouvertes peuvent rester dans l’historique du navigateur.

Contrôler les chemins après chaque renommage, le rejet des chemins invalides,
la suppression des liens et la prévisualisation réelle. Les droits du pilote
ne s’appliquent pas au fonds existant. Ne pas inviter de lecteurs sur cette
base. Le mode UUID documenté plus bas concerne le pilote historique.

## Livraison locale

Le responsable souhaite un fonds commun sur invitation, sans dépense supplémentaire. GitHub Pages présente les notices publiques de Zotero. SharePoint vérifie l'identité et les droits à chaque ouverture du document. La version locale doit permettre de tester le parcours avec un PDF fictif et de désactiver tous les liens en vidant la configuration. Les vues cartes, liste, tableau, les routes publiques de lecture et les statistiques d'accès restent à vérifier avec les tests du dépôt.

## Pilote institutionnel

1. Faire confirmer par le WWF le site institutionnel, la capacité disponible pour la sélection envisagée, les invitations externes et leur prise en charge sans surcoût. Garder cette confirmation et les identités dans l'espace institutionnel. En cas de refus, laisser la configuration vide. Un groupe privé Zotero peut convenir si son propriétaire dispose déjà du quota requis.
2. Le responsable et son suppléant créent une bibliothèque dédiée, avec des noms de site et de bibliothèque publiables. Examiner les droits hérités. Réserver la gestion aux responsables et la lecture aux membres du fonds commun. Utiliser le groupe de lecteurs pour attribuer et retirer l'accès. Exclure le partage anonyme et les accès généraux de l'organisation. Vérifier les droits effectifs et les liens existants avec l'administrateur WWF.
3. Déposer uniquement le PDF fictif. Dans deux profils de navigateur distincts, autoriser le lecteur A et laisser le lecteur B sans droits. A doit lire la page témoin et ne doit pas pouvoir modifier le fichier. Transmettre la même URL à B et l'ouvrir en navigation anonyme. Vérifier que le contenu est refusé dans les deux cas. Inviter B, vérifier sa lecture, puis retirer A. Recharger l'URL directe avec la session de A et vérifier que B conserve l'accès. Consigner les résultats et la date en privé. La révocation concerne les prochaines lectures en ligne.
4. Après validation du coût, des tests et de la présentation, sélectionner les copies dont la consultation est autorisée pour tous les lecteurs actuels et futurs. Conserver l'original séparément. Ajouter la première copie approuvée et vérifier son ouverture depuis sa notice avant d'élargir le fonds.

## Configuration publique

L'adresse de la vue standard copiée depuis SharePoint est aussi acceptée, avec le suffixe `/Forms/AllItems.aspx` et les espaces du nom de la bibliothèque écrits `%20`. Si l'adresse désigne une copie intégrale du fonds de travail, isoler les essais dans une bibliothèque de test avant d'inviter un lecteur. Un refus anonyme sur la vue générale ne vérifie pas les autorisations individuelles des fichiers.

Dans `reserved-archives.js`, renseigner `library` avec l'URL du dossier racine de la bibliothèque dédiée, au format `https://<tenant>.sharepoint.com/sites/<site>/<bibliotheque>`. Utiliser une adresse canonique, avec des segments neutres composés de lettres, chiffres, tirets ou soulignés. La page construit l'entrée « Archives réservées » vers la vue standard de la bibliothèque. Les autorisations sont gérées dans SharePoint.

Pour une notice et un nom de copie approuvés pour cette association publique, nommer la copie avec un UUID suivi de `.pdf` à la racine de la bibliothèque. Dans `documents`, associer la clé de la notice Zotero à cet UUID seul. La page construit l'URL de lecture avec `?web=1`. Tester cette URL exacte dans le pilote. Garder les liens d'invitation, les listes de lecteurs, les titres sensibles, les identifiants des pièces confidentielles et l'inventaire hors du dépôt. Pour une pièce sensible, ne créer aucune association publique, même avec un UUID. Les lecteurs la retrouvent après connexion via l'entrée générale.

Pour retirer un accès, modifier d'abord les droits dans SharePoint. Pour retirer un lien du site, supprimer l'association correspondante. Pour retirer toutes les entrées publiques, vider `library` et `documents`. Le catalogue fonctionne alors de manière autonome. La clé du groupe Zotero n'intervient dans aucune de ces opérations.
