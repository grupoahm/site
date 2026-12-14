/* Lógica de Grupo HM. Los datos editables están en js/config.js */
(() => {
  const $ = id => document.getElementById(id);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));

  /* ---------- Menú móvil ---------- */
  const menu = $('menu'), burger = $('burger');
  burger.onclick = () => burger.setAttribute('aria-expanded', menu.classList.toggle('abierto'));
  menu.onclick = e => { if (e.target.tagName === 'A') { menu.classList.remove('abierto'); burger.setAttribute('aria-expanded', false); } };
  $('copy').textContent = `© ${CONFIG.anio} ${CONFIG.nombreSitio}. Todos los derechos reservados.`;

  /* ---------- Insignia global "EN VIVO" ---------- */
  const state = { tv: false, radio: false };
  function badges() {
    const g = $('estado-global'), on = state.tv || state.radio;
    g.className = 'envivo' + (on ? '' : ' off');
    g.lastChild.textContent = on ? 'EN VIVO' : 'EN PAUSA';
    const r = $('radio-badge'); r.className = 'envivo' + (state.radio ? '' : ' off');
  }

  /* ---------- TV EN VIVO ---------- */
  const tv = $('tv-video'), espera = $('tv-espera'), tvPlay = $('tv-play'), tvPP = $('tv-pp');
  const tvBadge = $('tv-badge'); let hls = null;
  const hayTV = !!CONFIG.tvUrl.trim();
  $('tv-msg').textContent = CONFIG.tvMensajeEspera;
  if (!hayTV) { tvBadge.className = 'envivo off'; tvBadge.lastChild.textContent = 'SIN SEÑAL'; }

  function tvError(msg) {
    espera.classList.remove('oculto'); tvPlay.classList.remove('oculto');
    if (msg) $('tv-msg').textContent = msg;
    state.tv = false; tvPP.textContent = '▶'; badges();
  }
  function tvIniciar() {
    if (!hayTV) { tvError(CONFIG.tvMensajeEspera); return; }
    const url = CONFIG.tvUrl.trim();
    espera.classList.add('oculto'); tvPlay.classList.add('oculto');
    if (!tv.src && !hls) {
      if (/\.m3u8(\?|$)/i.test(url)) {
        if (window.Hls && Hls.isSupported()) {
          hls = new Hls({ lowLatencyMode: true });
          hls.loadSource(url); hls.attachMedia(tv);
          hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) { hls.destroy(); hls = null; tvError('La señal no está disponible por ahora. Intenta de nuevo en unos minutos.'); } });
        } else if (tv.canPlayType('application/vnd.apple.mpegurl')) tv.src = url;
        else return tvError('Tu navegador no soporta esta señal.');
      } else tv.src = url;
    }
    tv.play().catch(() => tvError('No pudimos iniciar la señal. Intenta de nuevo.'));
  }
  tv.onplaying = () => { state.tv = true; tvPP.textContent = '❚❚'; tvPlay.classList.add('oculto'); tvBadge.className = 'envivo'; badges(); };
  tv.onpause = () => { state.tv = false; tvPP.textContent = '▶'; if (hayTV) tvPlay.classList.remove('oculto'); badges(); };
  tv.onerror = () => tvError('La señal no está disponible por ahora.');
  tvPlay.onclick = tvIniciar;
  tvPP.onclick = () => (tv.paused ? tvIniciar() : tv.pause());
  $('tv-vol').oninput = e => { tv.volume = e.target.value; tv.muted = false; $('tv-mute').textContent = e.target.value == 0 ? '🔇' : '🔊'; };
  $('tv-mute').onclick = e => { tv.muted = !tv.muted; e.currentTarget.textContent = tv.muted ? '🔇' : '🔊'; };
  $('tv-fs').onclick = () => {
    const b = $('tv-box');
    if (document.fullscreenElement) document.exitFullscreen();
    else if (b.requestFullscreen) b.requestFullscreen();
    else if (tv.webkitEnterFullscreen) tv.webkitEnterFullscreen();
  };

  /* ---------- RADIO EN VIVO + VISUALIZADOR ---------- */
  const audio = $('audio'), pp = $('radio-pp'), estado = $('radio-estado');
  const cv = $('viz'), g = cv.getContext('2d'), BARS = 64;
  $('radio-nombre').textContent = CONFIG.radioNombre;
  let ctx, analyser, freq, modoCors = true, listo = false, sonando = false;
  const alturas = new Array(BARS).fill(0.04);
  audio.volume = $('radio-vol').value;

  function fuente(cors) {
    if (cors) audio.crossOrigin = 'anonymous'; else audio.removeAttribute('crossorigin');
    audio.src = CONFIG.radioUrl; listo = true;
  }
  function radioPlay() {
    if (!listo) fuente(true); else if (!sonando && audio.paused) audio.load(); // recarga para volver al directo
    estado.textContent = 'Conectando…';
    if (ctx && ctx.state === 'suspended') ctx.resume();
    audio.play().catch(() => {});
  }
  audio.onplaying = () => {
    sonando = true; pp.textContent = '❚❚'; estado.textContent = 'Al aire ahora'; state.radio = true; badges();
    if (modoCors && !analyser) {            // Solo si el servidor permite CORS
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        const src = ctx.createMediaElementSource(audio);
        analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = .8;
        src.connect(analyser); analyser.connect(ctx.destination);
        freq = new Uint8Array(analyser.frequencyBinCount);
      } catch (e) { analyser = null; }
    }
  };
  audio.onpause = () => { sonando = false; pp.textContent = '▶'; estado.textContent = 'En pausa'; state.radio = false; badges(); };
  audio.onerror = () => {
    if (modoCors) { modoCors = false; fuente(false); audio.play().catch(() => {}); } // reintento sin CORS → ondas de respaldo
    else { sonando = false; pp.textContent = '▶'; estado.textContent = 'No se pudo conectar. Intenta de nuevo.'; state.radio = false; badges(); }
  };
  pp.onclick = () => (sonando || !audio.paused ? audio.pause() : radioPlay());
  $('radio-vol').oninput = e => { audio.volume = e.target.value; audio.muted = false; $('radio-mute').textContent = e.target.value == 0 ? '🔇' : '🔊'; };
  $('radio-mute').onclick = e => { audio.muted = !audio.muted; e.currentTarget.textContent = audio.muted ? '🔇' : '🔊'; };

  function ajustar() {
    const d = window.devicePixelRatio || 1;
    cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d;
  }
  addEventListener('resize', ajustar); ajustar();

  function dibujar(t) {
    const W = cv.width, H = cv.height, gap = W / BARS, bw = gap * .62;
    g.clearRect(0, 0, W, H);
    const real = sonando && analyser && freq;
    if (real) analyser.getByteFrequencyData(freq);
    const grad = g.createLinearGradient(0, H, 0, 0);
    grad.addColorStop(0, '#FF6B00'); grad.addColorStop(1, '#FF8C00');
    g.fillStyle = grad; g.shadowColor = 'rgba(255,107,0,.55)'; g.shadowBlur = 12;
    for (let i = 0; i < BARS; i++) {
      let objetivo;
      if (real) objetivo = (freq[Math.floor(i * freq.length * .75 / BARS)] / 255) ** 1.2;
      else if (sonando) { // animación de respaldo
        const x = i / BARS, s = t / 1000;
        objetivo = .18 + .5 * Math.abs(Math.sin(s * 2.1 + i * .35) * Math.cos(s * 1.3 + i * .12)) * (1 - x * .5) + Math.random() * .18;
      } else objetivo = .03 + .02 * Math.sin(t / 700 + i * .5);
      alturas[i] += (objetivo - alturas[i]) * (objetivo > alturas[i] ? .35 : .12);
      const h = Math.max(4, alturas[i] * H * .92), x = i * gap + (gap - bw) / 2, y = (H - h) / 2;
      g.beginPath(); g.roundRect ? g.roundRect(x, y, bw, h, bw / 2) : g.rect(x, y, bw, h); g.fill();
    }
    requestAnimationFrame(dibujar);
  }
  requestAnimationFrame(dibujar);

  /* ---------- VIDEOS RECIENTES ---------- */
  function info(url) {
    let m;
    if ((m = url.match(/(?:youtube\.com\/(?:watch\?v=|shorts\/|embed\/)|youtu\.be\/)([\w-]{11})/))) return { tipo: 'YouTube', embed: `https://www.youtube.com/embed/${m[1]}?autoplay=1`, alto: 1 };
    if ((m = url.match(/tiktok\.com\/.*\/video\/(\d+)/))) return { tipo: 'TikTok', embed: `https://www.tiktok.com/embed/v2/${m[1]}` };
    if ((m = url.match(/instagram\.com\/(?:p|reel|tv)\/([\w-]+)/))) return { tipo: 'Instagram', embed: `https://www.instagram.com/p/${m[1]}/embed` };
    if (/facebook\.com|fb\.watch/.test(url)) return { tipo: 'Facebook', embed: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false`, alto: 1 };
    if (/\.(mp4|webm|ogg)(\?|$)/i.test(url)) return { tipo: 'Video', mp4: url };
    return { tipo: 'Enlace' };
  }
  const grid = $('videos-grid');
  CONFIG.videos.forEach(v => {
    const i = info(v.url), c = document.createElement('button');
    c.className = 'card';
    c.innerHTML = `<div class="thumb" ${v.miniatura ? `style="background-image:url('${esc(v.miniatura)}')"` : ''}><small>${i.tipo}</small><span>▶</span></div><h3>${esc(v.titulo)}</h3><p>${esc(v.descripcion)}</p>`;
    c.onclick = () => abrir(v, i);
    grid.appendChild(c);
  });
  const modal = $('modal'), mb = $('modal-body');
  function abrir(v, i) {
    if (i.tipo === 'Enlace') { window.open(v.url, '_blank', 'noopener'); return; }
    mb.innerHTML = i.mp4 ? `<video src="${esc(i.mp4)}" controls autoplay playsinline></video>` : `<iframe src="${esc(i.embed)}" allow="autoplay; fullscreen; encrypted-media" allowfullscreen loading="lazy" title="${esc(v.titulo)}"></iframe>`;
    $('modal-link').href = v.url; modal.hidden = false;
  }
  const cerrar = () => { modal.hidden = true; mb.innerHTML = ''; };
  $('modal-x').onclick = cerrar;
  modal.onclick = e => { if (e.target === modal) cerrar(); };
  addEventListener('keydown', e => { if (e.key === 'Escape' && !modal.hidden) cerrar(); });

  /* ---------- REDES SOCIALES ---------- */
  const ICON = {
    instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".6"/>',
    facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z"/>',
    youtube: '<rect x="2" y="5" width="20" height="14" rx="4"/><path d="M10 9l5 3-5 3z"/>',
    tiktok: '<path d="M14 3v11.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 3c.3 2.6 2 4.3 5 4.5"/>',
    whatsapp: '<path d="M3 21l1.6-4.8A8.5 8.5 0 1 1 8 19.5z"/><path d="M9 9c0 3 3 6 6 6l1-1.5-2-1-1 .8c-1-.4-2-1.4-2.4-2.4l.8-1-1-2z"/>'
  };
  const rg = $('redes-grid');
  CONFIG.redes.forEach(r => {
    const a = document.createElement('a'), ok = !!(r.url || '').trim();
    a.className = 'red' + (ok ? '' : ' off');
    if (ok) { a.href = r.url; a.target = '_blank'; a.rel = 'noopener'; }
    a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${ICON[r.icono] || ''}</svg><span>${esc(r.nombre)}${ok ? '' : '<small>Próximamente</small>'}</span>`;
    rg.appendChild(a);
  });

  badges();
})();
