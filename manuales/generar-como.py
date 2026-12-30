#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Escribe las guías cortas «Cómo…» (como-….html) a partir de como.json.

   Se lanza desde esta carpeta:   python3 generar-como.py
   y después                      python3 generar-indice.py  (el buscador)
                                  node ../generar/generar.js  (sitemap y llms.txt)

   POR QUÉ EXISTEN (30/12/2026). Quien busca «cómo hacer un presupuesto en Bulx»
   en Google tiene que caer en una página que se llame así y lo conteste, no en
   un manual de 700 líneas. Cada una es la respuesta corta, en pasos, y lleva al
   apartado del manual donde está todo. Lo que cambie en la aplicación se cambia
   en los dos sitios: en como.json y en su apartado.
"""
import io, json, re, os
from html import escape

DOM = 'https://bulx.es/manuales/'
GUIAS = json.load(io.open('como.json', encoding='utf-8'))
POR = {g['slug']: g for g in GUIAS}
portada = io.open('index.html', encoding='utf-8').read()
VIDEOS = {v['url'].split('#video-')[1]: v
          for v in json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>', portada, re.S).group(1))['@graph'] if v['@type'] == 'VideoObject'}
ORG = {'@type': 'Organization', '@id': 'https://bulx.es/#org', 'name': 'Bulx', 'url': 'https://bulx.es/', 'logo': 'https://bulx.es/img/bulx-negro-400.png'}
PLAY = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.6v14.8a1 1 0 0 0 1.5.86l12.2-7.4a1 1 0 0 0 0-1.72L8.5 3.74A1 1 0 0 0 7 4.6z"/></svg>'

def pagina(g):
    url = DOM + g['slug'] + '.html'
    grafo = [
        {'@type': 'TechArticle', '@id': url, 'url': url, 'headline': g['titulo'], 'description': g['desc'], 'inLanguage': 'es',
         'image': 'https://bulx.es/img/og.png', 'isPartOf': {'@id': 'https://bulx.es/#web'}, 'about': {'@id': 'https://bulx.es/#app'},
         'publisher': ORG, 'author': ORG, 'breadcrumb': {'@id': url + '#miga'}},
        {'@type': 'BreadcrumbList', '@id': url + '#miga', 'itemListElement': [
            {'@type': 'ListItem', 'position': 1, 'name': 'Bulx', 'item': 'https://bulx.es/'},
            {'@type': 'ListItem', 'position': 2, 'name': 'Manuales', 'item': DOM},
            {'@type': 'ListItem', 'position': 3, 'name': g['guiaNombre'], 'item': DOM + g['guia']},
            {'@type': 'ListItem', 'position': 4, 'name': g['titulo'], 'item': url}]}]
    video = ''
    if g.get('video'):
        v = dict(VIDEOS[g['video']]); v['url'] = url; grafo.append(v)
        video = f'''
    <div class="video-guia" data-video="{g['video']}">
      <video poster="video/{g['video']}/portada.jpg" preload="none" playsinline aria-label="{escape(v['name'])}"></video>
      <button type="button" aria-label="Ver el vídeo: {escape(v['name'])}"><span>{PLAY}</span></button>
    </div>'''
    areas = []
    for x in GUIAS:
        if x['area'] == g['area']:
            aqui = ' aria-current="page"' if x is g else ''
            areas.append(f'      <li><a href="{x["slug"]}.html"{aqui}>{x["corto"]}</a></li>')
    nota = f'''
    <div class="nota">
      <span class="nota-tit">{g['nota'][0]}</span>
      <p>{g['nota'][1]}</p>
    </div>''' if g.get('nota') else ''
    pasos = '\n'.join(f'      <li>{p}</li>' for p in g['pasos'])
    otras = '\n'.join(f'      <li><a href="{o}.html">{POR[o]["titulo"]}</a></li>' for o in g['otras'])
    t, d = escape(g['titulo']), escape(g['desc'])
    return f'''<!doctype html>
<html lang="es">
<!-- Generado por generar-como.py a partir de como.json: no se edita aquí. -->
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1">
<link rel="canonical" href="{url}">
<link rel="icon" type="image/svg+xml" href="../img/bulx-favicon.svg">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Bulx">
<meta property="og:locale" content="es_ES">
<meta property="og:url" content="{url}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">
<meta property="og:image" content="{('https://bulx.es/manuales/video/' + g['video'] + '/portada.jpg') if g.get('video') else 'https://bulx.es/img/og.png'}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">{json.dumps({'@context': 'https://schema.org', '@graph': grafo}, ensure_ascii=False)}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap">
<link rel="stylesheet" href="estilo.css">
</head>
<body class="como">

<header class="barra">
  <a class="marca" href="index.html" aria-label="Manuales de Bulx"><img src="../img/bulx-negro.png" alt="Bulx" width="84" height="25"><span>Manuales</span></a>
  <div class="barra-der">
    <a class="volver" href="index.html">Todos los manuales</a>
    <button class="tema" type="button"></button>
  </div>
</header>

<div class="marco">
  <nav class="indice" aria-label="{escape(g['area'])}">
    <p class="indice-tit">{g['area']}</p>
    <ol>
{chr(10).join(areas)}
    </ol>
    <p class="indice-tit">El manual</p>
    <ol><li><a href="{g['guia']}">{g['guiaNombre']}</a></li></ol>
  </nav>

  <main class="texto">
    <h1>{g['titulo']}</h1>
    <p class="entradilla">{g['intro']}</p>{video}
    <ol class="pasos">
{pasos}
    </ol>{nota}

    <h2>También te puede servir</h2>
    <ul>
{otras}
    </ul>

    <a class="siguiente" href="{g['mas'][0]}">
      <span class="siguiente-et">Con todo el detalle</span>
      <span class="siguiente-nom">{g['guiaNombre']} · {g['mas'][1]}</span>
    </a>

    <div class="pie">
      <span>Bulx · manuales</span>
      <a href="/iniciar-sesion/">Iniciar sesión en Bulx</a>
      <a href="index.html">Todos los manuales</a>
    </div>
  </main>
</div>

<script src="manual.js"></script>{'<script src="reproductor.js"></script>' if g.get('video') else ''}
</body>
</html>
'''

for g in GUIAS:
    io.open(g['slug'] + '.html', 'w', encoding='utf-8').write(pagina(g))
sobran = [f for f in os.listdir('.') if f.startswith('como-') and f.endswith('.html') and f[:-5] not in POR]
print('  %d guías «Cómo…» escritas' % len(GUIAS) + (' · sobran: ' + ', '.join(sobran) if sobran else ''))
