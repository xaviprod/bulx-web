/* bulx.es · iniciar sesión: del correo a la casa. Los textos los pone cada página en window.ENTRAR. */
(function () {
  var T = window.ENTRAR;
  /* En local (node servir.js) pregunta al servicio de cuentas local. */
  var CUENTA = location.hostname === 'localhost' ? 'http://localhost:3081' : 'https://cuenta.bulx.es';
  var LLAVE = 'bulx_casa';
  var $ = function (id) { return document.getElementById(id); };
  var leer = function () { try { return JSON.parse(localStorage.getItem(LLAVE) || 'null'); } catch (e) { return null; } };
  var guardar = function (c) { try { localStorage.setItem(LLAVE, JSON.stringify(c)); } catch (e) {} };
  var olvidar = function () { try { localStorage.removeItem(LLAVE); } catch (e) {} };
  /* Solo se va a direcciones de Bulx: lo guardado o lo devuelto no puede mandar a nadie a otro sitio. */
  var valida = function (u) { try { var x = new URL(u); return x.protocol === 'https:' && /(^|\.)bulx\.es$/.test(x.hostname); } catch (e) { return false; } };
  var enfocar = function () { if (window.matchMedia('(hover: hover)').matches) $('correo').focus({ preventScroll: true }); };

  var casa = leer();
  if (casa && valida(casa.url)) {
    $('pregunta').hidden = true; $('vuelta').hidden = false;
    $('vuelta-nombre').textContent = casa.nombre || 'Bulx';
    $('vuelta-ir').href = casa.url;
    var salto = setTimeout(function () { location.replace(casa.url); }, 1200);
    $('otra').onclick = function () { clearTimeout(salto); olvidar(); $('vuelta').hidden = true; $('pregunta').hidden = false; $('correo').focus(); };
  } else enfocar();

  $('form').onsubmit = function (e) {
    e.preventDefault();
    var correo = $('correo').value.trim().toLowerCase(), err = $('error'), b = $('boton');
    var libre = function () { b.disabled = false; b.textContent = T.seguir; };
    err.textContent = '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) { err.textContent = T.malo; return; }
    b.disabled = true; b.textContent = T.buscando;
    fetch(CUENTA + '/api/casa?correo=' + encodeURIComponent(correo))
      .then(function (r) { return r.json().then(function (d) { return { s: r.status, d: d }; }); })
      .then(function (x) {
        if (x.s === 200 && x.d.url && valida(x.d.url)) { guardar({ url: x.d.url, nombre: x.d.nombre || '' }); location.href = x.d.url; return; }
        libre();
        if (x.s === 202) err.textContent = T.preparando;
        else if (x.s === 404) {
          err.textContent = T.nadie + ' ';
          var a = document.createElement('a'); a.href = CUENTA + '/'; a.textContent = T.crear; err.appendChild(a);
        } else err.textContent = x.s === 429 ? T.muchos : T.fallo;
      })
      .catch(function () { libre(); err.textContent = T.red; });
  };
})();
