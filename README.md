# SR Legal — Maquette de validation responsive

Version V5 : marine et bordeaux, six vues (accueil, droit du travail, droit commercial, séparation et médiation, tarifs, blog). L’accueil comprend la section contact.

## Publier sur GitHub et Netlify
1. Décompresser l’archive. Déposer **le contenu du dossier**, notamment `index.html`, `assets/`, `netlify.toml`, `.nojekyll` et `robots.txt`, à la racine du dépôt GitHub.
2. Relier le dépôt à Netlify, choisir la branche souhaitée et laisser la commande de build vide. Le répertoire à publier est `.` (racine du dépôt).
3. Déployer et envoyer à la cliente l’URL Netlify. Le site est statique, sans installation de dépendances.
4. Pour GitHub Pages comme alternative : publier la racine de la branche. Les chemins relatifs fonctionnent aussi sur un sous-répertoire.

Le site peut aussi être ouvert localement via `index.html` ou servi avec `python -m http.server 8000` dans ce dossier.

## Périmètre de validation
- Navigation fonctionnelle par ancres ; liens vers Steph et le divorce.
- CSS adapté aux mobiles, tablettes et ordinateurs ; accordéons au survol et au toucher.
- Le formulaire et les rendez-vous sont des simulations. Aucun message n'est envoyé. Aucun back-office CMS n'est encore connecté.
- Le portrait et les photographies sont provisoires ; les sujets de blog sont des exemples.
- Meta noindex/nofollow et robots.txt pour limiter l’indexation de cette maquette. Ces réglages ne rendent pas l’URL privée : ne pas y mettre d’informations confidentielles.
- La production finale devra faire l’objet d’une validation du contenu, des médias, des mentions légales, du formulaire et du SEO.

## Structure
- index.html : toutes les pages de démonstration et le contenu
- assets/styles.css : design V5 et responsive
- assets/app.js : menu, navigation, accordéons, animations et formulaire simulé
- assets/*.jpg : photographies embarquées
