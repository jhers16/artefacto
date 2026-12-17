// Búsqueda (/buscar?q=)
import { qs, esc, breadcrumbs, revealOnScroll, waLink } from '/js/app.js?v=20261216b';
import { CATEGORIAS, PRODUCTOS, buscar } from '/js/data/productos.js?v=20261216b';
import { TALLERES } from '/js/data/talleres.js?v=20261216b';
import { ARTICULOS } from '/js/data/diario.js?v=20261216b';
import { crearMotor, cajonFiltros, htmlVacio, norm, ICONOS, ORDENES, catDe, tallerDe } from '/js/pages/catalogo.js?v=20261216b';

const POPULARES = ['silla', 'lámpara', 'totora', 'cerámica', 'manta', 'mesa de comedor'];
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const raiz = (t) => (t.length > 4 ? t.replace(/(es|s)$/, '') : t);
const tokens = (q) => norm(q).split(/[^a-z0-9ñ]+/).filter((t) => t.length > 1 && !['de', 'la', 'el', 'en', 'los', 'las', 'con', 'para', 'del', 'y'].includes(t)).map(raiz);

// Puntúa un texto por campos con peso; exige que TODAS las palabras aparezcan en algún campo.
function puntuar(campos, ts) {
  if (!ts.length) return 0;
  let total = 0;
  for (const t of ts) {
    let mejor = 0;
    campos.forEach(([txt, peso], k) => {
      const n = norm(txt);
      if (!n.includes(t)) return;
      const palabraInicio = new RegExp('(^|[^a-z0-9])' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(n);
      // bonus si el nombre (primer campo) empieza con la palabra buscada
      mejor = Math.max(mejor, peso * (palabraInicio ? 2 : 1) + (k === 0 && n.startsWith(t) ? 4 : 0));
    });
    if (!mejor) return 0;
    total += mejor;
  }
  return total;
}

function buscarProductos(q) {
  const ts = tokens(q);
  let deDatos = [];
  try { deDatos = (buscar(q) || []).filter(Boolean); } catch (e) { deDatos = []; }
  const puntos = new Map();
  PRODUCTOS.forEach((p) => {
    const c = catDe(p.cat), t = tallerDe(p.taller);
    const sub = c?.subs?.find((s) => s.slug === p.sub)?.nombre;
    const s = puntuar([
      [p.nombre, 6], [sub, 4], [c?.nombre, 3], [[].concat(p.material || []).join(' '), 3], [t?.nombre, 3], [t?.ciudad, 2],
      [(p.variantes || []).map((v) => v.nombre).join(' '), 2], [[].concat(p.ambientes || []).join(' '), 2], [p.descripcion, 1],
    ], ts);
    if (s) puntos.set(p.id, s);
  });
  // Orden por puntaje propio (pesa el nombre); lo que solo encuentre buscar() de los datos se suma al final
  deDatos.forEach((p, i) => { if (!puntos.has(p.id)) puntos.set(p.id, 0.5 - i / 1000); else puntos.set(p.id, puntos.get(p.id) + 0.01 * (deDatos.length - i)); });
  return PRODUCTOS.filter((p) => puntos.has(p.id)).sort((a, b) => puntos.get(b.id) - puntos.get(a.id));
}
function buscarTalleres(q) {
  const ts = tokens(q);
  return TALLERES.map((t) => [t, puntuar([[t.nombre, 6], [t.ciudad, 4], [t.oficio, 3], [[].concat(t.materiales || []).join(' '), 3], [t.intro, 1]], ts)])
    .filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}
function buscarArticulos(q) {
  const ts = tokens(q);
  return ARTICULOS.map((a) => {
    const cuerpo = (a.cuerpo || []).map((b) => b.x || '').join(' ');
    return [a, puntuar([[a.titulo, 6], [a.categoria, 3], [a.resumen, 2], [tallerDe(a.taller)?.nombre, 2], [cuerpo, 1]], ts)];
  }).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).map((x) => x[0]);
}

const fecha = (s) => {
  const d = new Date(s + 'T12:00:00');
  return isNaN(d) ? '' : d.toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' });
};
const tarjetaTaller = (t) => `
  <a class="res-taller reveal" href="/taller?id=${encodeURIComponent(t.slug)}">
    <span class="res-taller__img"><img src="${esc(t.img || t.imgs?.[0] || '')}" alt="${esc(t.nombre)}" loading="lazy" decoding="async"></span>
    <span class="res-taller__txt">
      <span class="eyebrow">${esc(t.ciudad)} · ${miles(t.altitud)} m</span>
      <span class="res-taller__nombre">${esc(t.nombre)}</span>
      <span class="res-taller__oficio">${esc(t.oficio || '')}</span>
      <span class="enlace">Conoce el taller ${ICONOS.flecha}</span>
    </span></a>`;
const tarjetaArticulo = (a) => `
  <a class="res-articulo reveal" href="/articulo?id=${encodeURIComponent(a.slug)}">
    <span class="res-articulo__img"><img src="${esc(a.img || '')}" alt="" loading="lazy" decoding="async"></span>
    <span class="eyebrow">${esc(a.categoria || 'Diario')}${a.lectura ? ' · ' + esc(a.lectura) : ''}</span>
    <span class="res-articulo__tit">${esc(a.titulo)}</span>
    <span class="res-articulo__res">${esc(a.resumen || '')}</span>
    <span class="res-articulo__fecha">${esc(fecha(a.fecha))}</span></a>`;

function formularioBusqueda(q) {
  return `<form class="busqueda__form" action="/buscar" role="search">
    <label class="visualmente-oculto" for="q-pagina">Buscar en artefacto</label>
    ${ICONOS.lupa}<input id="q-pagina" name="q" type="search" value="${esc(q)}" placeholder="Busca sillas, lámparas, talleres…" autocomplete="off">
    <button class="btn btn--primario btn--sm" type="submit">Buscar</button></form>`;
}
function sugerencias() {
  const circ = CATEGORIAS.map((c) => {
    const img = PRODUCTOS.find((p) => p.cat === c.slug)?.imgs?.[0] || c.img;
    return `<li><a class="cat-circulo" href="/catalogo?cat=${encodeURIComponent(c.slug)}">
      <span class="cat-circulo__img"><img src="${esc(img)}" alt="" loading="lazy" decoding="async"></span>
      <span class="cat-circulo__nombre">${esc(c.nombre)}</span>
      <span class="cat-circulo__n">${PRODUCTOS.filter((p) => p.cat === c.slug).length} piezas</span></a></li>`;
  }).join('');
  return `<div class="busqueda__sugerencias">
    <h2 class="h3">Búsquedas populares</h2>
    <ul class="busqueda__populares">${POPULARES.map((s) => `<li><a class="chip" href="/buscar?q=${encodeURIComponent(s)}">${esc(s)}</a></li>`).join('')}</ul>
    <h2 class="h3">Explora por categoría</h2>
    <nav class="cat-fila cat-fila--siempre" aria-label="Categorías"><ul>${circ}</ul></nav>
    <p class="busqueda__todo"><a class="enlace" href="/catalogo">Ver todo el catálogo ${ICONOS.flecha}</a> · <a class="enlace" href="/catalogo?novedades=1">Ver novedades ${ICONOS.flecha}</a></p>
  </div>`;
}
const filaFinal = () => `
  <aside class="busqueda__ayuda reveal">
    <span class="busqueda__ayuda-ico" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"/></svg></span>
    <div><h2 class="titulo-serif busqueda__ayuda-tit">¿No encuentras lo que buscas?</h2>
    <p>Escríbenos por WhatsApp: te ayudamos a encontrar la pieza o a encargarla a medida a uno de los seis talleres.</p></div>
    <a class="btn btn--primario" href="${waLink('Hola, busco una pieza en artefacto y no la encuentro en la web.')}" target="_blank" rel="noopener">Escribir por WhatsApp</a>
  </aside>`;

function iniciar() {
  const main = document.getElementById('main');
  const q = (qs('q') || '').trim();
  const migas = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Búsqueda' }]);

  if (!q) {
    document.title = 'Buscar · artefacto';
    main.innerHTML = `<div class="contenedor busqueda">${migas}
      <h1 class="busqueda__titulo">Buscar en artefacto</h1>${formularioBusqueda('')}${sugerencias()}${filaFinal()}</div>`;
    revealOnScroll(main);
    return;
  }

  const piezas = buscarProductos(q);
  const talleres = buscarTalleres(q);
  const articulos = buscarArticulos(q);
  const total = piezas.length + talleres.length + articulos.length;
  document.title = `«${q}» · Buscar · artefacto`;

  if (!total) {
    main.innerHTML = `<div class="contenedor busqueda">${migas}
      <h1 class="busqueda__titulo">Sin resultados para «${esc(q)}»</h1>
      <p class="busqueda__sub">Revisa la ortografía, usa una palabra más general (por ejemplo «silla» en vez de «silla roja») o explora las categorías.</p>
      ${formularioBusqueda(q)}${sugerencias()}${filaFinal()}</div>`;
    revealOnScroll(main);
    return;
  }

  const tabInicial = piezas.length ? 'piezas' : talleres.length ? 'talleres' : 'diario';
  const tab = (id, label, n) => `<button type="button" role="tab" id="tab-${id}" aria-controls="panel-${id}" aria-selected="${id === tabInicial}" tabindex="${id === tabInicial ? 0 : -1}" class="busqueda__tab">${label} <span>(${n})</span></button>`;

  main.innerHTML = `<div class="contenedor busqueda">${migas}
    <h1 class="busqueda__titulo"><span data-total>${total}</span> ${total === 1 ? 'resultado' : 'resultados'} para «${esc(q)}»</h1>
    </div>
    <div class="busqueda__tabs-wrap"><div class="contenedor"><div class="busqueda__tabs" role="tablist" aria-label="Tipo de resultado">
      ${tab('piezas', 'Piezas', piezas.length)}${tab('talleres', 'Talleres', talleres.length)}${tab('diario', 'Diario', articulos.length)}
    </div></div></div>
    <div class="contenedor busqueda">
      <section id="panel-piezas" role="tabpanel" aria-labelledby="tab-piezas" ${tabInicial === 'piezas' ? '' : 'hidden'}>
        ${piezas.length ? `
        <div class="busqueda__barra">
          <button type="button" class="btn btn--contorno btn--sm busqueda__filtros-btn" data-abrir-filtros aria-controls="filtros" aria-expanded="false">Filtros<span data-n-filtros></span> ${ICONOS.filtro}</button>
          <div class="busqueda__pills">
            ${[['categoria', 'Categoría'], ['taller', 'Taller'], ['material', 'Material'], ['precio', 'Precio'], ['disp', 'Disponibilidad']]
              .map(([g, l]) => `<button type="button" class="pill" data-abrir-filtros data-grupo-filtro="${g}" aria-controls="filtros" aria-expanded="false">${l}<span data-pill="${g}"></span> ${ICONOS.chevron}</button>`).join('')}
          </div>
          <p class="busqueda__n" data-contador aria-live="polite"></p>
          <div class="orden orden--simple" id="orden"></div>
        </div>
        <div class="cat-chips cat-chips--busqueda" id="filtros-chips"></div>
        <aside class="filtros filtros--cajon" id="filtros" aria-label="Filtros">
          <div class="filtros__cab">
            <h2 class="filtros__tit">Filtros</h2>
            <button type="button" class="limpiar-todo" data-limpiar>Limpiar todo</button>
            <button type="button" class="filtros__cerrar" data-cerrar-filtros aria-label="Cerrar filtros">${ICONOS.x}</button>
          </div>
          <div class="filtros__panel" id="filtros-panel"></div>
          <div class="filtros__pie"><button type="button" class="btn btn--primario btn--bloque" data-cerrar-filtros>Ver <span data-contador-btn></span></button></div>
        </aside>
        <div id="grilla"></div>
        <div class="paginacion" id="paginacion"></div>` : `<p class="busqueda__sub">Ninguna pieza coincide con «${esc(q)}», pero hay resultados en otras pestañas.</p>`}
      </section>
      <section id="panel-talleres" role="tabpanel" aria-labelledby="tab-talleres" ${tabInicial === 'talleres' ? '' : 'hidden'}>
        ${talleres.length ? `<div class="res-talleres">${talleres.map(tarjetaTaller).join('')}</div>` : `<p class="busqueda__sub">Ningún taller coincide con «${esc(q)}». <a class="enlace" href="/talleres">Ver los seis talleres ${ICONOS.flecha}</a></p>`}
      </section>
      <section id="panel-diario" role="tabpanel" aria-labelledby="tab-diario" ${tabInicial === 'diario' ? '' : 'hidden'}>
        ${articulos.length ? `<div class="res-articulos">${articulos.map(tarjetaArticulo).join('')}</div>` : `<p class="busqueda__sub">Ningún artículo coincide con «${esc(q)}». <a class="enlace" href="/diario">Ir al diario ${ICONOS.flecha}</a></p>`}
      </section>
      ${filaFinal()}
    </div>`;

  // Pestañas accesibles
  const tabs = [...main.querySelectorAll('[role=tab]')];
  const activar = (t, foco) => {
    tabs.forEach((x) => {
      const on = x === t;
      x.setAttribute('aria-selected', on); x.tabIndex = on ? 0 : -1;
      main.querySelector('#' + x.getAttribute('aria-controls')).hidden = !on;
    });
    if (foco) t.focus();
    revealOnScroll(main);
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => activar(t));
    t.addEventListener('keydown', (e) => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); activar(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });

  if (piezas.length) {
    const raiz = main.querySelector('#panel-piezas');
    const ordenes = [{ v: 'relevancia', l: 'Relevancia' }, ...ORDENES.slice(1)];
    crearMotor({
      raiz,
      base: piezas,
      facetas: ['categoria', 'taller', 'material', 'acabado', 'disp'],
      ordenes,
      porPagina: 12,
      abiertas: ['categoria', 'taller', 'material', 'precio', 'disp'],
      claseGrilla: 'grilla-productos--4',
      ui: {
        panel: raiz.querySelector('#filtros-panel'),
        chips: raiz.querySelector('#filtros-chips'),
        contadores: [...raiz.querySelectorAll('[data-contador]')],
        grilla: raiz.querySelector('#grilla'),
        paginacion: raiz.querySelector('#paginacion'),
        orden: raiz.querySelector('#orden'),
      },
      vacio: (n) => htmlVacio(n),
      onChange: (st, lista, n) => {
        raiz.querySelectorAll('[data-n-filtros]').forEach((el) => (el.textContent = n ? ` (${n})` : ''));
        raiz.querySelectorAll('[data-contador-btn]').forEach((el) => (el.textContent = `${lista.length} ${lista.length === 1 ? 'pieza' : 'piezas'}`));
        raiz.querySelectorAll('.limpiar-todo[data-limpiar]').forEach((el) => (el.hidden = !n));
        raiz.querySelectorAll('[data-pill]').forEach((el) => {
          const g = el.dataset.pill;
          const k = g === 'precio' ? (st.pmin != null || st.pmax != null ? 1 : 0) : st.sel[g]?.size || 0;
          el.textContent = k ? ` (${k})` : '';
          el.closest('.pill').classList.toggle('is-activo', !!k);
        });
      },
    });
    // Las pastillas de facetas que no existen en este conjunto se ocultan
    raiz.querySelectorAll('.pill[data-grupo-filtro]').forEach((b) => {
      if (!raiz.querySelector(`.f-grupo[data-grupo="${b.dataset.grupoFiltro}"]`)) b.hidden = true;
    });
    cajonFiltros(raiz.querySelector('#filtros'), [...raiz.querySelectorAll('[data-abrir-filtros]')]);
  }
  revealOnScroll(main);
}

iniciar();
