/* bulx.es · la página de iniciar sesión, en tres idiomas (30/12/2026).

   Xavi: «si alguien busca iniciar sesión Bulx, que le salga la página». Hasta
   hoy la puerta era /entrar.html, con noindex y prohibida en robots.txt: un
   buscador no podía enseñarla. Ahora es /iniciar-sesion/ (/en/log-in/ y
   /de/anmelden/), con su título, y /entrar.html se queda solo para mandar allí
   a quien tenga guardada la dirección vieja.

   Lo que hace es lo mismo: pregunta el correo de trabajo, le pregunta a
   cuenta.bulx.es de qué casa es (/api/casa) y lleva a su Bulx. La casa se
   recuerda en ese navegador. Aquí no va escrito el nombre de ninguna. */
const RUTAS_ENTRAR = { es: '/iniciar-sesion/', en: '/en/log-in/', de: '/de/anmelden/' };
const M = '/manuales/';
const E = {
  es: {
    titulo: 'Iniciar sesión en Bulx', desc: 'Inicie sesión en Bulx con su correo de trabajo y le llevamos al de su productora. Con ayuda si no recuerda la contraseña o no le llega el código.',
    miga: 'Iniciar sesión', h1: 'Iniciar sesión <span class="gris">en Bulx.</span>', sub: 'Escriba su correo de trabajo y le llevamos al Bulx de su productora.',
    correo: 'Correo de trabajo', pista: 'nombre@suproductora.com', seguir: 'Continuar', sin: '¿Su productora aún no tiene Bulx?', crear: 'Crear una cuenta', demo: 'solicitar una demo', o: 'o',
    entrando: 'Entrando en', vuelta: 'Es la productora con la que entró la última vez desde este navegador.', ahora: 'Entrar ahora', otra: '¿Otra productora?',
    ayuda: '¿No puede entrar?', dudas: [
      ['No recuerdo la contraseña', 'En la pantalla de su productora, pulse «¿Has olvidado la contraseña?» y le llega un correo para cambiarla.', M + 'como-recuperar-la-contrasena.html', 'Cómo recuperarla'],
      ['No me llega el código de 6 cifras', 'Le llega por correo y caduca a los 10 minutos. Mire el correo no deseado o pida otro.', M + 'codigo-de-6-cifras.html', 'De dónde sale el código'],
      ['Quiero entrar con Google o Apple', 'Se puede, después de vincular la cuenta una sola vez desde Bulx.', M + 'como-entrar-con-google-o-apple.html', 'Cómo se vincula'],
      ['Uso el iPhone o el iPad', 'La app está en el App Store y se entra con el mismo usuario.', M + 'como-usar-bulx-en-el-iphone.html', 'Bulx en el iPhone'],
    ],
    js: { buscando: 'Buscando…', malo: 'Escriba un correo válido.', preparando: 'Su Bulx todavía se está preparando. Le avisaremos por correo.', nadie: 'Ese correo no está en ninguna productora.', crear: 'Crear una cuenta', muchos: 'Demasiados intentos. Pruebe de nuevo en unos minutos.', fallo: 'No se ha podido comprobar. Pruebe de nuevo.', red: 'No se ha podido comprobar. Revise su conexión.' },
  },
  en: {
    titulo: 'Log in to Bulx', desc: 'Log in to Bulx with your work email and we take you to your company’s Bulx. With help if you forgot your password or the code does not arrive.',
    miga: 'Log in', h1: 'Log in <span class="gris">to Bulx.</span>', sub: 'Enter your work email and we take you to your production company’s Bulx.',
    correo: 'Work email', pista: 'name@yourcompany.com', seguir: 'Continue', sin: 'Your company does not have Bulx yet?', crear: 'Create an account', demo: 'request a demo', o: 'or',
    entrando: 'Opening', vuelta: 'This is the company you last used in this browser.', ahora: 'Open now', otra: 'Another company?',
    ayuda: 'Can’t log in?', dudas: [
      ['I forgot my password', 'On your company’s screen, choose the forgotten password link and you get an email to change it.', M + 'como-recuperar-la-contrasena.html', 'How to reset it (in Spanish)'],
      ['The 6-digit code does not arrive', 'It arrives by email and expires after 10 minutes. Check your spam folder or ask for another one.', M + 'codigo-de-6-cifras.html', 'About the code (in Spanish)'],
      ['I want to use Google or Apple', 'You can, once you have linked that account from inside Bulx.', M + 'como-entrar-con-google-o-apple.html', 'How to link it (in Spanish)'],
      ['I use an iPhone or iPad', 'The app is on the App Store and uses the same username.', M + 'como-usar-bulx-en-el-iphone.html', 'Bulx on iPhone (in Spanish)'],
    ],
    js: { buscando: 'Searching…', malo: 'Enter a valid email.', preparando: 'Your Bulx is still being prepared. We will email you.', nadie: 'That email does not belong to any company.', crear: 'Create an account', muchos: 'Too many attempts. Try again in a few minutes.', fallo: 'We could not check it. Try again.', red: 'We could not check it. Check your connection.' },
  },
  de: {
    titulo: 'Bei Bulx anmelden', desc: 'Melden Sie sich mit Ihrer geschäftlichen E-Mail bei Bulx an. Mit Hilfe, wenn Sie das Passwort vergessen haben oder der Code nicht ankommt.',
    miga: 'Anmelden', h1: 'Anmelden <span class="gris">bei Bulx.</span>', sub: 'Geben Sie Ihre geschäftliche E-Mail ein, wir bringen Sie zum Bulx Ihrer Produktionsfirma.',
    correo: 'Geschäftliche E-Mail', pista: 'name@ihrefirma.de', seguir: 'Weiter', sin: 'Ihre Firma hat noch kein Bulx?', crear: 'Konto erstellen', demo: 'Demo anfragen', o: 'oder',
    entrando: 'Öffnen:', vuelta: 'Das ist die Firma, die Sie zuletzt in diesem Browser verwendet haben.', ahora: 'Jetzt öffnen', otra: 'Andere Firma?',
    ayuda: 'Anmeldung klappt nicht?', dudas: [
      ['Passwort vergessen', 'Wählen Sie auf der Anmeldeseite Ihrer Firma den Link für ein vergessenes Passwort; Sie erhalten eine E-Mail.', M + 'como-recuperar-la-contrasena.html', 'So geht es (auf Spanisch)'],
      ['Der 6-stellige Code kommt nicht an', 'Er kommt per E-Mail und gilt 10 Minuten. Prüfen Sie den Spam-Ordner oder fordern Sie einen neuen an.', M + 'codigo-de-6-cifras.html', 'Über den Code (auf Spanisch)'],
      ['Mit Google oder Apple anmelden', 'Das geht, sobald Sie das Konto einmal in Bulx verknüpft haben.', M + 'como-entrar-con-google-o-apple.html', 'Konto verknüpfen (auf Spanisch)'],
      ['Auf dem iPhone oder iPad', 'Die App gibt es im App Store, mit demselben Benutzer.', M + 'como-usar-bulx-en-el-iphone.html', 'Bulx auf dem iPhone (auf Spanisch)'],
    ],
    js: { buscando: 'Suche…', malo: 'Geben Sie eine gültige E-Mail ein.', preparando: 'Ihr Bulx wird noch vorbereitet. Wir melden uns per E-Mail.', nadie: 'Diese E-Mail gehört zu keiner Firma.', crear: 'Konto erstellen', muchos: 'Zu viele Versuche. Versuchen Sie es in einigen Minuten erneut.', fallo: 'Prüfung nicht möglich. Versuchen Sie es erneut.', red: 'Prüfung nicht möglich. Prüfen Sie Ihre Verbindung.' },
  },
};

/* h: lo que presta generar.js (cabeza, nav, pie, guiones y los datos de la casa). */
function paginaEntrar(L, h) {
  const t = E[L.lang], ruta = RUTAS_ENTRAR[L.lang], url = h.DOMINIO + ruta;
  const alternos = Object.fromEntries(h.LANGS.map(l => [l, RUTAS_ENTRAR[l]]));
  const grafo = [h.ORG, h.web(),
    { '@type': 'WebPage', '@id': url, url, name: t.titulo, description: t.desc, inLanguage: L.lang, isPartOf: { '@id': `${h.DOMINIO}/#web` }, about: { '@id': `${h.DOMINIO}/#app` }, breadcrumb: { '@id': `${url}#miga` } },
    { '@type': 'BreadcrumbList', '@id': `${url}#miga`, itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Bulx', item: h.DOMINIO + L.inicio }, { '@type': 'ListItem', position: 2, name: t.miga, item: url }] },
  ];
  return `<!doctype html>
<html lang="${L.lang}">
${h.cabeza({ lang: L.lang, ruta, titulo: `${t.titulo} · ${L.lang === 'de' ? 'Software für Filmproduktionen' : L.lang === 'en' ? 'Software for production companies' : 'Software para productoras'}`, desc: t.desc, alternos, grafo, estilos: ['/estilo.css', '/paginas.css', '/iniciar-sesion/entrar.css'] })}
<body class="subpagina">
${h.nav('entrar', L, alternos)}
<main class="entrar">
  <section class="entrar-caja" id="caja">
    <div id="vuelta" hidden>
      <p class="entrar-h">${t.entrando} <span id="vuelta-nombre"></span>…</p>
      <p>${t.vuelta}</p>
      <a class="entrar-boton" id="vuelta-ir" href="#">${t.ahora}</a>
      <button type="button" class="entrar-otra" id="otra">${t.otra}</button>
    </div>
    <div id="pregunta">
      <h1>${t.h1}</h1>
      <p>${t.sub}</p>
      <form id="form" novalidate>
        <label for="correo">${t.correo}</label>
        <input id="correo" type="email" autocomplete="email" autocapitalize="none" spellcheck="false" placeholder="${t.pista}" required>
        <p class="entrar-error" id="error" role="alert"></p>
        <button type="submit" class="entrar-boton" id="boton">${t.seguir}</button>
      </form>
      <p class="entrar-sin">${t.sin} <a href="https://cuenta.bulx.es/">${t.crear}</a> ${t.o} <a href="${L.ruta('demo')}">${t.demo}</a>.</p>
    </div>
  </section>
  <section class="entrar-ayuda">
    <h2>${t.ayuda}</h2>
    <dl>
${t.dudas.map(([q, a, u, e]) => `      <div><dt>${q}</dt><dd>${a} <a href="${u}">${e}</a></dd></div>`).join('\n')}
    </dl>
  </section>
</main>
${h.pie(L)}
<script>window.ENTRAR = ${JSON.stringify({ ...t.js, seguir: t.seguir })};</script>
<script src="/iniciar-sesion/entrar.js"></script>
${h.GUIONES}
</body>
</html>
`;
}

/* La dirección vieja: lleva a la nueva, con lo que trajera detrás. */
const paginaVieja = (h) => `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<title>Iniciar sesión en Bulx</title>
<link rel="canonical" href="${h.DOMINIO}/iniciar-sesion/">
<script>location.replace('/iniciar-sesion/' + location.search + location.hash);</script>
<meta http-equiv="refresh" content="0; url=/iniciar-sesion/">
</head>
<body><p><a href="/iniciar-sesion/">Iniciar sesión en Bulx</a></p></body>
</html>
`;
module.exports = { RUTAS_ENTRAR, paginaEntrar, paginaVieja };
