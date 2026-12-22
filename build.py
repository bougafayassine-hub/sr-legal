#!/usr/bin/env python3
"""Builds the static SR Legal site into dist/: one real URL per page, per language.

Sources: src/fr.html and src/en.html (all views of one language in one file).
Netlify runs this script on every deploy (see netlify.toml). Local preview:
    python3 build.py && python3 -m http.server -d dist 8000

Indexing: the site is indexable only on the production deploy of a custom domain
(not *.netlify.app). Set SITE_INDEXABLE=true or false in Netlify to force it.
"""
import html
import json
import os
import re
import shutil
from datetime import date
from pathlib import Path

ROOT = Path(__file__).parent
DIST = ROOT / 'dist'
SITE_URL = (os.environ.get('URL') or 'https://sr-legal.netlify.app').rstrip('/')
_forced = os.environ.get('SITE_INDEXABLE', '').strip().lower()
if _forced in ('true', '1', 'yes'):
    INDEXABLE = True
elif _forced in ('false', '0', 'no'):
    INDEXABLE = False
else:
    INDEXABLE = os.environ.get('CONTEXT') == 'production' and not SITE_URL.endswith('.netlify.app')

INSTAGRAM = 'https://www.instagram.com/steph_et_le_divorce/'

# view id in the source -> (URL path, <title>, meta description)
PAGES = {
    'fr': {
        'accueil': ('/', 'Stéphanie Remy – Avocate et médiatrice agréée à Bruxelles | SR Legal',
                    'SR Legal, cabinet de Stéphanie Remy, avocate et médiatrice agréée à Bruxelles : droit du travail, droit commercial, séparation, divorce et médiation. Honoraires transparents.'),
        'travail': ('/droit-du-travail/', 'Avocate en droit du travail à Bruxelles | SR Legal',
                    'Licenciement, discrimination, conflit au travail : Stéphanie Remy conseille travailleurs et employeurs à Bruxelles, comme avocate ou médiatrice agréée en matière sociale.'),
        'commercial': ('/droit-commercial/', 'Avocate en droit commercial à Bruxelles | SR Legal',
                       'Contrats commerciaux, conditions générales, litiges, documents rédigés par l’IA, médiation commerciale et Legal Interim Management pour indépendants et entreprises à Bruxelles.'),
        'famille': ('/separation-divorce-mediation/', 'Séparation, divorce et médiation familiale à Bruxelles | SR Legal',
                    'Conseil juridique individuel et médiation familiale agréée à Bruxelles : hébergement des enfants, contributions alimentaires, accord de séparation.'),
        'tarifs': ('/tarifs/', 'Tarifs et honoraires d’avocate à Bruxelles | SR Legal',
                   'Forfaits, devis préalable et tarifs horaires transparents : 120 € HTVA de l’heure pour les particuliers, 150 € HTVA pour les entreprises et indépendants.'),
        'blog': ('/blog/', 'Blog juridique : travail, contrats, séparation | SR Legal',
                 'Des éclairages pour mieux comprendre vos droits : droit du travail, contrats, séparation et médiation, par Stéphanie Remy, avocate à Bruxelles.'),
        'contact': ('/contact/', 'Contact – Avenue Louise 367, 1050 Bruxelles | SR Legal',
                    'Prenez rendez-vous avec Stéphanie Remy, avocate et médiatrice agréée : SR Legal, Avenue Louise 367, 1050 Bruxelles. Formulaire de contact et plan d’accès.'),
    },
    'en': {
        'home': ('/en/', 'Stéphanie Remy – Lawyer and accredited mediator in Brussels | SR Legal',
                 'SR Legal, the practice of Stéphanie Remy, lawyer and accredited mediator in Brussels: employment law, commercial law, separation, divorce and mediation. Transparent fees.'),
        'employment-law': ('/en/employment-law/', 'Employment lawyer in Brussels | SR Legal',
                           'Dismissal, discrimination, workplace conflict: Stéphanie Remy advises employees and employers in Brussels, as a lawyer or as an accredited workplace mediator.'),
        'commercial-law': ('/en/commercial-law/', 'Commercial lawyer in Brussels | SR Legal',
                           'Commercial contracts, terms and conditions, disputes, AI-drafted documents, commercial mediation and Legal Interim Management for businesses in Brussels.'),
        'separation-divorce': ('/en/separation-divorce-mediation/', 'Separation, divorce and family mediation in Brussels | SR Legal',
                               'Individual legal advice and accredited family mediation in Brussels: children’s living arrangements, maintenance payments, separation agreements.'),
        'fees': ('/en/fees/', 'Lawyer’s fees in Brussels | SR Legal',
                 'Fixed fees, prior quotes and transparent hourly rates: €120 excl. VAT per hour for individuals, €150 excl. VAT for businesses and the self-employed.'),
        'blog': ('/en/blog/', 'Legal blog: employment, contracts, separation | SR Legal',
                 'Insights to help you understand your rights: employment law, contracts, separation and mediation, by Stéphanie Remy, lawyer in Brussels.'),
        'contact': ('/en/contact/', 'Contact – Avenue Louise 367, 1050 Brussels | SR Legal',
                    'Book an appointment with Stéphanie Remy, lawyer and accredited mediator: SR Legal, Avenue Louise 367, 1050 Brussels. Contact form and directions.'),
    },
}
OTHER = {'fr': 'en', 'en': 'fr'}
LOCALE = {'fr': 'fr_BE', 'en': 'en_GB'}

MAIN_RE = re.compile(r'<main\b[^>]*\bid="([^"]+)"[^>]*>.*?</main>', re.S)


def attr(value):
    return html.escape(value, quote=True)


def absolute(path):
    return SITE_URL + path


def structured_data(lang):
    data = {
        '@context': 'https://schema.org',
        '@type': 'LegalService',
        'name': 'SR Legal',
        'url': absolute(PAGES[lang][next(iter(PAGES[lang]))][0]),
        'image': absolute('/assets/architecture.jpg'),
        'description': PAGES[lang][next(iter(PAGES[lang]))][2],
        'address': {'@type': 'PostalAddress', 'streetAddress': 'Avenue Louise 367', 'postalCode': '1050',
                    'addressLocality': 'Bruxelles' if lang == 'fr' else 'Brussels', 'addressCountry': 'BE'},
        'areaServed': 'Bruxelles' if lang == 'fr' else 'Brussels',
        'knowsLanguage': ['fr', 'en'],
        'founder': {'@type': 'Person', 'name': 'Stéphanie Remy',
                    'jobTitle': 'Avocate et médiatrice agréée' if lang == 'fr' else 'Lawyer and accredited mediator'},
        'sameAs': [INSTAGRAM],
    }
    return '<script type="application/ld+json">' + json.dumps(data, ensure_ascii=False) + '</script>'


def head_tags(lang, view_id, alt_id):
    path, title, desc = PAGES[lang][view_id]
    alt_path = PAGES[OTHER[lang]][alt_id][0]
    fr_path, en_path = (path, alt_path) if lang == 'fr' else (alt_path, path)
    robots = 'index,follow' if INDEXABLE else 'noindex,nofollow'
    tags = [
        f'<title>{html.escape(title)}</title>',
        f'<meta name="description" content="{attr(desc)}">',
        f'<meta name="robots" content="{robots}">',
        f'<link rel="canonical" href="{absolute(path)}">',
        f'<link rel="alternate" hreflang="fr" href="{absolute(fr_path)}">',
        f'<link rel="alternate" hreflang="en" href="{absolute(en_path)}">',
        f'<link rel="alternate" hreflang="x-default" href="{absolute(fr_path)}">',
        '<meta property="og:type" content="website">',
        '<meta property="og:site_name" content="SR Legal">',
        f'<meta property="og:title" content="{attr(title)}">',
        f'<meta property="og:description" content="{attr(desc)}">',
        f'<meta property="og:url" content="{absolute(path)}">',
        f'<meta property="og:image" content="{absolute("/assets/architecture.jpg")}">',
        f'<meta property="og:locale" content="{LOCALE[lang]}">',
        f'<meta property="og:locale:alternate" content="{LOCALE[OTHER[lang]]}">',
        '<meta name="twitter:card" content="summary_large_image">',
    ]
    if view_id in ('accueil', 'home', 'contact'):
        tags.append(structured_data(lang))
    return ''.join(tags)


def lang_switch(lang, current_path, alt_path):
    fr, en = ('Français', 'English')
    if lang == 'fr':
        return (f'<div class="lang-switch" role="group" aria-label="Langue du site">'
                f'<a class="is-current" href="{current_path}" hreflang="fr" lang="fr" aria-current="true" title="{fr}">FR</a>'
                f'<span aria-hidden="true">/</span>'
                f'<a href="{alt_path}" data-base="{alt_path}" hreflang="en" lang="en" title="{en}">EN</a></div>')
    return (f'<div class="lang-switch" role="group" aria-label="Site language">'
            f'<a href="{alt_path}" data-base="{alt_path}" hreflang="fr" lang="fr" title="{fr}">FR</a>'
            f'<span aria-hidden="true">/</span>'
            f'<a class="is-current" href="{current_path}" hreflang="en" lang="en" aria-current="true" title="{en}">EN</a></div>')


def render(lang, source, view_id, main_html, home_id, home_sections):
    prefix = source[:source.index('<main')]
    suffix = source[source.rindex('</main>') + len('</main>'):]
    path = PAGES[lang][view_id][0]
    alt_id = re.search(r'data-alt="([^"]+)"', main_html.split('>', 1)[0]).group(1)
    alt_path = PAGES[OTHER[lang]][alt_id][0]
    main_html = main_html.replace(' hidden=""', '', 1)
    page = prefix + main_html + suffix

    def link(m):
        target = m.group(1)
        if target in PAGES[lang]:
            return f'href="{PAGES[lang][target][0]}"'
        if target in home_sections:
            return f'href="#{target}"' if view_id == home_id else f'href="{PAGES[lang][home_id][0]}#{target}"'
        return m.group(0)

    page = re.sub(r'href="#([^"]*)"', link, page)
    page = re.sub(r'(href|src)="(?:\.\./)?assets/', r'\1="/assets/', page)
    page = re.sub(r'<div class="lang-switch".*?</div>', lang_switch(lang, path, alt_path), page, count=1, flags=re.S)
    page = re.sub(r'<title>.*?</title>', lambda _: head_tags(lang, view_id, alt_id), page, count=1, flags=re.S)
    page = re.sub(r'<meta content="[^"]*" name="robots">', '', page, count=1)
    # Current page in the main navigation
    nav_start = page.index('<nav')
    nav_end = page.index('</nav>', nav_start)
    nav = page[nav_start:nav_end].replace(f'<a href="{path}">', f'<a href="{path}" aria-current="page">')
    page = page[:nav_start] + nav + page[nav_end:]
    if view_id == home_id:
        # Old one-page links such as /#travail are sent to their new address
        legacy = {vid: PAGES[lang][vid][0] for vid in PAGES[lang] if vid != home_id}
        page = page.replace('<body>', f"<body data-legacy='{attr(json.dumps(legacy))}'>", 1)
    return path, page


def write(path, content):
    target = DIST / path.lstrip('/') / 'index.html' if path.endswith('/') else DIST / path.lstrip('/')
    target.parent.mkdir(parents=True, exist_ok=True)
    target.write_text(content, encoding='utf-8')


def build():
    if DIST.exists():
        shutil.rmtree(DIST)
    shutil.copytree(ROOT / 'assets', DIST / 'assets')
    built = {}
    for lang in ('fr', 'en'):
        source = (ROOT / 'src' / f'{lang}.html').read_text(encoding='utf-8')
        mains = {m.group(1): m.group(0) for m in MAIN_RE.finditer(source)}
        home_id = next(iter(mains))
        assert set(mains) == set(PAGES[lang]), (lang, set(mains) ^ set(PAGES[lang]))
        home_sections = set(re.findall(r'<section\b[^>]*\bid="([^"]+)"', mains[home_id]))
        for view_id, main_html in mains.items():
            path, page = render(lang, source, view_id, main_html, home_id, home_sections)
            write(path, page)
            alt_id = re.search(r'data-alt="([^"]+)"', main_html.split('>', 1)[0]).group(1)
            built[(lang, view_id)] = (path, PAGES[OTHER[lang]][alt_id][0])
        if lang == 'fr':
            fr_source, fr_home, fr_sections = source, home_id, home_sections

    # 404 page, served by Netlify for unknown URLs
    not_found = ('<main class="view" id="introuvable" data-alt="home"><section class="wrap blogpage">'
                 '<span class="label">Erreur 404 · Error 404</span><h1>Page<br>introuvable.</h1>'
                 '<p>La page demandée n’existe pas ou a été déplacée. The page you are looking for does not exist or has moved.</p>'
                 '<div class="actions"><a class="button" href="/">Retour à l’accueil</a>'
                 '<a class="button outline" href="/en/">English version</a></div></section></main>')
    PAGES['fr']['introuvable'] = ('/404.html', 'Page introuvable | SR Legal', 'Page introuvable.')
    _, page = render('fr', fr_source, 'introuvable', not_found, fr_home, fr_sections)
    del PAGES['fr']['introuvable']
    page = re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex">', page)
    page = re.sub(r'<link rel="(canonical|alternate)"[^>]*>', '', page)
    write('/404.html', page)

    today = date.today().isoformat()
    urls = []
    for (lang, view_id), (path, en_path) in built.items():
        if lang != 'fr':
            continue
        for loc in (path, en_path):
            urls.append(f'<url><loc>{absolute(loc)}</loc><lastmod>{today}</lastmod>'
                        f'<xhtml:link rel="alternate" hreflang="fr" href="{absolute(path)}"/>'
                        f'<xhtml:link rel="alternate" hreflang="en" href="{absolute(en_path)}"/></url>')
    (DIST / 'sitemap.xml').write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" '
        'xmlns:xhtml="http://www.w3.org/1999/xhtml">\n' + '\n'.join(urls) + '\n</urlset>\n', encoding='utf-8')
    if INDEXABLE:
        robots = f'User-agent: *\nAllow: /\n\nSitemap: {absolute("/sitemap.xml")}\n'
        headers = '/*\n  X-Content-Type-Options: nosniff\n'
    else:
        robots = 'User-agent: *\nDisallow: /\n'
        headers = '/*\n  X-Robots-Tag: noindex, nofollow\n  X-Content-Type-Options: nosniff\n'
    (DIST / 'robots.txt').write_text(robots, encoding='utf-8')
    (DIST / '_headers').write_text(headers, encoding='utf-8')
    print(f'Built {len(built)} pages + 404 into dist/ for {SITE_URL} (indexable: {INDEXABLE})')


if __name__ == '__main__':
    build()
