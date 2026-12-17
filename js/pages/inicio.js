// artefacto · Inicio (Agente 3)
// Hero «video» en bucle, categorías, más vendidos, compra el ambiente, perfil de altitud,
// historia de taller, diario y suscripción. Usa la API pública de /js/app.js y los datos de /js/data.
import {
  productCard, categoryCircle, addToCart, cart, formatBs, toast, esc,
  bindCardEvents, revealOnScroll, waLink, sello
} from '/js/app.js?v=20261216b';
import { CATEGORIAS, PRODUCTOS, porId } from '/js/data/productos.js?v=20261216b';
import { TALLERES, tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { AMBIENTES } from '/js/data/ambientes.js?v=20261216b';
import { ARTICULOS } from '/js/data/diario.js?v=20261216b';

const $ = (sel, root = document) => root.querySelector(sel);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const esMovil = () => window.matchMedia('(max-width: 768px)').matches;
const metros = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const NUMEROS = ['cero', 'una', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho'];
const capital = s => s.charAt(0).toUpperCase() + s.slice(1);

/* =====================================================================
   1 · HERO «VIDEO» EN BUCLE
   6 escenas con fundido (1,6 s) y zoom suave 1.08 → 1. Cada escena queda
   2,5 s a la vista (1 s más rápido que el prototipo de Figma: 3,5 s).
   ===================================================================== */
const ESCENAS = [
  { img: 'sala-luz-calida', leyenda: 'Sala con luz de tarde', alt: 'Sala con sillones tapizados y luz cálida de tarde' },
  { img: 'comedor-madera', leyenda: 'Comedor en madera maciza · Mesa Samaipata', alt: 'Comedor con mesa y sillas de madera maciza' },
  { img: 'colgante-tunari-ambiente', leyenda: 'Colgante Tunari encendido', alt: 'Colgante Tunari de totora tejida junto a una escalera clara' },
  { img: 'sala-chimenea', leyenda: 'Sala junto a la chimenea', alt: 'Sala con sillón y chimenea encendida' },
  { img: 'banco-junto-a-ventana', leyenda: 'Banco Urubó junto a la ventana', alt: 'Banco de madera junto a una ventana con luz natural' },
  { img: 'muebles-madera-tradicional', leyenda: 'Madera tradicional del oriente', alt: 'Muebles de madera tradicional del oriente boliviano' }
];
const RUTA_HERO = e => e.ruta
  ? { grande: `${e.ruta}.jpg`, chica: null }
  : { grande: `/img/amb/${e.img}.jpg`, chica: `/img/amb/${e.img}-sm.jpg` };

function initHero() {
  const hero = $('#hero');
  if (!hero) return;
  const capa = $('#hero-escenas', hero);
  const progreso = $('#hero-progreso', hero);
  const btn = $('#hero-pausa', hero);
  const txtBtn = $('.hero__pausa-txt', btn);
  const num = $('.hero__num', hero);
  const leyenda = $('.hero__leyenda', hero);
  const N = ESCENAS.length;

  // Tiempos (ms). Con movimiento reducido: sin zoom y cambio más lento.
  const tiempos = () => reduceMotion.matches
    ? { visible: 6000, fundido: 2400, zoom: false }
    : { visible: 2500, fundido: 1600, zoom: true };

  // Capas: la primera ya está en el HTML (fetchpriority="high"); las demás se crean sin src.
  const figuras = [capa.querySelector('.hero__escena')];
  ESCENAS.forEach((e, i) => {
    if (i === 0) return;
    const fig = document.createElement('figure');
    fig.className = 'hero__escena';
    fig.setAttribute('aria-hidden', 'true');
    fig.innerHTML = `<img alt="${esc(e.alt)}" decoding="async" width="1920" height="1280">`;
    capa.appendChild(fig);
    figuras.push(fig);
  });
  const cargar = i => {
    const img = figuras[i].querySelector('img');
    if (img.getAttribute('src')) return;
    const { grande, chica } = RUTA_HERO(ESCENAS[i]);
    if (chica) { img.srcset = `${chica} 760w, ${chica.replace('-sm.', '-md.')} 900w, ${grande} 1920w`; img.sizes = '100vw'; }
    img.src = grande;
  };
  // Las 5 restantes cargan después de la página (no compiten con lo visible).
  const cargarResto = () => {
    const go = () => ESCENAS.forEach((_, i) => i && cargar(i));
    'requestIdleCallback' in window ? requestIdleCallback(go, { timeout: 1500 }) : setTimeout(go, 400);
  };
  document.readyState === 'complete' ? cargarResto() : window.addEventListener('load', cargarResto, { once: true });

  // Segmentos de progreso (botones para saltar)
  progreso.innerHTML = ESCENAS.map((e, i) =>
    `<button type="button" class="hero__seg" data-i="${i}" aria-label="Escena ${i + 1} de ${N}: ${esc(e.leyenda)}"><span></span></button>`
  ).join('');
  const segs = [...progreso.children];

  let actual = 0;
  let transcurrido = 0;          // ms dentro de la escena actual (solo avanza reproduciendo)
  let pausaUsuario = false;
  let pausaAuto = false;         // pestaña oculta o hero fuera de pantalla
  let ultimo = performance.now();
  const reproduciendo = () => !pausaUsuario && !pausaAuto;

  const animaciones = () => hero.getAnimations ? hero.getAnimations({ subtree: true }) : [];

  function zoom(fig, t) {
    if (!t.zoom || !fig.animate) return;
    fig.querySelector('img').animate(
      [{ transform: 'scale(1.08)' }, { transform: 'scale(1)' }],
      { duration: t.fundido * 2 + t.visible, easing: 'cubic-bezier(.25,.1,.25,1)', fill: 'both' }
    );
  }

  function pintarControles() {
    num.textContent = `${String(actual + 1).padStart(2, '0')} / ${String(N).padStart(2, '0')}`;
    leyenda.textContent = ESCENAS[actual].leyenda;
    segs.forEach((s, i) => {
      s.classList.toggle('is-hecho', i < actual);
      s.setAttribute('aria-current', i === actual ? 'true' : 'false');
      if (i >= actual) s.firstElementChild.style.transform = '';
    });
  }

  function ir(n) {
    n = (n + N) % N;
    if (n === actual) { transcurrido = 0; return; }
    const t = tiempos();
    const previa = figuras[actual];
    const nueva = figuras[n];
    cargar(n);
    figuras.forEach(f => { if (f !== previa && f !== nueva) f.classList.remove('is-activa', 'is-previa'); });
    previa.classList.remove('is-activa');
    previa.classList.add('is-previa');
    previa.setAttribute('aria-hidden', 'true');
    nueva.classList.remove('is-previa');
    nueva.classList.add('is-activa');
    nueva.removeAttribute('aria-hidden');
    nueva.querySelector('img').getAnimations?.().forEach(a => a.cancel());
    zoom(nueva, t);
    const fade = nueva.animate
      ? nueva.animate([{ opacity: 0 }, { opacity: 1 }], { duration: t.fundido, easing: 'ease-in-out' })
      : null;
    const limpiar = () => {
      if (!previa.classList.contains('is-activa')) {
        previa.classList.remove('is-previa');
        previa.querySelector('img').getAnimations?.().forEach(a => a.cancel());
      }
    };
    fade ? fade.finished.then(limpiar, () => {}) : limpiar();
    if (!reproduciendo()) animaciones().forEach(a => a.pause());
    actual = n;
    transcurrido = 0;
    pintarControles();
  }

  // Reloj único: rAF para un progreso fluido + intervalo de respaldo (si el navegador frena rAF).
  function tic() {
    const ahora = performance.now();
    const dt = Math.max(0, Math.min(ahora - ultimo, 1000));
    ultimo = ahora;
    if (reproduciendo()) {
      const t = tiempos();
      const periodo = t.fundido + t.visible;
      transcurrido += dt;
      if (transcurrido >= periodo) ir(actual + 1);
      else segs[actual].firstElementChild.style.transform = `scaleX(${(transcurrido / periodo).toFixed(4)})`;
    }
  }
  const bucle = () => { tic(); requestAnimationFrame(bucle); };

  function actualizarEstado() {
    const on = reproduciendo();
    hero.classList.toggle('is-pausado', pausaUsuario);
    btn.setAttribute('aria-pressed', String(pausaUsuario));
    txtBtn.textContent = pausaUsuario ? 'Reproducir' : 'Pausar';
    btn.setAttribute('aria-label', pausaUsuario
      ? 'Reproducir el video de portada (en bucle, sin sonido)'
      : 'Pausar el video de portada (en bucle, sin sonido)');
    animaciones().forEach(a => (on ? a.play() : a.pause()));
  }

  btn.addEventListener('click', () => { pausaUsuario = !pausaUsuario; actualizarEstado(); });
  progreso.addEventListener('click', e => {
    const s = e.target.closest('.hero__seg');
    if (s) ir(Number(s.dataset.i));
  });
  document.addEventListener('visibilitychange', () => { pausaAuto = document.hidden; actualizarEstado(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      if (document.hidden) return;
      pausaAuto = !en.isIntersecting;
      actualizarEstado();
    }, { threshold: 0.15 }).observe(hero);
  }

  zoom(figuras[0], tiempos());
  pintarControles();
  actualizarEstado();
  ultimo = performance.now();
  requestAnimationFrame(bucle);
  setInterval(tic, 200);
}

/* =====================================================================
   2 · CATEGORÍAS (círculos)
   ===================================================================== */
function initCategorias() {
  const cont = $('#categorias');
  if (!cont) return;
  const cuenta = fn => PRODUCTOS.filter(fn).length;
  const items = CATEGORIAS.map(c => ({ ...c, n: cuenta(p => p.cat === c.slug), href: `/catalogo?cat=${c.slug}` }));

  const nuevos = PRODUCTOS.filter(p => p.nuevo);
  const imgNov = (porId('lampara-cala-cala') || nuevos[0] || PRODUCTOS[0])?.imgs?.[0];
  items.push({ slug: 'novedades', nombre: 'Novedades', img: imgNov, n: nuevos.length, href: '/catalogo?novedades=1' });

  const ediciones = PRODUCTOS.filter(p => p.edicionLimitada);
  const yotau = porId('aparador-yotau');
  items.push({
    slug: 'ediciones', nombre: 'Ediciones limitadas',
    img: yotau?.imgs?.[1] || yotau?.imgs?.[0] || ediciones[0]?.imgs?.[0],
    n: ediciones.length,
    href: '/catalogo?limitada=1'
  });

  cont.innerHTML = items.map(it => categoryCircle(it)).join('');
}

/* =====================================================================
   3 · MÁS VENDIDOS · carrusel con pestañas y flechas
   ===================================================================== */
const DESTACADOS = ['silla-cotoca', 'colgante-tunari', 'mesa-samaipata', 'jarron-tiquipaya'];
const FILTROS = {
  vendidos: { fn: p => p.masVendido, href: '/catalogo?orden=relevancia' },
  novedades: { fn: p => p.nuevo, href: '/catalogo?novedades=1' },
  pedido: { fn: p => p.estado === 'bajo-pedido', href: '/catalogo?orden=relevancia' }
};
const ordenFigma = (a, b) => {
  const ia = DESTACADOS.indexOf(a.id), ib = DESTACADOS.indexOf(b.id);
  return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib);
};

function initVendidos() {
  const pista = $('#vendidos-pista');
  if (!pista) return;
  const prev = $('#vend-prev'), next = $('#vend-next'), ver = $('#vendidos-ver');
  const chips = [...document.querySelectorAll('.ini-vendidos .chip')];

  const pintar = clave => {
    const f = FILTROS[clave];
    let lista = PRODUCTOS.filter(f.fn).sort(ordenFigma).slice(0, 12);
    if (lista.length < 4) lista = [...lista, ...PRODUCTOS.filter(p => !lista.includes(p))].slice(0, 8);
    pista.innerHTML = lista.map(p => productCard(p)).join('');
    pista.scrollLeft = 0;
    ver.href = f.href;
    flechas();
  };
  const flechas = () => {
    const max = pista.scrollWidth - pista.clientWidth - 2;
    prev.disabled = pista.scrollLeft <= 2;
    next.disabled = pista.scrollLeft >= max;
  };
  const paso = dir => {
    const card = pista.firstElementChild;
    const gap = parseFloat(getComputedStyle(pista).columnGap) || 24;
    const w = card ? card.getBoundingClientRect().width + gap : pista.clientWidth;
    const porPagina = Math.max(1, Math.floor((pista.clientWidth + gap) / w));
    const desde = pista.scrollLeft;
    const destino = Math.max(0, Math.min(desde + dir * w * porPagina, pista.scrollWidth - pista.clientWidth));
    pista.scrollTo({ left: destino, behavior: reduceMotion.matches ? 'auto' : 'smooth' });
    // Respaldo: si el navegador no anima el desplazamiento (p. ej. pestaña en segundo plano), salta directo.
    setTimeout(() => {
      if (Math.abs(pista.scrollLeft - desde) < 2) {
        pista.style.scrollBehavior = 'auto';
        pista.scrollLeft = destino;
        pista.style.scrollBehavior = '';
        flechas();
      }
    }, 600);
  };

  chips.forEach(ch => ch.addEventListener('click', () => {
    if (ch.classList.contains('is-activo')) return;
    chips.forEach(c => { const on = c === ch; c.classList.toggle('is-activo', on); c.setAttribute('aria-selected', String(on)); });
    pista.classList.add('is-cambiando');
    setTimeout(() => { pintar(ch.dataset.filtro); pista.classList.remove('is-cambiando'); }, 150);
  }));
  // Flechas ← → entre pestañas (patrón de tablist)
  chips[0].parentElement.addEventListener('keydown', e => {
    const i = chips.indexOf(document.activeElement);
    if (i < 0 || !['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    const j = (i + (e.key === 'ArrowRight' ? 1 : -1) + chips.length) % chips.length;
    chips[j].focus(); chips[j].click();
  });
  prev.addEventListener('click', () => paso(-1));
  next.addEventListener('click', () => paso(1));
  pista.addEventListener('scroll', flechas, { passive: true });
  window.addEventListener('resize', flechas);

  pintar('vendidos');
  bindCardEvents(pista);
}

/* =====================================================================
   4 · COMPRA EL AMBIENTE · puntos en la foto + lista + «Agregar las N»
   ===================================================================== */
function initAmbiente() {
  const foto = $('#amb-foto');
  if (!foto || !AMBIENTES?.length) return;
  const img = $('#amb-img'), puntos = $('#amb-puntos'), pop = $('#amb-pop');
  const lista = $('#amb-lista'), total = $('#amb-total'), btnTodo = $('#amb-todo');
  const tabs = $('#amb-tabs'), titulo = $('#t-ambiente'), ver = $('#amb-ver');
  const bajadaEsc = $('.ini-ambiente__bajada .solo-escritorio');

  const ambientes = AMBIENTES
    .map(a => ({ ...a, piezas: (a.puntos || []).map(pt => ({ ...pt, p: porId(pt.id) })).filter(pt => pt.p) }))
    .filter(a => a.piezas.length);
  if (!ambientes.length) return;
  const iComedor = ambientes.findIndex(a => a.slug === 'comedor');
  if (iComedor > 0) ambientes.unshift(...ambientes.splice(iComedor, 1));
  let amb = ambientes[0];
  let abierto = -1;

  const tallerDe = p => tallerPorSlug(p.taller) || {};
  const thumb = p => p.thumbs?.[0] || p.imgs?.[0] || '';

  if (ambientes.length > 1) {
    tabs.innerHTML = ambientes.map(a =>
      `<button type="button" class="chip${a === amb ? ' is-activo' : ''}" role="tab" aria-selected="${a === amb}" data-slug="${esc(a.slug)}">${esc(a.nombre)}</button>`
    ).join('');
    tabs.addEventListener('click', e => {
      const b = e.target.closest('[data-slug]');
      if (!b || b.dataset.slug === amb.slug) return;
      [...tabs.children].forEach(c => { const on = c === b; c.classList.toggle('is-activo', on); c.setAttribute('aria-selected', String(on)); });
      foto.classList.add('is-cambiando');
      setTimeout(() => { amb = ambientes.find(a => a.slug === b.dataset.slug); pintar(); }, 200);
    });
  }

  function pintar() {
    const n = amb.piezas.length;
    titulo.textContent = amb.titulo || amb.nombre;
    if (bajadaEsc) bajadaEsc.textContent = `${amb.texto || `${capital(NUMEROS[n] || String(n))} piezas pensadas para usarse juntas.`} Toca un punto de la foto para ver cada pieza.`;
    img.alt = `${amb.nombre}: ${amb.piezas.map(x => x.p.nombre).join(', ')}`;
    const onload = () => foto.classList.remove('is-cambiando');
    img.addEventListener('load', onload, { once: true });
    img.src = amb.img;
    if (img.complete) onload();

    puntos.innerHTML = amb.piezas.map((pt, i) =>
      `<button type="button" class="amb-punto" style="left:${pt.x}%;top:${pt.y}%" data-i="${i}" aria-expanded="false" aria-controls="amb-pop" aria-label="Pieza ${i + 1}: ${esc(pt.p.nombre)}">${i + 1}</button>`
    ).join('');

    lista.innerHTML = amb.piezas.map(({ p }, i) => {
      const t = tallerDe(p);
      return `<li class="amb-item" data-i="${i}">
        <button type="button" class="amb-item__n" data-punto="${i}" aria-label="Ver la pieza ${i + 1} en la foto">${i + 1}</button>
        <a class="amb-item__img" href="/producto?id=${esc(p.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(thumb(p))}" alt="" loading="lazy" decoding="async" width="64" height="64"></a>
        <div>
          <a class="amb-item__nombre" href="/producto?id=${esc(p.id)}">${esc(p.nombre)}</a>
          <span class="amb-item__meta">${esc([t.nombre, t.ciudad].filter(Boolean).join(' · '))}</span>
          <span class="amb-item__precio amb-item__precio--movil">${formatBs(p.precio)}</span>
        </div>
        <span class="amb-item__precio">${formatBs(p.precio)}</span>
        <button type="button" class="btn btn--contorno btn--sm amb-item__btn" data-agregar="${esc(p.id)}">Agregar</button>
        <button type="button" class="amb-item__mas" data-agregar="${esc(p.id)}" aria-label="Agregar ${esc(p.nombre)} al carrito">
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>
        </button>
      </li>`;
    }).join('');

    total.textContent = formatBs(amb.piezas.reduce((s, x) => s + x.p.precio, 0));
    const palabra = n === 1 ? 'la pieza' : `las ${n} piezas`;
    btnTodo.innerHTML = `<span>Agregar ${palabra}<span class="solo-escritorio"> al carrito</span></span>`;
    btnTodo.setAttribute('aria-label', `Agregar ${palabra} del ambiente al carrito`);
    if (ver) {
      ver.href = `/catalogo?ambiente=${encodeURIComponent(amb.slug)}`;
      ver.textContent = `Ver todo · ${amb.nombre}`;
    }
    cerrar();
    abrir(0, false);
  }

  function abrir(i, foco = true) {
    const pt = amb.piezas[i];
    if (!pt) return;
    abierto = i;
    const { p } = pt;
    const t = tallerDe(p);
    pop.innerHTML = `
      <img src="${esc(thumb(p))}" alt="" width="60" height="60" decoding="async">
      <div>
        <p class="amb-pop__nombre">${esc(p.nombre)}</p>
        <p class="amb-pop__meta">${formatBs(p.precio)}${t.nombre ? ' · ' + esc(t.nombre) : ''}</p>
        <a class="enlace" href="/producto?id=${esc(p.id)}">Ver pieza</a>
      </div>
      <button type="button" class="amb-pop__mas" data-agregar="${esc(p.id)}" aria-label="Agregar ${esc(p.nombre)} al carrito">
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="#fff" stroke-width="1.6" stroke-linecap="round"/></svg>
      </button>
      <button type="button" class="amb-pop__cerrar" aria-label="Cerrar">×</button>`;
    pop.hidden = false;
    pop.setAttribute('aria-label', p.nombre);
    pop.setAttribute('role', 'dialog');
    posicionar(pt);
    puntos.querySelectorAll('.amb-punto').forEach((b, j) => b.setAttribute('aria-expanded', String(j === i)));
    lista.querySelectorAll('.amb-item').forEach((li, j) => li.classList.toggle('is-resaltado', j === i));
    if (foco) pop.querySelector('a')?.focus({ preventScroll: true });
  }
  function posicionar(pt) {
    if (esMovil()) { pop.style.left = ''; pop.style.top = ''; return; }
    const W = foto.clientWidth, H = foto.clientHeight;
    const pw = pop.offsetWidth || 270, ph = pop.offsetHeight || 80;
    const x = pt.x / 100 * W, y = pt.y / 100 * H;
    let left = x + 30;
    if (left + pw > W - 12) left = x - 30 - pw;
    let top = y - ph / 2;
    top = Math.max(12, Math.min(top, H - ph - 12));
    pop.style.left = `${Math.max(12, left)}px`;
    pop.style.top = `${top}px`;
  }
  function cerrar() {
    abierto = -1;
    pop.hidden = true;
    puntos.querySelectorAll('.amb-punto').forEach(b => b.setAttribute('aria-expanded', 'false'));
    lista.querySelectorAll('.amb-item').forEach(li => li.classList.remove('is-resaltado'));
  }

  puntos.addEventListener('click', e => {
    const b = e.target.closest('.amb-punto');
    if (!b) return;
    const i = Number(b.dataset.i);
    abierto === i ? cerrar() : abrir(i);
  });
  lista.addEventListener('click', e => {
    const n = e.target.closest('[data-punto]');
    if (n) { abrir(Number(n.dataset.punto)); if (esMovil()) foto.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'center' }); }
  });
  lista.addEventListener('mouseover', e => {
    const li = e.target.closest('.amb-item');
    if (li && !esMovil() && Number(li.dataset.i) !== abierto) abrir(Number(li.dataset.i), false);
  });
  // Agregar (lista y mini tarjeta)
  foto.parentElement.addEventListener('click', e => {
    const b = e.target.closest('[data-agregar]');
    if (b) addToCart(b.dataset.agregar);
    if (e.target.closest('.amb-pop__cerrar')) { const i = abierto; cerrar(); puntos.children[i]?.focus(); }
  });
  btnTodo.addEventListener('click', () => {
    const ids = amb.piezas.map(x => x.p.id);
    ids.slice(0, -1).forEach(id => cart.add(id));
    addToCart(ids[ids.length - 1]);   // agrega la última y abre el mini carrito
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && abierto > -1 && foto.contains(document.activeElement)) {
      const i = abierto; cerrar(); puntos.children[i]?.focus();
    }
  });
  document.addEventListener('click', e => {
    if (abierto > -1 && !foto.contains(e.target) && !lista.contains(e.target)) cerrar();
  });
  window.addEventListener('resize', () => { if (abierto > -1) posicionar(amb.piezas[abierto]); });

  pintar();
}

/* =====================================================================
   5 · ORIGEN · perfil de altitud SVG de los 6 talleres
   ===================================================================== */
function initPerfil() {
  const cont = $('#perfil');
  if (!cont || !TALLERES?.length) return;
  const ts = [...TALLERES].sort((a, b) => a.altitud - b.altitud);
  const min = ts[0].altitud, max = ts[ts.length - 1].altitud;
  const n = ts.length;
  // Coordenadas en % (x: centro de cada columna; y: 85 % = tierra baja … 33 % = altiplano)
  const pts = ts.map((t, i) => ({
    t, x: (i + 0.5) / n * 100,
    y: 85.3 - (max === min ? 0 : (t.altitud - min) / (max - min)) * 52.7
  }));
  const linea = pts.map(p => `${p.x.toFixed(2)},${p.y.toFixed(2)}`).join(' ');

  cont.innerHTML = `
    <div class="perfil__grafico">
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" role="img" aria-label="Perfil de altitud: de ${metros(min)} a ${metros(max)} metros">
        <polyline class="perfil__linea" points="${linea}"/>
      </svg>
      ${pts.map((p, i) => `<a class="perfil__punto" data-i="${i}" href="/taller?id=${esc(p.t.slug)}" style="left:${p.x}%;top:${p.y}%" aria-label="${esc(p.t.nombre)}, ${esc(p.t.ciudad)}: ${metros(p.t.altitud)} m">
        <span class="perfil__alt" aria-hidden="true"><span class="perfil__altm">${metros(p.t.altitud)} m</span><span class="perfil__num">${i + 1}</span></span></a>`).join('')}
    </div>
    <ol class="perfil__lista">
      ${pts.map((p, i) => `<li><a class="perfil__taller" data-i="${i}" href="/taller?id=${esc(p.t.slug)}">
        <span class="perfil__n" aria-hidden="true">${i + 1}</span>
        <span class="perfil__nombre">${esc(p.t.nombre)}</span>
        <span class="perfil__ciudad">${esc(p.t.ciudad)}<span class="solo-movil"> · ${esc(p.t.oficio)}</span></span>
        <span class="perfil__oficio">${esc(p.t.oficio)}</span>
        <span class="perfil__m">${metros(p.t.altitud)} m</span>
      </a></li>`).join('')}
    </ol>`;

  // Resalta punto y columna a la vez
  const marcar = (i, on) => cont.querySelectorAll(`[data-i="${i}"]`).forEach(el => el.classList.toggle('is-hover', on));
  cont.addEventListener('mouseover', e => { const el = e.target.closest('[data-i]'); if (el) marcar(el.dataset.i, true); });
  cont.addEventListener('mouseout', e => { const el = e.target.closest('[data-i]'); if (el) marcar(el.dataset.i, false); });
  cont.addEventListener('focusin', e => { const el = e.target.closest('[data-i]'); if (el) marcar(el.dataset.i, true); });
  cont.addEventListener('focusout', e => { const el = e.target.closest('[data-i]'); if (el) marcar(el.dataset.i, false); });
}

/* =====================================================================
   6 · HISTORIA DE TALLER (Casa Barro) · sello e imagen desde los datos
   ===================================================================== */
function initHistoria() {
  const t = tallerPorSlug('casa-barro');
  const img = $('#historia-img');
  if (t && img) {
    const fotos = [t.img, t.retrato, ...(t.imgs || [])].filter(Boolean);
    const elegida = fotos.find(f => /manos/.test(f)) || fotos.find(f => /ceramica/.test(f)) || t.img;
    if (elegida) img.src = elegida;
  }
  const enlaceSello = $('#historia-sello');
  if (enlaceSello && !enlaceSello.innerHTML.trim()) enlaceSello.innerHTML = sello();
}

/* =====================================================================
   7 · DIARIO (3 artículos)
   ===================================================================== */
function initDiario() {
  const cont = $('#diario');
  if (!cont || !ARTICULOS?.length) return;
  const preferidos = ['sopla', 'totora', 'cuidar'];
  const elegidos = [];
  preferidos.forEach(k => {
    const a = ARTICULOS.find(x => !elegidos.includes(x) && (x.slug.includes(k) || x.titulo.toLowerCase().includes(k)));
    if (a) elegidos.push(a);
  });
  ARTICULOS.forEach(a => { if (elegidos.length < 3 && !elegidos.includes(a)) elegidos.push(a); });

  cont.innerHTML = elegidos.slice(0, 3).map(a => `
    <a class="art-tarjeta" href="/articulo?id=${esc(a.slug)}">
      <span class="art-tarjeta__img">
        <img src="${esc(a.img)}" alt="" loading="lazy" decoding="async" width="842" height="600">
        <span class="art-tarjeta__leer" aria-hidden="true">Leer la historia →</span>
      </span>
      <span class="eyebrow">${esc(a.categoria)}</span>
      <h3 class="art-tarjeta__titulo">${esc(a.titulo)}</h3>
      <p class="art-tarjeta__resumen">${esc(a.resumen || '')}</p>
      <span class="art-tarjeta__lectura">Lectura de ${esc(a.lectura || '5 min')}</span>
    </a>`).join('');
}

/* =====================================================================
   8 · ASESORÍA · WhatsApp con mensaje
   ===================================================================== */
function initAsesoria() {
  const wa = $('#asesoria-wa');
  if (wa) wa.href = waLink('Hola, quiero agendar una asesoría de diseño gratis con artefacto.');
}

/* =====================================================================
   9 · SUSCRIPCIÓN · valida el correo y confirma (no se envía a ningún servidor)
   ===================================================================== */
function initSuscripcion() {
  const form = $('#form-suscripcion');
  if (!form) return;
  const input = $('#sus-correo'), msg = $('#sus-msg');
  const valido = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
  const limpiar = () => { input.removeAttribute('aria-invalid'); msg.textContent = ''; msg.className = 'ini-suscripcion__msg'; };

  input.addEventListener('input', () => { if (input.getAttribute('aria-invalid')) limpiar(); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = input.value.trim();
    if (!valido(v)) {
      input.setAttribute('aria-invalid', 'true');
      msg.className = 'ini-suscripcion__msg is-error';
      msg.textContent = v ? 'Revisa el correo: debe tener la forma nombre@correo.com.' : 'Escribe tu correo para suscribirte.';
      input.focus();
      return;
    }
    limpiar();
    try { localStorage.setItem('artefacto.suscripcion', JSON.stringify({ correo: v, fecha: new Date().toISOString() })); } catch { /* sin almacenamiento */ }
    msg.className = 'ini-suscripcion__msg is-ok';
    msg.textContent = `¡Listo! Te escribiremos a ${v} una vez al mes.`;
    form.classList.add('is-listo');
    input.value = '';
    toast('Suscripción confirmada: piezas nuevas y visitas de taller, una vez al mes.');
  });
}

/* ===================================================================== */
const pasos = [initHero, initCategorias, initVendidos, initAmbiente, initPerfil, initHistoria, initDiario, initAsesoria, initSuscripcion];
pasos.forEach(fn => { try { fn(); } catch (err) { console.error(`[inicio] ${fn.name}:`, err); } });
try { revealOnScroll(document); } catch { /* opcional */ }
