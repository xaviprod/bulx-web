/* ═══════════════════════════════════════════════════════════════════════════
   Bulx · manuales — el motor de los vídeos (30/12/2026)

   Los vídeos van partidos en trozos de 4 s (video/<nombre>/indice.m3u8) porque
   el servidor de bulx.es no sabe dar un fichero por partes, y sin eso Safari y
   el iPhone no reproducen un .mp4. Se preparan con generar/videos/trocear.swift.
     · Safari y el iPhone leen el índice ellos solos.
     · Los demás navegadores van pidiendo los trozos desde aquí (MediaSource).
     · Si algo de eso falla, se baja el vídeo entero y se reproduce igual.
   Ningún vídeo se baja hasta que alguien lo pide. Lo usan la portada
   (portada.js) y las guías «Cómo…» que llevan vídeo (abajo del todo).

     const r = window.reproductorBulx(video);  r.poner('video/x/');  r.vaciar();
   ═══════════════════════════════════════════════════════════════════════════ */
window.reproductorBulx = function (video) {
  'use strict';
  const CODEC = 'video/mp4; codecs="avc1.64002a,mp4a.40.2"';
  let turno = 0, soltar = null;

  const leerIndice = async base => {
    const t = await (await fetch(base + 'indice.m3u8')).text(), trozos = [];
    let desde = 0, dura = 0;
    t.split('\n').forEach(l => {
      if (l.startsWith('#EXTINF:')) dura = parseFloat(l.slice(8));
      else if (l && l[0] !== '#') { trozos.push({ url: base + l, desde, hasta: desde + dura }); desde += dura; }
    });
    return { trozos, total: desde };
  };
  const bajar = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); };

  /* A trozos: siempre el que hace falta ahora, y como mucho 25 s por delante. */
  const aTrozos = async (base, mio) => {
    const ms = new MediaSource(), url = URL.createObjectURL(ms);
    video.src = url;
    await new Promise(s => ms.addEventListener('sourceopen', s, { once: true }));
    const [ind, inicio] = await Promise.all([leerIndice(base), bajar(base + 'inicio.mp4')]);
    if (mio !== turno) return;
    ms.duration = ind.total;
    const sb = ms.addSourceBuffer(CODEC);
    const meter = b => new Promise((s, n) => { sb.addEventListener('updateend', s, { once: true }); sb.addEventListener('error', n, { once: true }); sb.appendBuffer(b); });
    await meter(inicio);
    let ocupado = false;
    const seguir = async () => {
      if (ocupado || mio !== turno) return;
      ocupado = true;
      try {
        for (;;) {
          const t = video.currentTime, falta = ind.trozos.find(x => !x.esta && x.hasta > t + 0.05 && x.desde < t + 25);
          if (!falta) break;
          const b = await bajar(falta.url);
          if (mio !== turno) return;
          await meter(b); falta.esta = true;
        }
        if (ind.trozos[ind.trozos.length - 1].esta && ms.readyState === 'open') ms.endOfStream();
      } catch (e) { if (mio === turno) entero(base, mio); }
      finally { ocupado = false; }
    };
    video.addEventListener('timeupdate', seguir); video.addEventListener('seeking', seguir);
    soltar = () => { video.removeEventListener('timeupdate', seguir); video.removeEventListener('seeking', seguir); URL.revokeObjectURL(url); };
    seguir();
  };
  /* Entero: el inicio y todos los trozos, pegados, son un .mp4 que vale. */
  const entero = async (base, mio) => {
    if (soltar) { soltar(); soltar = null; }
    const ind = await leerIndice(base), partes = await Promise.all([base + 'inicio.mp4', ...ind.trozos.map(x => x.url)].map(bajar));
    if (mio !== turno) return;
    const url = URL.createObjectURL(new Blob(partes, { type: 'video/mp4' }));
    soltar = () => URL.revokeObjectURL(url);
    video.src = url; video.play().catch(() => {});
  };

  const vaciar = () => { turno++; if (soltar) { soltar(); soltar = null; } video.pause(); video.removeAttribute('src'); video.load(); };
  const poner = base => {
    vaciar();
    const mio = turno;
    const deApple = /Apple/.test(navigator.vendor) && video.canPlayType('application/vnd.apple.mpegurl');
    if (deApple) {
      video.src = base + 'indice.m3u8';
      video.addEventListener('error', () => { if (mio === turno) entero(base, mio).catch(() => {}); }, { once: true });
    } else if (window.MediaSource && MediaSource.isTypeSupported(CODEC)) {
      aTrozos(base, mio).catch(() => { if (mio === turno) entero(base, mio).catch(() => {}); });
    } else entero(base, mio).catch(() => {});
    video.play().catch(() => {});
  };
  return { poner, vaciar };
};

/* En una guía, el vídeo va en su sitio: se ve la portada y empieza al pulsar. */
document.querySelectorAll('.video-guia').forEach(caja => {
  const video = caja.querySelector('video'), boton = caja.querySelector('button');
  boton.addEventListener('click', () => {
    boton.remove(); video.controls = true;
    window.reproductorBulx(video).poner('video/' + caja.dataset.video + '/');
    video.focus({ preventScroll: true });
  });
});
