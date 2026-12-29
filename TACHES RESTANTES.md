# Tâches restantes — Migration Frontend

## Étape 9 — Finalisation MPA

**Statut : terminée et testée.**

- [x] Supprimer frontend/spa.html.
- [x] Servir les pages dédiées et la page 404.html depuis le montage statique strict.
- [x] Préserver les réponses JSON 404 des routes API inconnues.
- [x] Alléger router.js et déléguer aux gestionnaires de pages enregistrés.
- [x] Tester la syntaxe JS, les routes HTTP/API, les pages 404 et le dispatch du routeur.
- [x] Mettre à jour RAPPORT_MIGRATION_FRONTEND.md.

## Suite suggérée

- [ ] Effectuer une validation visuelle dans un navigateur réel ou headless lorsque l’environnement le permet.
- [ ] Reprendre les tâches fonctionnelles restantes du projet, si elles ne sont pas couvertes par la migration MPA.

Les résultats détaillés et les limites des tests sont consignés dans RAPPORT_MIGRATION_FRONTEND.md.


## Étape 10 — Nettoyage et découpage modulaire du CSS

**Statut : à faire (sautée pour commencer l’étape 11).**

- [ ] Capturer les références visuelles des écrans.
- [ ] Nettoyer les copies d’overrides, variables et styles morts dans css/style.css.
- [ ] Extraire les styles de page dans css/pages et adapter les liens des documents HTML.

## Étape 11 — Passage aux ES Modules et découplage JS

**Statut : terminée et testée.**

- [x] Utiliser un point d’entrée ES module commun.
- [x] Charger dynamiquement seulement les modules de page requis par data-page.
- [x] Remplacer les scripts applicatifs classiques sur les documents MPA.
- [x] Vérifier le chargement et le rendu navigateur sur plusieurs types de pages.
- [x] Mettre à jour RAPPORT_MIGRATION_FRONTEND.md.

Les modules conservent un pont window pour les handlers inline existants ; son retrait progressif reste une suite possible.
