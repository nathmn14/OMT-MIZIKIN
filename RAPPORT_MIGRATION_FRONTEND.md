# Suivi de la migration Frontend MIZIKIN vers une MPA

Ce document est mis à jour à la fin de chaque étape. Les tests HTTP utilisent une base SQLite mémoire afin de ne pas modifier `backend/omt.db`.

## Étape 1 — Audit et état de référence

**Statut : terminé — lecture seule.**

- Cartographiés les documents, scripts, styles, routes Frontend, appels API et dépendances chargées.
- Confirmé que l’application actuelle est une SPA personnalisée : le routeur manipule `history.pushState`, les vues sont générées dans `#app`, et le serveur renvoie `index.html` pour les routes Frontend non reconnues.
- Repéré les dépendances importantes entre navigation, état conservé côté client, achat, scanner, exports et fonctions globales/`onclick`.
- Examiné les scripts de tests backend : plusieurs créent ou modifient des utilisateurs, événements et affectations. Ils ne sont pas lancés sur la base de développement pendant cette étape.
- État HTTP de référence sur serveur temporaire : `/health`, `/`, `/login`, `/events/1` et `/api/events` répondent en 200 ; l’API retourne du JSON et les routes Frontend retournent le document SPA.

## Étape 2 — Documents séparés pour l’authentification

**Statut : terminé.**

### Changements

- Ajouté `frontend/login.html` et `frontend/register.html`. Ces documents partagent le thème existant et ne chargent que les scripts de données, utilitaires, composants et authentification nécessaires à ces écrans.
- Ajouté les routes FastAPI `/login` et `/register`, qui servent leurs documents respectifs. Les routes `/api/...` gardent leur préfixe et leur comportement.
- Adapté le routeur pour effectuer un chargement de document lors d’une navigation entre les documents d’authentification et les autres routes. Les routes non migrées continuent d’utiliser l’application existante.
- Conservé le rendu des formulaires d’authentification et le style global existants ; aucun changement de règle métier n’a été apporté.

### Vérifications effectuées

- `node --check frontend/js/router.js` : réussi.
- `node --check frontend/js/pages/auth.js` : réussi.
- Test unitaire isolé du routeur : `/` → `/login`, `/login` → `/register`, `/register` → tableau de bord organisateur et `/login` → `/` : réussis.
- Tests HTTP sur serveur FastAPI temporaire : `/login` et `/register` renvoient chacun leur document distinct (200 HTML) ; les chemins de scripts requis sont présents et le script du vérificateur n’est pas chargé sur ces pages.
- Tests de non-régression HTTP : `/`, `/events/1` et `/js/db.js` restent disponibles ; `/api/events` renvoie toujours du JSON en 200 ; `/api/auth/me` reste en 401 sans authentification.
- Le serveur de test utilisait `sqlite+aiosqlite:///:memory:` et a été arrêté après vérification. Aucune requête n’a modifié la base du projet.
- Le client `TestClient` de Starlette ne peut pas être utilisé ici car `httpx2` n’est pas installé ; les vérifications ont été faites via un serveur Uvicorn temporaire et le client HTTP standard Python, sans installer de dépendance.

### Limites et suite

- La vérification navigateur visuelle et la soumission réelle des formulaires ne sont pas couvertes par ces tests HTTP ; les tests confirment le service des documents, des assets et la navigation du routeur.
- Les tests d’intégration backend existants ne sont pas exécutés ici, car ils écrivent des données dans la base et certains s’appuient sur des comptes de démonstration.
- Les autres routes Frontend restent sur le fallback SPA. La prochaine étape migrera un autre périmètre, puis répétera les contrôles de navigation, d’assets et de compatibilité API avant de continuer.

## Étape 3 — Accueil public indépendant

**Statut : terminé.**

### Changements

- Transformé `frontend/index.html` en document d’accueil public. Il charge les scripts partagés, l’authentification utilisée par la navigation et les vues publiques, sans charger les modules organisateur, admin ou vérificateur.
- Conservé l’ancien document complet sous `frontend/spa.html` et indiqué qu’il s’agit du document de compatibilité (`data-page="legacy"`).
- Changé le fallback statique FastAPI pour servir `spa.html`. Ainsi, les routes non migrées comme `/dashboard/admin` et les URL directes d’événement continuent d’obtenir tous les scripts requis.
- Ajouté au routeur une règle de frontière : depuis l’accueil MPA, les vues publiques restent dans le document courant ; l’accès aux écrans d’authentification ou aux espaces non migrés charge le document correspondant.
- Retiré du nouvel accueil le chargement de `html5-qrcode`, `html2canvas` et `html-to-image`. Le scanner est réservé à l’espace vérificateur ; aucun usage JavaScript des deux bibliothèques de capture n’a été trouvé. L’ancien document SPA les conserve jusqu’à la migration de ses pages. À cette étape, `qrcodejs` était gardé pour les billets publics ; il a été limité à la confirmation à l’étape 4.

### Vérifications effectuées

- Syntaxe vérifiée avec `node --check` pour `router.js`, `public.js` et `components.js` ; `git diff --check` ne signale pas d’erreur de whitespace.
- Test unitaire isolé du routeur : accueil vers connexion/tableau de bord (navigation document), connexion vers inscription/tableau de bord, et accueil vers détail d’événement (rendu conservé dans le document public) : réussis.
- Tests HTTP avec FastAPI et SQLite mémoire : `/` sert le nouvel accueil public ; `/login` et `/register` servent leurs documents ; `/events/1` et `/dashboard/admin` servent encore le fallback SPA complet.
- Vérifié aussi les réponses 200 et types attendus de `/css/style.css`, du logo, de `/api/events`, ainsi que le 401 de `/api/auth/me` sans jeton. Le serveur temporaire a été arrêté et la base de développement n’a pas été utilisée.

### Limites et suite

- L’accueil, l’authentification et les routes API ont été testés au niveau HTTP et routeur. Aucun test visuel piloté par navigateur n’est configuré ici.
- Les pages de paiement, confirmation, organisateur, admin et vérificateur utilisent encore le fallback SPA quand elles sont ouvertes directement. L’étape suivante peut migrer les autres espaces, avec leurs contrôles dédiés.

## Étape 4 — Détail d’événement, paiement et confirmation

**Statut : terminé.**

### Changements

- Ajouté `frontend/event.html`, `frontend/checkout.html` et `frontend/success.html`, chacun avec son entrée de page. La bibliothèque QR est chargée uniquement sur la confirmation, où les billets l’utilisent.
- Extrait les fonctions d’affichage et de téléchargement des billets de `public.js` vers `frontend/js/pages/ticket.js`. Le document de confirmation et le SPA legacy chargent ce script ; l’accueil, le détail et le paiement ne le chargent pas.
- Ajouté dans FastAPI les routes documentaires `/events/{event_id}`, `/events/{event_id}/checkout` et `/events/{event_id}/success`. Elles sont distinctes de l’API, qui reste sous `/api`.
- Le routeur sépare maintenant les documents de l’accueil, du détail, du paiement et de la confirmation. Les passages vers les pages non migrées chargent toujours le document SPA de compatibilité.
- Le parcours checkout encode le type, le prix affiché, la catégorie et la quantité dans la query string. Au chargement, le routeur récupère l’événement et reprend le prix/type depuis l’événement ou sa catégorie ; il borne aussi la quantité au stock disponible. Les changements de quantité remplacent les paramètres de l’URL sans ajouter d’entrées d’historique.
- La confirmation recharge les billets associés à l’événement ; elle n’affiche pas par erreur les billets d’un autre événement si le stockage local contient un achat précédent.

### Vérifications effectuées

- Syntaxe JavaScript contrôlée avec `node --check` pour `router.js`, `public.js` et `auth.js` ; `git diff --check` ne relève pas d’erreur de whitespace.
- Tests unitaires isolés : analyse/sérialisation des paramètres checkout, navigation entre les quatre documents publics, transitions depuis/vers les documents auth et SPA legacy, normalisation du checkout avec le prix/stock serveur, et filtrage des billets de confirmation : réussis.
- Tests HTTP FastAPI avec SQLite mémoire : les documents `/`, `/events/1`, `/events/1/checkout?...`, `/events/1/success`, `/login` et `/register` répondent en HTML avec le bon identifiant de page.
- Vérifié la séparation des scripts : l’accueil, le détail et le checkout n’incluent pas `ticket.js` ni QRCode ; la confirmation inclut les deux, et le fallback SPA garde `ticket.js` pour les routes historiques.
- Test d’intégration API en mémoire : GET des événements et de leur détail, achat fictif d’un billet via `/api/tickets/checkout`, réponse avec ticket, diminution du stock de catégorie, puis vérification que `/api/auth/me` reste en 401 sans jeton : réussis.
- Le ticket de test et le changement de stock n’existent que dans SQLite mémoire. Le serveur temporaire a été arrêté ; la base `backend/omt.db` n’a pas été utilisée.

### Limites et suite

- Aucun test navigateur visuel n’est configuré ; les transitions sont testées par routeur simulé et par réponses HTTP.
- La création/gestion d’événements, les tableaux admin, les utilisateurs et le scanner vérificateur sont encore servis par le fallback SPA. Ils restent les prochaines étapes de migration.

## Étape 5 — Tableau de bord administrateur et utilisateurs

**Statut : terminé.**

### Changements

- Ajouté `frontend/admin.html` et `frontend/admin-users.html`, avec les entrées de page correspondantes.
- Ces pages ne chargent que les utilitaires, composants, authentification et modules admin requis. La page utilisateurs charge `admin.js` et `users.js`, car ses actions de rôle, approbation et réinitialisation y sont définies.
- Ajouté les routes documentaires FastAPI `/dashboard/admin` et `/dashboard/admin/users`. Les URL API sous `/api` restent inchangées.
- Étendu les transitions du routeur pour que les espaces admin soient des documents distincts et que les passages vers les vues publiques/auth ou les espaces non migrés conservent leur bonne destination.
- Déplacé `getAbsoluteAssetUrl` dans `utils.js`, désormais partagé par l’admin, le vérificateur legacy et les composants qui affichent le logo.

### Vérifications effectuées

- `node --check` réussi sur `router.js`, `utils.js`, `admin.js` et `users.js` ; `git diff --check` sans erreur de whitespace.
- Tests unitaires du routeur : accueil → admin, dashboard admin ↔ utilisateurs, admin → organisateur legacy et admin → accueil : réussis.
- Tests HTTP avec FastAPI et SQLite mémoire : les deux documents admin sont servis avec les bons scripts ; `/dashboard/organizer` continue de servir le SPA legacy ; connexion et événement public restent servis comme avant.
- Vérification API avec le compte admin de démonstration créé dans la base mémoire : login, lectures `/api/admin/users`, `/api/tickets`, `/api/auth/me` et `/api/events` réussis. Aucune opération d’écriture métier n’a été envoyée.
- Le serveur temporaire a été arrêté ; la base du dépôt n’a pas été utilisée.

### Limites et suite

- Aucun test visuel dans un navigateur n’est configuré ici.
- L’espace organisateur et l’espace vérificateur restent à migrer. Ils continueront à fonctionner via le fallback SPA jusqu’à leurs étapes dédiées.


## ?tape 6 ? Espace organisateur

**Statut : termin?e.**

### Changements

- Ajout? trois documents MPA : `frontend/organizer.html` pour le tableau de bord, `frontend/organizer-new.html` pour cr?er/modifier un ?v?nement, et `frontend/organizer-event.html` pour g?rer un ?v?nement.
- Ajout? les routes documentaires FastAPI `/dashboard/organizer`, `/dashboard/organizer/events/new` et `/dashboard/events/{event_id}`. Elles ne changent pas les routes API sous `/api`.
- ?tendu le routeur pour reconna?tre ces documents et y naviguer. Le formulaire utilise `?event_id=...` en modification ; il r?cup?re l'?v?nement depuis l'API avant de pr?remplir le formulaire.
- Conserv? les messages de confirmation lors d'un changement de document au moyen de `sessionStorage`, notamment apr?s publication d'un ?v?nement.

### V?rifications effectu?es

- `node --check` r?ussi pour `router.js`, `organizer.js` et `public.js` ; `git diff --check` ne rel?ve pas d'erreur de whitespace.
- Tests unitaires du routeur r?ussis pour les URL de cr?ation/modification et de gestion, et pour le rejet d'un identifiant invalide.
- Tests HTTP r?ussis (200, HTML et bon `data-page`) sur le tableau organisateur, le formulaire avec et sans `event_id`, la gestion d'?v?nement, ainsi qu'un contr?le de non-r?gression sur l'admin et la page publique. `/api/events` r?pond toujours en JSON.
- Test d'int?gration en SQLite m?moire avec connexion organisateur : `/api/auth/me`, liste des ?v?nements, cr?ation, lecture d?taill?e, modification et suppression d'un ?v?nement de test r?ussis. Le serveur temporaire a ?t? arr?t? ; `backend/omt.db` n'a pas ?t? utilis?.

### Limites et suite

- Les v?rifications couvrent les routes HTTP, le contrat API et le parsing d'URL ; aucun navigateur automatis? n'est configur? pour les interactions visuelles.
- L'espace v?rificateur reste ? migrer dans une prochaine ?tape.


## ?tape 7 ? Espace v?rificateur

**Statut : termin?e.**

### Changements

- Ajout? `frontend/verifier.html`, document MPA qui ne charge que les couches partag?es, l'authentification et la page v?rificateur. La biblioth?que `html5-qrcode` est charg?e uniquement sur ce document.
- Ajout? la route documentaire FastAPI `/dashboard/verifier`, tout en gardant les API sous `/api`.
- Ajout? le document v?rificateur ? la table de navigation MPA. Le passage depuis le SPA historique ouvre son nouveau document ; en quittant l'espace, le routeur arr?te le scanner avant de naviguer.

### V?rifications effectu?es

- `node --check` r?ussi pour `router.js` et `verifier.js` ; `git diff --check` ne rel?ve pas d'erreur de whitespace.
- Test unitaire des transitions du routeur r?ussi : SPA historique vers l'espace v?rificateur, puis vers l'accueil avec arr?t de la cam?ra.
- Tests HTTP FastAPI r?ussis : `/dashboard/verifier` sert le document attendu ; les pages organisateur, admin et publique restent accessibles. V?rification des scripts : QR scanner pr?sent, modules admin/organisateur et biblioth?ques inutilis?es absents.
- Test d'int?gration sur SQLite m?moire : connexion organisateur et v?rificateur, cr?ation d'?v?nement, affectation du v?rificateur, r?cup?ration de ses ?v?nements affect?s, cr?ation et recherche d'un billet, validation du billet et rejet d'une seconde validation (400). Le serveur a ?t? arr?t? ; `backend/omt.db` n'a pas ?t? utilis?.

### Limites et suite

- Les v?rifications portent sur les routes, le routage et les contrats API ; aucun test navigateur automatis? des permissions cam?ra ou du rendu n'est disponible.
- Pendant l'essai, le backend a r?pondu aux routes de recherche et validation de billet selon leur comportement actuel. Ces routes n'exigent pas de jeton dans le code backend ; ce comportement pr?existant n'a pas ?t? modifi? dans cette migration Frontend et m?rite une revue s?par?e.
- Les principaux espaces du Frontend sont d?sormais servis comme documents d?di?s ; les routes inconnues gardent le fallback SPA de compatibilit?.


## Étape 8 — Correction des bugs fonctionnels et stabilisation MPA

**Statut : terminée.**

### Changements

- **`PageCreateEvent` (`frontend/js/pages/organizer.js`, `frontend/js/router.js`) :** supprimé la balise `<script>` embarquée dans le template HTML (qui n'était pas exécutée via `innerHTML`), copié `e.categories` pour éviter toute mutation du cache en mémoire, et déplacé l'appel à `renderCategories()` et `showImagePreview(uploadedImageUrl)` directement dans le cycle de rendu de `Router.navigate` (`case 'create-event'`).
- **Rafraîchissement Admin (`frontend/js/pages/admin.js`, `frontend/js/pages/users.js`) :** sécurisé `loadAllUsers()` et `updateUserCounts()` contre les éléments DOM absents selon la page (`admin.html` vs `admin-users.html`), et ajouté le rafraîchissement effectif de `#quick-pending-list` (`renderQuickPending`) et `#users-list-body` (`renderUsersTable`). Supprimé le double rechargement redondant dans `approveUserInTable`.
- **Menu mobile Admin (`frontend/js/components.js`) :** ajouté le bouton `Utilisateurs` dans `#mobile-menu` lorsque `user.role === 'admin'`, aligné sur la barre desktop.
- **Persistance de session Vérificateur (`frontend/js/pages/verifier.js`, `frontend/js/pages/auth.js`) :** persisté `_selectedVerifEvent` (`omt_verif_selected_event`) et l'historique de séance `OMT_STATE.scans` (`omt_verif_scans`) dans `sessionStorage` afin de survivre au rechargement (F5) ; ajouté le nettoyage lors de `changeVerifEvent()` et `logout()`.
- **Cohérence MPA Connexion / Inscription (`frontend/login.html`, `frontend/register.html`, `frontend/js/router.js`) :** attribué `data-page="login"` et `data-page="register"` respectivement, et ajouté `login` / `register` dans `dedicatedDocumentByPage` pour effectuer un vrai changement de document entre `/login` et `/register`.

### Vérifications effectuées

- `node --check` réussi sur les 11 scripts Frontend (`db.js`, `utils.js`, `components.js`, `router.js`, `auth.js`, `public.js`, `ticket.js`, `organizer.js`, `verifier.js`, `admin.js`, `users.js`).
- `git diff --check` réussi (aucune erreur d'espacement/fin de ligne).
- Suite de tests unitaires et simulation DOM Node.js réussie (`ALL_NODE_TESTS_PASSED`) couvrant :
  1. Absence de `<script>` inline dans `PageCreateEvent` et initialisation de `#categories-container` + `#preview-img` en mode édition via `Router.navigate`.
  2. Exécution sans erreur de `approveUser`, `approveUserInTable` et `changeUserRole` dans les contextes DOM de `admin.html` et `admin-users.html`.
  3. Présence du lien `Utilisateurs` dans `#mobile-menu` uniquement pour le rôle `admin`.
  4. Restauration après rechargement simulé (F5) de l'événement actif et des scans dans `verifier.js`, puis nettoyage via `changeVerifEvent()` et `logout()`.
  5. Transitions MPA `window.location.assign` entre `/login` et `/register`.
- Tests HTTP et API FastAPI avec SQLite en mémoire (`sqlite+aiosqlite:///:memory:`, `backend/omt.db` non modifiée, serveur arrêté après test) réussis (`ALL_HTTP_AND_API_TESTS_PASSED`) : vérification 200 HTML et `data-page` sur les 13 routes documentaires (`/` à `/dashboard/verifier`, incluant `/login`, `/register`, `?event_id=1`), `/api/events`, `/api/auth/login`, `/api/admin/users` (200 avec jeton admin) et `/api/auth/me` (401 sans jeton).

### Limites et suite

- Playwright n'étant pas installé dans l'environnement Python local, le rendu visuel réel et les interactions caméra navigateur n'ont pas été pilotés par navigateur headless (tests effectués via simulation DOM Node.js et requêtes HTTP/API réelles).
- **Prochaine étape recommandée (Étape 9) :** supprimer `frontend/spa.html` et remplacer `SPAStaticFiles` dans `backend/app/main.py` par un service statique strict + page `404.html`, puis alléger `router.js`.


## Étape 9 — Suppression du fallback SPA et finalisation du routage MPA

**Statut : terminée.**

### Analyse et changements

- Retiré frontend/spa.html : les pages migrées sont désormais servies comme documents dédiés.
- Remplacé l’ancien mécanisme SPAStaticFiles par StaticFiles(directory=frontend_dir, html=True) dans backend/app/main.py. Les fichiers absents produisent une 404 HTML à partir de frontend/404.html ; ils ne retombent plus sur l’application SPA.
- Conservé un gestionnaire /api/{full_path:path} avant le montage statique : une URL API inconnue retourne une 404 JSON sans être transformée en page HTML.
- Allégé frontend/js/router.js : il analyse et construit les URL, gère l’historique et délègue le rendu aux gestionnaires enregistrés dans window.OMT_PAGE_HANDLERS. Les pages publiques et de succès ont été raccordées au registre ; les gestionnaires existants des autres espaces sont conservés.
- Gardé l’arrêt du scanner lors de la sortie de l’espace vérificateur ainsi que la persistance des notifications lors d’un changement de document.

### Vérifications effectuées

- node --check réussi sur les 11 fichiers JavaScript de frontend/js.
- Contrôles de cohérence réussis : présence des gestionnaires de pages publiques et de succès, dispatcher du routeur, page 404.html ; absence de SPAStaticFiles et de spa.html.
- git diff --check réussi.
- Tests HTTP d’intégration réussis avec base SQLite en mémoire : les 12 routes documentaires testées renvoient 200 avec leur bon data-page ; une route inconnue renvoie la page 404 HTML avec le statut 404 ; une route /api inconnue renvoie le JSON {"detail":"Not Found"} avec le statut 404 ; /api/events et /health répondent correctement. La base persistante backend/omt.db n’a pas été utilisée.
- Tests Node de routage et de gestionnaires réussis : correspondance des routes, transitions MPA, enregistrement et dispatch des 13 gestionnaires, arrêt du scanner, validation du panier selon le stock retourné par l’API et filtrage des billets par événement.

### Limites

- Le serveur a été lancé pour les essais avec un shim d’import temporaire qui charge les modules Python de repli livrés avec SQLAlchemy. Dans cet environnement Windows, la politique d’exécution bloque l’extension native SQLAlchemy _cyext ; ce blocage concerne l’environnement de test, pas une modification apportée au projet. Aucun shim ni changement d’environnement n’a été conservé.
- Aucun navigateur headless n’est configuré ; les tests couvrent les routes HTTP/API et le comportement du routeur, mais pas un parcours visuel complet avec navigateur.
- Pour lancer Uvicorn depuis le dossier backend, la cible d’import est app.main:app. Depuis la racine du dépôt, elle est backend.app.main:app. Ne pas ajouter de barre oblique inversée finale à la commande PowerShell.

**Étape 9 achevée.** La suite peut se concentrer sur une validation navigateur visuelle et sur les éventuelles tâches fonctionnelles restantes hors migration MPA.


## Étape 11 — Passage aux ES Modules et découplage JS

**Statut : terminée.**

### Changements

- Ajouté frontend/js/main.js comme point d’entrée ES module. Les pages applicatives chargent maintenant une seule balise locale de type module.
- Remplacé les anciennes balises de scripts locaux dans les 12 documents applicatifs. Les scripts tiers restent uniquement sur les pages qui en ont besoin : QRCode sur la page de billets et html5-qrcode sur le vérificateur.
- Le point d’entrée charge les couches partagées, puis importe dynamiquement les modules de page requis d’après data-page. Les pages publiques n’importent plus les modules d’administration, organisateur, billets ou vérificateur.
- Converti le routeur en module et déplacé son démarrage après l’enregistrement des gestionnaires de page, ce qui garantit que le gestionnaire correspondant est prêt avant le premier rendu.
- Ajouté un pont explicite vers window pour les actions inline déjà présentes dans les gabarits et les appels inter-modules existants. Il maintient les interactions actuelles pendant que les handlers HTML pourront être migrés vers des listeners dans une tâche dédiée.
- Le backend et les URL/structures de l’API ne sont pas modifiés par cette étape.

### Vérifications

- Syntaxe ESM validée avec node --experimental-default-type=module --check sur les 12 scripts JavaScript.
- Contrôle des 12 documents applicatifs : chacun charge une seule fois js/main.js en type module ; aucun ne charge encore les scripts applicatifs séparés en mode classique. La page 404 reste sans chargement JS.
- Test navigateur réel Edge headless, piloté par CDP avec serveur statique et API simulée : rendu confirmé sur l’accueil, la connexion, l’administration des utilisateurs, le vérificateur et la page de billets. Les gestionnaires attendus ont été observés sur chaque document.
- git diff --check réussi.

### Limites et suite

- Le test navigateur utilise des réponses API simulées afin d’isoler le chargement des modules ; une session de bout en bout avec le backend n’a pas été relancée dans cette étape.
- Le pont window reste nécessaire aux attributs onclick/onsubmit/onchange générés dans les vues. Le retrait progressif de ces handlers inline est une suite possible pour rendre les imports de chaque module entièrement explicites.
- L’étape 10 (nettoyage et découpage CSS) reste à faire ; elle a été sautée pour passer directement à cette étape 11.
