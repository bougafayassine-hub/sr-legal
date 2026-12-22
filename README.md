# SR Legal — Maquette de validation responsive

Version V6 : marine et bordeaux, bilingue français / anglais. Sept vues par langue : accueil, droit du travail, droit commercial, séparation et médiation, tarifs, blog, contact.

## Publier sur GitHub et Netlify
1. Déposer à la racine du dépôt GitHub : `index.html`, `en/`, `assets/`, `netlify.toml` et `robots.txt`.
2. Relier le dépôt à Netlify, choisir la branche souhaitée et laisser la commande de build vide. Le répertoire à publier est `.` (racine du dépôt).
3. Déployer et envoyer à la cliente l’URL Netlify. Le site est statique, sans dépendances à installer.

Pour tester en local : `python -m http.server 8000` dans ce dossier, puis ouvrir `http://localhost:8000/` (FR) ou `http://localhost:8000/en/` (EN). Les formulaires ne peuvent pas envoyer de messages en local : seul Netlify les traite.

## Formulaires (Netlify Forms)
Quatre formulaires sont branchés sur Netlify Forms :

| Formulaire Netlify | Emplacement |
| --- | --- |
| `contact-accueil-fr` | Accueil FR, bas de page |
| `contact-page-fr` | Page Contact FR |
| `contact-home-en` | Accueil EN, bas de page |
| `contact-page-en` | Page Contact EN |

Les champs portent les mêmes noms partout (`nom`, `email`, `telephone`, `sujet`, `message`) et le sujet est toujours transmis en français. Un champ piège (`bot-field`) filtre les robots.

À faire une fois dans l’interface Netlify, sinon aucun message n’arrive :
1. **Activer la détection des formulaires** : *Project configuration › Forms › Enable form detection*, puis redéployer le site.
2. **Vérifier** que les quatre formulaires apparaissent dans l’onglet *Forms*.
3. **Ajouter la notification par e-mail** : *Project configuration › Notifications › Emails and webhooks › Form submission notifications › Add notification › Email notification*, choisir *Any form* et saisir l’adresse de réception.
4. **Tester** chaque formulaire une fois depuis l’URL Netlify, puis vérifier la boîte de réception et les spams. Les envois que Netlify classe comme spam restent visibles dans l’onglet *Forms*.

## Langues
- Le français est à la racine, l’anglais dans `en/`. Le sélecteur FR / EN (sans drapeau) se trouve dans la navigation, entre Blog et Contact.
- Le sélecteur ouvre la même page dans l’autre langue grâce aux attributs `data-alt` de chaque vue.
- Toute modification de contenu doit être reportée dans les deux fichiers.

## Périmètre de validation
- Navigation par ancres ; liens vers Steph et le divorce et vers Instagram (@steph_et_le_divorce).
- Page contact : adresse (Avenue Louise 367, 1050 Bruxelles), plan Google Maps intégré et formulaire.
- CSS adapté aux mobiles, tablettes et ordinateurs ; accordéons au survol et au toucher.
- Le portrait et les photographies sont provisoires ; les sujets de blog sont des exemples.
- Meta noindex/nofollow et robots.txt pour limiter l’indexation de cette maquette. Ces réglages ne rendent pas l’URL privée.
- Avant la mise en production : mentions légales, politique de confidentialité (formulaires et Google Maps) et SEO restent à valider.

## Structure
- `index.html` : version française
- `en/index.html` : version anglaise
- `assets/styles.css` : design et responsive
- `assets/app.js` : menu, navigation, langues, accordéons, animations et envoi des formulaires
- `assets/*.jpg` : photographies embarquées
