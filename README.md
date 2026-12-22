# SR Legal — Maquette de validation responsive

Version V6 : marine et bordeaux, bilingue français / anglais. Sept pages par langue : accueil, droit du travail, droit commercial, séparation et médiation, tarifs, blog, contact.

## Publier sur GitHub et Netlify
1. Relier le dépôt à Netlify. `netlify.toml` lance `python3 build.py` et publie le dossier `dist/` : rien à régler.
2. Chaque push sur la branche publiée redéploie le site.

Pour tester en local : `python3 build.py && python3 -m http.server -d dist 8000`, puis ouvrir `http://localhost:8000/`. Les formulaires ne peuvent pas envoyer de messages en local : seul Netlify les traite.

## URL et SEO
Chaque page a sa propre adresse, son titre, sa meta description, une URL canonique, les liens hreflang FR/EN, les balises Open Graph et, sur l’accueil et la page contact, des données structurées `LegalService`.

| Français | Anglais |
| --- | --- |
| `/` | `/en/` |
| `/droit-du-travail/` | `/en/employment-law/` |
| `/droit-commercial/` | `/en/commercial-law/` |
| `/separation-divorce-mediation/` | `/en/separation-divorce-mediation/` |
| `/tarifs/` | `/en/fees/` |
| `/blog/` | `/en/blog/` |
| `/contact/` | `/en/contact/` |

Les anciens liens (`/#travail`, etc.) redirigent vers la nouvelle adresse. Le build génère aussi `sitemap.xml`, `robots.txt` et une page 404.

**Indexation Google.** Tant que le site est sur une adresse `*.netlify.app`, il reste en `noindex` (maquette). Dès qu’un nom de domaine personnalisé est branché sur Netlify, le déploiement de production devient indexable automatiquement, avec le sitemap déclaré dans `robots.txt`. Pour forcer l’un ou l’autre : variable d’environnement Netlify `SITE_INDEXABLE` = `true` ou `false`. Titres et descriptions se modifient en haut de `build.py`.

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
- Le contenu se modifie dans `src/fr.html` et `src/en.html` (toutes les pages d’une langue dans un fichier). Le sélecteur FR / EN (sans drapeau) se trouve dans la navigation, entre Blog et Contact.
- Le sélecteur ouvre la même page dans l’autre langue ; la correspondance passe par l’attribut `data-alt` de chaque vue.
- Toute modification de contenu doit être reportée dans les deux fichiers.

## Périmètre de validation
- Navigation par ancres ; liens vers Steph et le divorce et vers Instagram (@steph_et_le_divorce).
- Page contact : adresse (Avenue Louise 367, 1050 Bruxelles), plan Google Maps intégré et formulaire.
- CSS adapté aux mobiles, tablettes et ordinateurs ; accordéons au survol et au toucher.
- Le portrait et les photographies sont provisoires ; les sujets de blog sont des exemples.
- Avant la mise en production : mentions légales, politique de confidentialité (formulaires et Google Maps) et SEO restent à valider.

## Structure
- `src/fr.html`, `src/en.html` : contenu des pages, par langue
- `build.py` : génère le site dans `dist/` (une URL par page, SEO, sitemap, robots, 404)
- `assets/styles.css` : design et responsive
- `assets/app.js` : menu, langues, accordéons, animations et envoi des formulaires
- `assets/*.jpg` : photographies embarquées
