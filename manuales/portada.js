/* ═══════════════════════════════════════════════════════════════════════════
   Bulx · manuales — los vídeos de la portada (30/12/2026)

   Cómo se reproducen está en reproductor.js. Ningún vídeo se baja hasta que
   alguien lo pide; lo que se mueve en la portada son avances mudos de 100 a
   350 KB.
   ═══════════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  const VIDEOS = window.VIDEOS_MANUALES || [];
  const cine = document.querySelector('.cine');
  if (!VIDEOS.length || !cine || !cine.showModal) return;
  const video = cine.querySelector('video'), tira = cine.querySelector('.cine-tira'), guia = cine.querySelector('.cine-guia');
  const motor = window.reproductorBulx(video);
  const bajar = async u => { const r = await fetch(u); if (!r.ok) throw new Error(u + ' ' + r.status); return r.arrayBuffer(); };
  let puesto = null;

  const poner = id => {
    const v = VIDEOS.find(x => x.id === id);
    if (!v) return;
    const base = 'video/' + id + '/';
    puesto = v; video.poster = base + 'portada.jpg'; video.setAttribute('aria-label', v.titulo);
    cine.querySelector('h2').textContent = v.titulo;
    guia.href = v.guia; guia.textContent = v.guia === 'empezar.html' ? '¿Primer día? Sigue con la guía Empezar' : 'Léelo paso a paso en ' + v.guiaNombre;
    tira.querySelectorAll('button').forEach(b => { b.classList.toggle('aqui', b.dataset.id === id); b.classList.remove('sigue'); });
    if (!cine.open) { cine.showModal(); document.documentElement.classList.add('con-cine'); }
    history.replaceState(null, '', '#video-' + id);
    motor.poner(base);
    video.focus({ preventScroll: true });
  };

  VIDEOS.forEach(v => {
    const b = document.createElement('button');
    b.type = 'button'; b.dataset.id = v.id; b.title = v.titulo + ' · ' + v.dura; b.setAttribute('aria-label', v.titulo);
    b.innerHTML = '<img src="video/' + v.id + '/portada.jpg" alt="" loading="lazy">';
    b.addEventListener('click', () => poner(v.id));
    tira.appendChild(b);
  });
  video.addEventListener('ended', () => {
    const s = VIDEOS[VIDEOS.indexOf(puesto) + 1];
    if (s) tira.querySelector('[data-id="' + s.id + '"]').classList.add('sigue');
  });
  cine.querySelector('.cine-cerrar').addEventListener('click', () => cine.close());
  cine.addEventListener('click', e => { if (e.target === cine) cine.close(); });
  cine.addEventListener('close', () => {
    motor.vaciar(); document.documentElement.classList.remove('con-cine');
    history.replaceState(null, '', location.pathname + location.search);
  });

  /* Cualquier enlace a #video-… lo abre: los de la portada, los del buscador y el que alguien haya compartido. */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href*="#video-"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault(); poner(a.hash.slice(7));
  });
  const desdeDireccion = () => { const m = location.hash.match(/^#video-(.+)/); if (m) poner(m[1]); };
  window.addEventListener('hashchange', desdeDireccion); desdeDireccion();

  /* ── LOS AVANCES MUDOS ────────────────────────────────────────────────────
     El de la presentación se mueve solo; los demás, al pasar el ratón. Nada de
     eso con «reducir movimiento» o con el ahorro de datos puestos. */
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  if (quieto) return;
  const avance = async (caja, id) => {
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('aria-hidden', 'true'); v.tabIndex = -1;
    v.src = URL.createObjectURL(new Blob([await bajar('video/' + id + '/avance.mp4')], { type: 'video/mp4' }));
    caja.querySelector('img').after(v);
    return v;
  };
  const caja = document.querySelector('.estreno-foto');
  avance(caja, 'presentacion').then(v => {
    let aLaVista = true, espera = 0;
    const dar = () => { if (aLaVista && !cine.open && !document.hidden) { v.currentTime = 0; v.play().then(() => v.classList.add('va')).catch(() => {}); } };
    /* Al acabar se queda lo montado (que es la foto de debajo) y vuelve a empezar. */
    v.addEventListener('ended', () => { clearTimeout(espera); espera = setTimeout(() => { v.classList.remove('va'); setTimeout(dar, 700); }, 3200); });
    new IntersectionObserver(e => { const antes = aLaVista; aLaVista = e[0].isIntersecting; if (aLaVista && !antes && v.paused) dar(); }).observe(caja);
    cine.addEventListener('close', () => { if (v.paused || v.ended) dar(); });
    document.addEventListener('visibilitychange', () => { if (!document.hidden && v.paused) dar(); });
    dar();
  }).catch(() => {});
  if (window.matchMedia('(hover: hover)').matches) document.querySelectorAll('.tutorial').forEach(t => {
    let v = null, dentro = false;
    t.addEventListener('mouseenter', async () => {
      dentro = true;
      try {
        v = v || await (t.avance = t.avance || avance(t.querySelector('.tutorial-foto'), t.dataset.video));
        v.loop = true;
        if (dentro) { v.currentTime = 0; await v.play(); if (dentro) v.classList.add('va'); }
      } catch (e) {}
    });
    t.addEventListener('mouseleave', () => { dentro = false; if (v) { v.classList.remove('va'); v.pause(); } });
  });
})();
