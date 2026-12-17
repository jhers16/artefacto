// Catálogo (/catalogo) + motor de filtros compartido con /buscar
import { productCard, bindCardEvents, revealOnScroll, formatBs, esc, breadcrumbs } from '/js/app.js?v=20261216b';
import { CATEGORIAS, PRODUCTOS } from '/js/data/productos.js?v=20261216b';
import { TALLERES } from '/js/data/talleres.js?v=20261216b';
import { AMBIENTES } from '/js/data/ambientes.js?v=20261216b';

/* ---------- utilidades ---------- */
export const norm = (s) => String(s ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim();
export const slugify = (s) => norm(s).replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
export const tallerDe = (slug) => TALLERES.find((t) => t.slug === slug);
export const catDe = (slug) => CATEGORIAS.find((c) => c.slug === slug);
const subNombre = (slug) => CATEGORIAS.flatMap((c) => c.subs || []).find((s) => s.slug === slug)?.nombre || slug;
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const arr = (v) => (v == null || v === '' ? [] : [].concat(v));
const materialesDe = (p) => [...new Set((p.materiales?.length ? p.materiales : arr(p.material)).map((m) => String(m)))];

export const ICONOS = {
  filtro: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>',
  orden: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4"/></svg>',
  chevron: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>',
  check: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  x: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  lupa: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  pin: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  flecha: '', // .enlace ya dibuja la flecha con ::after
};

export const ORDENES = [
  { v: 'relevancia', l: 'Recomendados' },
  { v: 'novedad', l: 'Novedades' },
  { v: 'precio-asc', l: 'Precio ↑ · menor a mayor' },
  { v: 'precio-desc', l: 'Precio ↓ · mayor a menor' },
  { v: 'entrega', l: 'Entrega más rápida' },
];

export function ordenar(lista, orden) {
  const l = lista.map((p, i) => [p, i]);
  const cmp = {
    'precio-asc': (a, b) => a[0].precio - b[0].precio || a[1] - b[1],
    'precio-desc': (a, b) => b[0].precio - a[0].precio || a[1] - b[1],
    novedad: (a, b) => (b[0].nuevo ? 1 : 0) - (a[0].nuevo ? 1 : 0) || a[1] - b[1],
    entrega: (a, b) => (a[0].estado === 'en-stock' ? 0 : 1) - (b[0].estado === 'en-stock' ? 0 : 1) || a[1] - b[1],
  }[orden];
  return cmp ? l.sort(cmp).map((x) => x[0]) : lista.slice();
}

/* ---------- definición de facetas ---------- */
const FACETAS = {
  categoria: {
    titulo: 'Categoría',
    valores: (p) => [p.cat],
    etiqueta: (v) => catDe(v)?.nombre || v,
    rango: (v) => CATEGORIAS.findIndex((c) => c.slug === v),
  },
  sub: {
    titulo: 'Tipo',
    valores: (p) => [p.sub],
    etiqueta: subNombre,
    rango: (v) => CATEGORIAS.flatMap((c) => (c.subs || []).map((s) => s.slug)).indexOf(v),
  },
  taller: {
    titulo: 'Taller / origen',
    valores: (p) => [p.taller],
    etiqueta: (v) => { const t = tallerDe(v); return t ? `${t.nombre} · ${t.ciudad}` : v; },
    chip: (v) => tallerDe(v)?.nombre || v,
  },
  material: {
    titulo: 'Material',
    valores: (p) => materialesDe(p).map(slugify),
    etiqueta: (v) => {
      for (const p of PRODUCTOS) for (const m of materialesDe(p)) if (slugify(m) === v) return m;
      return v;
    },
    buscador: true,
  },
  acabado: {
    titulo: 'Acabado',
    valores: (p) => (p.variantes || []).map((x) => slugify(x.nombre)),
    etiqueta: (v) => {
      for (const p of PRODUCTOS) for (const x of p.variantes || []) if (slugify(x.nombre) === v) return x.nombre;
      return v;
    },
    color: (v) => {
      for (const p of PRODUCTOS) for (const x of p.variantes || []) if (slugify(x.nombre) === v && x.hex) return x.hex;
      return '#E3E9E2';
    },
    swatch: true,
  },
  disp: {
    titulo: 'Disponibilidad',
    valores: (p) => [p.estado],
    etiqueta: (v) => (v === 'en-stock' ? 'En stock' : 'Bajo pedido'),
    rango: (v) => (v === 'en-stock' ? 0 : 1),
  },
};

/* ---------- motor ----------
   crearMotor({ base, facetas:[…], orden, ui:{…}, onChange })
   La UI está compuesta por contenedores ya presentes en el DOM:
   panel (facetas), chips, contador(es), grilla, paginacion, ordenBtn/ordenMenu.
*/
export function crearMotor(cfg) {
  const { base, facetas, ui } = cfg;
  const porPagina = cfg.porPagina || 12;
  const ordenes = cfg.ordenes || ORDENES;
  const st = { sel: {}, pmin: null, pmax: null, orden: cfg.orden || 'relevancia', visibles: porPagina };
  facetas.forEach((f) => (st.sel[f] = new Set()));

  const precios = base.map((p) => p.precio);
  const PMIN = precios.length ? Math.floor(Math.min(...precios) / 50) * 50 : 0;
  const PMAX = precios.length ? Math.ceil(Math.max(...precios) / 50) * 50 : 1000;

  // Inicializar desde la URL
  const params = new URLSearchParams(location.search);
  facetas.forEach((f) => {
    const raw = params.get(cfg.paramDe?.[f] || f);
    if (raw) raw.split(',').filter(Boolean).forEach((v) => st.sel[f].add(v));
  });
  const pr = params.get('precio');
  if (pr) {
    const [a, b] = pr.includes('-') ? pr.split('-') : ['', pr];
    if (a && !isNaN(+a)) st.pmin = Math.max(PMIN, +a);
    if (b && !isNaN(+b)) st.pmax = Math.min(PMAX, +b);
    if (st.pmin != null && st.pmin <= PMIN) st.pmin = null;
    if (st.pmax != null && st.pmax >= PMAX) st.pmax = null;
  }
  const ord = params.get('orden');
  if (ord && ordenes.some((o) => o.v === ord)) st.orden = ord;

  function coincide(p, excepto) {
    for (const f of facetas) {
      if (f === excepto || !st.sel[f].size) continue;
      const vals = FACETAS[f].valores(p);
      if (!vals.some((v) => st.sel[f].has(v))) return false;
    }
    if (excepto !== 'precio') {
      if (st.pmin != null && p.precio < st.pmin) return false;
      if (st.pmax != null && p.precio > st.pmax) return false;
    }
    return true;
  }
  const resultados = () => ordenar(base.filter((p) => coincide(p)), st.orden);
  const nActivos = () => facetas.reduce((n, f) => n + st.sel[f].size, 0) + (st.pmin != null || st.pmax != null ? 1 : 0);

  // Opciones de cada faceta (a partir del conjunto base)
  const opciones = {};
  facetas.forEach((f) => {
    const m = new Map();
    base.forEach((p) => FACETAS[f].valores(p).forEach((v) => v && m.set(v, (m.get(v) || 0) + 1)));
    st.sel[f].forEach((v) => m.has(v) || m.set(v, 0));
    let ops = [...m.keys()];
    const r = FACETAS[f].rango;
    ops.sort((a, b) => (r ? r(a) - r(b) : 0) || m.get(b) - m.get(a) || String(a).localeCompare(b));
    opciones[f] = ops;
  });

  /* ---- panel de facetas ---- */
  function htmlFaceta(f, abierta) {
    const F = FACETAS[f];
    const ops = opciones[f];
    if (!ops.length || (ops.length < 2 && !st.sel[f].size && f !== 'disp')) return '';
    const limite = F.buscador && ops.length > 6 ? 6 : Infinity;
    const items = ops.map((v, i) => {
      const id = `f-${f}-${slugify(v)}`;
      const oculto = i >= limite ? ' hidden data-extra' : '';
      if (F.swatch) {
        return `<label class="f-swatch"${oculto} for="${id}">
          <input type="checkbox" id="${id}" data-f="${f}" value="${esc(v)}">
          <span class="f-swatch__c" style="background:${esc(F.color(v))}"></span>
          <span class="f-swatch__l">${esc(F.etiqueta(v))}</span></label>`;
      }
      return `<label class="check f-op"${oculto} for="${id}" data-nombre="${esc(norm(F.etiqueta(v)))}">
        <input type="checkbox" id="${id}" data-f="${f}" value="${esc(v)}">
        <span class="f-op__l">${esc(F.etiqueta(v))}</span>
        <span class="check__n f-op__n"></span></label>`;
    }).join('');
    const buscador = limite < Infinity
      ? `<div class="f-buscar">${ICONOS.lupa}<input type="search" placeholder="Buscar ${esc(F.titulo.toLowerCase())}" aria-label="Buscar ${esc(F.titulo.toLowerCase())}" data-buscar="${f}"></div>` : '';
    const mas = limite < Infinity
      ? `<button type="button" class="f-mas enlace-simple" data-mas="${f}" aria-expanded="false">Ver más (${ops.length - limite}) ${ICONOS.chevron}</button>` : '';
    return `<details class="f-grupo" data-grupo="${f}"${abierta ? ' open' : ''}>
      <summary><span>${esc(F.titulo)} <span class="f-grupo__n" data-activos="${f}"></span></span><span class="f-grupo__ico" aria-hidden="true"></span></summary>
      <div class="f-grupo__cuerpo${F.swatch ? ' f-swatches' : ''}">${buscador}${items}${mas}</div></details>`;
  }
  function htmlPrecio(abierta) {
    if (PMAX - PMIN < 100) return '';
    return `<details class="f-grupo" data-grupo="precio"${abierta ? ' open' : ''}>
      <summary><span>Precio <span class="f-grupo__n" data-activos="precio"></span></span><span class="f-grupo__ico" aria-hidden="true"></span></summary>
      <div class="f-grupo__cuerpo">
        <div class="f-precio">
          <label class="f-precio__campo"><span>Mínimo</span><span class="f-precio__in"><b>Bs</b><input type="number" inputmode="numeric" min="${PMIN}" max="${PMAX}" step="50" data-pmin></span></label>
          <label class="f-precio__campo"><span>Máximo</span><span class="f-precio__in"><b>Bs</b><input type="number" inputmode="numeric" min="${PMIN}" max="${PMAX}" step="50" data-pmax></span></label>
        </div>
        <div class="f-rango" style="--a:0%;--b:100%">
          <input type="range" min="${PMIN}" max="${PMAX}" step="50" data-rmin aria-label="Precio mínimo">
          <input type="range" min="${PMIN}" max="${PMAX}" step="50" data-rmax aria-label="Precio máximo">
        </div>
      </div></details>`;
  }

  function pintarPanel() {
    if (!ui.panel) return;
    const abiertas = cfg.abiertas || facetas.concat('precio');
    ui.panel.innerHTML = facetas.map((f) => (f === 'disp' ? htmlPrecio(abiertas.includes('precio')) : '') + htmlFaceta(f, abiertas.includes(f))).join('')
      + (facetas.includes('disp') ? '' : htmlPrecio(abiertas.includes('precio')));
    ui.panel.addEventListener('change', (e) => {
      const t = e.target;
      if (t.matches('input[type=checkbox][data-f]')) {
        const s = st.sel[t.dataset.f];
        t.checked ? s.add(t.value) : s.delete(t.value);
        actualizar(true);
      } else if (t.matches('[data-pmin],[data-pmax]')) {
        let a = +ui.panel.querySelector('[data-pmin]').value || PMIN;
        let b = +ui.panel.querySelector('[data-pmax]').value || PMAX;
        a = Math.max(PMIN, Math.min(a, PMAX)); b = Math.max(PMIN, Math.min(b, PMAX));
        if (a > b) [a, b] = [b, a];
        st.pmin = a > PMIN ? a : null; st.pmax = b < PMAX ? b : null;
        actualizar(true);
      } else if (t.matches('[data-rmin],[data-rmax]')) {
        fijarRango(t);
        actualizar(true);
      }
    });
    ui.panel.addEventListener('input', (e) => {
      const t = e.target;
      if (t.matches('[data-rmin],[data-rmax]')) fijarRango(t, true);
      if (t.matches('[data-buscar]')) {
        const q = norm(t.value);
        const g = t.closest('.f-grupo__cuerpo');
        g.querySelectorAll('.f-op').forEach((op) => { op.hidden = q ? !op.dataset.nombre.includes(q) : op.hasAttribute('data-extra') && !g.classList.contains('is-todo'); });
        const mas = g.querySelector('[data-mas]'); if (mas) mas.hidden = !!q;
      }
    });
    ui.panel.addEventListener('click', (e) => {
      const b = e.target.closest('[data-mas]');
      if (!b) return;
      const g = b.closest('.f-grupo__cuerpo');
      const abrir = !g.classList.contains('is-todo');
      g.classList.toggle('is-todo', abrir);
      g.querySelectorAll('[data-extra]').forEach((op) => (op.hidden = !abrir));
      b.setAttribute('aria-expanded', abrir);
      b.innerHTML = abrir ? `Ver menos ${ICONOS.chevron}` : `Ver más (${g.querySelectorAll('[data-extra]').length}) ${ICONOS.chevron}`;
    });
  }
  function fijarRango(t, soloVista) {
    const rmin = ui.panel.querySelector('[data-rmin]'), rmax = ui.panel.querySelector('[data-rmax]');
    let a = +rmin.value, b = +rmax.value;
    if (a > b) { if (t === rmin) a = b; else b = a; rmin.value = a; rmax.value = b; }
    ui.panel.querySelector('[data-pmin]').value = a;
    ui.panel.querySelector('[data-pmax]').value = b;
    pintarRango(a, b);
    if (!soloVista) { st.pmin = a > PMIN ? a : null; st.pmax = b < PMAX ? b : null; }
  }
  function pintarRango(a, b) {
    const r = ui.panel.querySelector('.f-rango');
    if (!r) return;
    r.style.setProperty('--a', ((a - PMIN) / (PMAX - PMIN)) * 100 + '%');
    r.style.setProperty('--b', ((b - PMIN) / (PMAX - PMIN)) * 100 + '%');
  }

  function sincronizarPanel() {
    if (!ui.panel) return;
    facetas.forEach((f) => {
      // contadores: cuántos quedarían eligiendo esa opción con el resto de filtros
      const sub = base.filter((p) => coincide(p, f));
      const cuenta = new Map();
      sub.forEach((p) => FACETAS[f].valores(p).forEach((v) => cuenta.set(v, (cuenta.get(v) || 0) + 1)));
      ui.panel.querySelectorAll(`input[data-f="${f}"]`).forEach((inp) => {
        inp.checked = st.sel[f].has(inp.value);
        const n = cuenta.get(inp.value) || 0;
        const lab = inp.closest('label');
        lab.classList.toggle('is-cero', !n && !inp.checked);
        const span = lab.querySelector('.f-op__n'); if (span) span.textContent = n;
      });
      const act = ui.panel.querySelector(`[data-activos="${f}"]`);
      if (act) act.textContent = st.sel[f].size ? `(${st.sel[f].size})` : '';
    });
    const a = st.pmin ?? PMIN, b = st.pmax ?? PMAX;
    const pm = ui.panel.querySelector('[data-pmin]');
    if (pm) {
      pm.value = a; ui.panel.querySelector('[data-pmax]').value = b;
      ui.panel.querySelector('[data-rmin]').value = a; ui.panel.querySelector('[data-rmax]').value = b;
      pintarRango(a, b);
      ui.panel.querySelector('[data-activos="precio"]').textContent = st.pmin != null || st.pmax != null ? '(1)' : '';
    }
  }

  /* ---- chips de filtros activos ---- */
  function pintarChips() {
    if (!ui.chips) return;
    const chips = [];
    facetas.forEach((f) => st.sel[f].forEach((v) => {
      const F = FACETAS[f];
      chips.push(`<button type="button" class="chip chip--filtro" data-quitar="${f}" data-v="${esc(v)}" aria-label="Quitar filtro ${esc((F.chip || F.etiqueta)(v))}">${esc((F.chip || F.etiqueta)(v))} ${ICONOS.x}</button>`);
    }));
    if (st.pmin != null || st.pmax != null) {
      chips.push(`<button type="button" class="chip chip--filtro" data-quitar="precio" aria-label="Quitar filtro de precio">${formatBs(st.pmin ?? PMIN)} – ${formatBs(st.pmax ?? PMAX)} ${ICONOS.x}</button>`);
    }
    if (chips.length) chips.push('<button type="button" class="limpiar-todo" data-limpiar>Limpiar todo</button>');
    ui.chips.innerHTML = chips.join('');
    ui.chips.hidden = !chips.length;
  }

  function quitar(f, v) {
    if (f === 'precio') { st.pmin = st.pmax = null; } else st.sel[f].delete(v);
    actualizar(true);
  }
  function limpiar() {
    facetas.forEach((f) => st.sel[f].clear());
    st.pmin = st.pmax = null;
    actualizar(true);
  }
  document.addEventListener('click', (e) => {
    const q = e.target.closest('[data-quitar]');
    if (q && cfg.raiz.contains(q)) { quitar(q.dataset.quitar, q.dataset.v); return; }
    const l = e.target.closest('[data-limpiar]');
    if (l && (cfg.raiz.contains(l) || ui.panel?.contains(l))) limpiar();
  });

  /* ---- ordenar ---- */
  function pintarOrden() {
    if (!ui.orden) return;
    const actual = ordenes.find((o) => o.v === st.orden) || ordenes[0];
    ui.orden.innerHTML = `
      <button type="button" class="orden__btn" aria-haspopup="listbox" aria-expanded="false" aria-controls="orden-lista">
        ${ICONOS.orden}<span class="orden__txt">Ordenar<span class="orden__por">: ${esc(actual.l.replace(/ ·.*/, ''))}</span></span>${ICONOS.chevron}</button>
      <div class="orden__menu" id="orden-lista" hidden>
        <p class="orden__tit eyebrow">Ordenar por</p>
        <ul role="listbox" aria-label="Ordenar por">
          ${ordenes.map((o) => `<li><button type="button" role="option" data-orden="${o.v}" aria-selected="${o.v === st.orden}">${esc(o.l)}${o.v === st.orden ? ICONOS.check : ''}</button></li>`).join('')}
        </ul></div>`;
  }
  if (ui.orden) {
    pintarOrden();
    ui.orden.addEventListener('click', (e) => {
      const btn = e.target.closest('.orden__btn');
      const op = e.target.closest('[data-orden]');
      if (btn) { abrirOrden(btn.getAttribute('aria-expanded') !== 'true'); return; }
      if (op) { st.orden = op.dataset.orden; abrirOrden(false); pintarOrden(); actualizar(true); ui.orden.querySelector('.orden__btn').focus(); }
    });
    document.addEventListener('click', (e) => { if (!ui.orden.contains(e.target) && !e.target.closest('[data-abrir-orden]')) abrirOrden(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') abrirOrden(false); });
    document.querySelectorAll('[data-abrir-orden]').forEach((b) => b.addEventListener('click', () => abrirOrden(true)));
  }
  function abrirOrden(abrir) {
    const b = ui.orden.querySelector('.orden__btn'), m = ui.orden.querySelector('.orden__menu');
    if (!b) return;
    b.setAttribute('aria-expanded', abrir);
    m.hidden = !abrir;
    ui.orden.classList.toggle('is-abierto', abrir);
    if (abrir) m.querySelector('[aria-selected="true"]')?.focus({ preventScroll: true });
  }

  /* ---- grilla + paginación ---- */
  let ultimo = [];
  function pintarGrilla() {
    const lista = resultados();
    ultimo = lista;
    const n = lista.length;
    (ui.contadores || []).forEach((el) => (el.textContent = `${n} ${n === 1 ? 'pieza' : 'piezas'}`));
    if (!n) {
      ui.grilla.innerHTML = cfg.vacio ? cfg.vacio(nActivos()) : '';
      ui.paginacion.innerHTML = '';
      return lista;
    }
    const vis = lista.slice(0, st.visibles);
    const html = vis.map((p) => productCard(p));
    const extra = cfg.insertar ? cfg.insertar(lista) : null;
    if (extra && vis.length > 4) html.splice(3, 0, extra);
    const cont = document.createElement('div');
    cont.className = 'grilla-productos' + (cfg.claseGrilla ? ' ' + cfg.claseGrilla : '');
    cont.innerHTML = html.join('');
    ui.grilla.replaceChildren(cont);
    bindCardEvents(cont);
    revealOnScroll(cont);
    const m = vis.length;
    ui.paginacion.innerHTML = `<p class="paginacion__txt" aria-live="polite">Mostrando ${m} de ${n}</p>
      <div class="paginacion__barra" aria-hidden="true"><span style="width:${(m / n) * 100}%"></span></div>
      ${m < n ? `<button type="button" class="btn btn--contorno paginacion__btn" data-mas-productos>Mostrar más</button>` : ''}`;
    return lista;
  }
  ui.paginacion.addEventListener('click', (e) => {
    if (!e.target.closest('[data-mas-productos]')) return;
    const antes = st.visibles;
    st.visibles += porPagina;
    pintarGrilla();
    // foco a la primera tarjeta nueva (accesibilidad)
    const nuevas = ui.grilla.querySelectorAll('.grilla-productos > :not(.cita-taller)');
    nuevas[antes]?.querySelector('a')?.focus({ preventScroll: true });
  });

  function urlActual() {
    const p = new URLSearchParams(location.search);
    facetas.forEach((f) => {
      const k = cfg.paramDe?.[f] || f;
      if (cfg.fijos?.includes(k)) return;
      st.sel[f].size ? p.set(k, [...st.sel[f]].join(',')) : p.delete(k);
    });
    if (st.pmin != null || st.pmax != null) p.set('precio', `${st.pmin ?? PMIN}-${st.pmax ?? PMAX}`); else p.delete('precio');
    st.orden !== (cfg.orden || 'relevancia') ? p.set('orden', st.orden) : p.delete('orden');
    const s = p.toString().replace(/%2C/g, ',');
    return location.pathname + (s ? '?' + s : '') + location.hash;
  }

  function actualizar(cambio) {
    if (cambio) st.visibles = porPagina;
    sincronizarPanel();
    pintarChips();
    const lista = pintarGrilla();
    if (cambio) history.replaceState(null, '', urlActual());
    cfg.onChange?.(st, lista, nActivos());
  }

  pintarPanel();
  actualizar(false);

  return {
    estado: st,
    resultados: () => ultimo,
    nActivos,
    limpiar,
    alternar(f, v, solo) {
      const s = st.sel[f];
      if (solo) { const ya = s.has(v) && s.size === 1; s.clear(); if (!ya && v) s.add(v); } else s.has(v) ? s.delete(v) : s.add(v);
      actualizar(true);
    },
    refrescar: () => actualizar(false),
  };
}

/* ---------- cajón de filtros (móvil / búsqueda) ---------- */
export function cajonFiltros(aside, botones) {
  const overlay = document.createElement('div');
  overlay.className = 'filtros-overlay';
  overlay.hidden = true;
  document.body.appendChild(overlay);
  let previo = null;
  const abrir = (grupo) => {
    previo = document.activeElement;
    aside.classList.add('is-abierto');
    overlay.hidden = false;
    document.body.classList.add('sin-scroll');
    botones.forEach((b) => b.setAttribute('aria-expanded', 'true'));
    if (grupo) {
      aside.querySelectorAll('.f-grupo').forEach((d) => (d.open = d.dataset.grupo === grupo));
      aside.querySelector(`[data-grupo="${grupo}"]`)?.scrollIntoView({ block: 'start' });
    }
    setTimeout(() => aside.querySelector('.filtros__cerrar')?.focus(), 50);
  };
  const cerrar = () => {
    if (!aside.classList.contains('is-abierto')) return;
    aside.classList.remove('is-abierto');
    overlay.hidden = true;
    document.body.classList.remove('sin-scroll');
    botones.forEach((b) => b.setAttribute('aria-expanded', 'false'));
    previo?.focus?.({ preventScroll: true });
  };
  botones.forEach((b) => b.addEventListener('click', () => abrir(b.dataset.grupoFiltro)));
  overlay.addEventListener('click', cerrar);
  aside.querySelectorAll('[data-cerrar-filtros]').forEach((b) => b.addEventListener('click', cerrar));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') cerrar(); });
  return { abrir, cerrar };
}

export function htmlVacio(nActivos, extra = '') {
  return `<div class="estado-vacio">
    <p class="eyebrow">Sin resultados</p>
    <span class="estado-vacio__ico">${ICONOS.lupa}</span>
    <h2 class="estado-vacio__tit">Ninguna pieza coincide</h2>
    <p>${nActivos ? 'Prueba quitar un filtro o ampliar el rango de precio.' : 'Todavía no hay piezas aquí.'}</p>
    <div class="estado-vacio__acciones">
      ${nActivos ? '<button type="button" class="btn btn--contorno" data-limpiar>Limpiar filtros</button>' : ''}
      ${extra}
    </div></div>`;
}

/* ========== Página /catalogo ========== */
const LEMAS = {
  mobiliario: 'Piezas para quedarse por generaciones.',
  iluminacion: 'Luz cálida con oficio.',
  decoracion: 'Objetos con la huella de quien los hizo.',
  textiles: 'Abrigo tejido en el altiplano.',
};
const CITAS = {
  mobiliario: { taller: 'estudio-pirai', texto: '«La madera nos dice qué quiere ser; nosotros solo escuchamos.»', autor: 'Maestro carpintero' },
  iluminacion: { taller: 'luz-de-valle', texto: '«El vidrio se sopla en un solo aliento: cada lámpara guarda el suyo.»', autor: 'Maestro vidriero' },
  decoracion: { taller: 'casa-barro', texto: '«La tierra roja del valle ya trae el color; nosotros solo le damos forma.»', autor: 'Ceramista' },
  textiles: { taller: 'colectivo-totora', texto: '«Cada manta lleva una semana de telar y toda una vida de oficio.»', autor: 'Tejedora' },
};
const tallerPorNombre = (s) => tallerDe(s) || TALLERES.find((t) => norm(t.nombre).includes(norm(s).replace(/-/g, ' ')));

export function htmlCitaTaller(cita, t) {
  if (!t) return '';
  const img = (t.imgs && t.imgs[1]) || t.img || (t.imgs && t.imgs[0]);
  const crudo = t.citaCatalogo || cita?.texto || t.cita || '';
  const texto = crudo ? `«${String(crudo).replace(/^[«"“]|[»"”]$/g, '')}»` : '';
  if (!texto) return '';
  const autor = t.autorCatalogo ? String(t.autorCatalogo).split(' · ')[0] : (cita?.autor || t.autor || 'Taller');
  return `<aside class="cita-taller" aria-label="Desde el taller">
    <div class="cita-taller__img"><img src="${esc(img)}" alt="${esc(t.nombre)}, en el taller" loading="lazy" decoding="async"></div>
    <div class="cita-taller__txt">
      <p class="eyebrow">Desde el taller</p>
      <blockquote class="cita-taller__cita">${esc(texto)}</blockquote>
      <p class="cita-taller__autor">${esc(autor)} · ${esc(t.nombre)}</p>
      <p class="cita-taller__lugar">${ICONOS.pin} ${esc(t.ciudad)} · ${miles(t.altitud)} m</p>
      <a class="enlace" href="/taller?id=${encodeURIComponent(t.slug)}">Conoce el taller ${ICONOS.flecha}</a>
    </div></aside>`;
}

function iniciarCatalogo() {
  const main = document.getElementById('main');
  const p = new URLSearchParams(location.search);
  const cat = catDe(p.get('cat'));
  const amb = AMBIENTES.find((a) => a.slug === p.get('ambiente'));
  const nov = p.get('novedades') === '1' || p.get('novedades') === 'true';
  const lim = !nov && (p.get('limitada') === '1' || p.get('limitada') === 'true');
  const tallerParam = (p.get('taller') || '').split(',').filter(Boolean);
  const tallerSolo = !cat && !amb && !nov && !lim && tallerParam.length === 1 ? tallerDe(tallerParam[0]) : null;

  let base = PRODUCTOS.slice();
  if (cat) base = base.filter((x) => x.cat === cat.slug);
  if (amb) base = base.filter((x) => arr(x.ambientes).includes(amb.slug));
  if (nov) base = base.filter((x) => x.nuevo);
  if (lim) base = base.filter((x) => x.edicionLimitada);
  if (tallerSolo) base = base.filter((x) => x.taller === tallerSolo.slug);

  const modo = cat ? 'cat' : amb ? 'ambiente' : nov ? 'novedades' : lim ? 'limitada' : tallerSolo ? 'taller' : 'todo';
  let titulo, desc, lema, img, migas;
  const primeraImg = (l) => { const x = l.find((y) => y.imgs?.length); return x ? (x.thumbs?.[0] || x.imgs[0]) : undefined; };
  if (modo === 'cat') {
    titulo = cat.nombre; desc = cat.desc; lema = cat.lema || LEMAS[cat.slug] || ''; img = cat.banner || cat.img || primeraImg(base);
    migas = [{ label: 'Inicio', href: '/' }, { label: cat.nombre }];
  } else if (modo === 'ambiente') {
    titulo = amb.nombre; desc = amb.texto || amb.desc || 'Piezas hechas a mano que conviven bien en este ambiente: elige una o completa el espacio entero.'; lema = amb.titulo || ''; img = amb.img || primeraImg(base);
    migas = [{ label: 'Inicio', href: '/' }, { label: 'Catálogo', href: '/catalogo' }, { label: amb.nombre }];
  } else if (modo === 'novedades') {
    titulo = 'Novedades'; desc = 'Lo último que salió de los seis talleres: piezas nuevas en mobiliario, iluminación, decoración y textiles.'; lema = 'Recién salidas del taller.'; img = base.find((x) => x.imgs?.length)?.imgs[0];
    migas = [{ label: 'Inicio', href: '/' }, { label: 'Novedades' }];
  } else if (modo === 'limitada') {
    titulo = 'Ediciones limitadas'; desc = 'Series cortas y numeradas: cuando se termina la tirada, la pieza no vuelve a hacerse igual.'; lema = 'Pocas piezas, cada una con su número.'; img = primeraImg(base);
    migas = [{ label: 'Inicio', href: '/' }, { label: 'Catálogo', href: '/catalogo' }, { label: 'Ediciones limitadas' }];
  } else if (modo === 'taller') {
    titulo = `Piezas de ${tallerSolo.nombre}`; desc = tallerSolo.intro || tallerSolo.oficio || ''; lema = `${tallerSolo.oficio ? tallerSolo.oficio + ' · ' : ''}${tallerSolo.ciudad}, ${miles(tallerSolo.altitud)} m`; img = tallerSolo.img || primeraImg(base);
    migas = [{ label: 'Inicio', href: '/' }, { label: 'Talleres', href: '/talleres' }, { label: tallerSolo.nombre, href: `/taller?id=${encodeURIComponent(tallerSolo.slug)}` }, { label: 'Piezas' }];
  } else {
    titulo = 'Todo el catálogo'; desc = 'Mobiliario, iluminación, decoración y textiles hechos a mano por seis talleres, de la tierra baja al altiplano.'; lema = 'Diseño de autor hecho a mano en Bolivia.'; img = CATEGORIAS[0]?.banner || CATEGORIAS[0]?.img || primeraImg(base);
    migas = [{ label: 'Inicio', href: '/' }, { label: 'Catálogo' }];
  }
  document.title = `${titulo} · artefacto`;

  // Fila de subcategorías / categorías
  let fila = [];
  if (modo === 'cat') {
    fila = (cat.subs || []).map((s) => {
      const l = base.filter((x) => x.sub === s.slug);
      return { f: 'sub', v: s.slug, nombre: s.nombre, n: l.length, img: s.img || primeraImg(l) };
    }).filter((x) => x.n);
  } else {
    fila = CATEGORIAS.map((c) => {
      const l = base.filter((x) => x.cat === c.slug);
      return { f: modo === 'todo' ? null : 'categoria', v: c.slug, nombre: c.nombre, n: l.length, img: (modo === 'todo' && c.img) || primeraImg(l) || c.img };
    }).filter((x) => x.n);
  }
  const filaF = fila[0]?.f;

  const facetas = modo === 'cat' ? ['sub', 'taller', 'material', 'acabado', 'disp']
    : modo === 'taller' ? ['categoria', 'sub', 'material', 'acabado', 'disp']
    : ['categoria', 'taller', 'material', 'acabado', 'disp'];

  const circulo = (x) => {
    const inner = `<span class="cat-circulo__img"><img src="${esc(x.img || '')}" alt="" loading="lazy" decoding="async"></span>
      <span class="cat-circulo__nombre">${esc(x.nombre)}</span><span class="cat-circulo__n">${x.n} ${x.n === 1 ? 'pieza' : 'piezas'}</span>`;
    return x.f
      ? `<li><button type="button" class="cat-circulo" data-fila="${x.f}" data-v="${esc(x.v)}" aria-pressed="false">${inner}</button></li>`
      : `<li><a class="cat-circulo" href="/catalogo?cat=${encodeURIComponent(x.v)}">${inner}</a></li>`;
  };
  const chipFila = (x) => x.f
    ? `<li><button type="button" class="chip chip--fila" data-fila="${x.f}" data-v="${esc(x.v)}" aria-pressed="false">${esc(x.nombre)}</button></li>`
    : `<li><a class="chip chip--fila" href="/catalogo?cat=${encodeURIComponent(x.v)}">${esc(x.nombre)}</a></li>`;

  main.innerHTML = `
  <div class="contenedor catalogo">
    ${breadcrumbs(migas)}
    <header class="cat-cabecera">
      <div class="cat-cabecera__txt">
        <div class="cat-cabecera__fila"><h1 class="cat-cabecera__titulo">${esc(titulo)}</h1><span class="cat-cabecera__n" data-contador></span></div>
        ${desc ? `<p class="cat-cabecera__desc">${esc(desc)}</p>` : ''}
        ${lema ? `<p class="cat-cabecera__lema titulo-serif">${esc(lema)}</p>` : ''}
        ${modo === 'taller' ? `<a class="enlace" href="/taller?id=${encodeURIComponent(tallerSolo.slug)}">Conoce el taller ${ICONOS.flecha}</a>` : ''}
      </div>
      ${img ? `<div class="cat-cabecera__img"><img src="${esc(img)}" alt="" width="600" height="180" decoding="async" fetchpriority="high"></div>` : ''}
    </header>
    ${fila.length > 1 ? `
    <nav class="cat-fila" aria-label="${modo === 'cat' ? 'Subcategorías' : 'Categorías'}"><ul>${fila.map(circulo).join('')}</ul></nav>
    <nav class="cat-chips-fila" aria-label="${modo === 'cat' ? 'Subcategorías' : 'Categorías'}"><ul>
      ${filaF ? `<li><button type="button" class="chip chip--fila" data-fila="${filaF}" data-v="" aria-pressed="false">Todo</button></li>` : ''}
      ${fila.map(chipFila).join('')}</ul></nav>` : ''}
    <div class="cat-barra-movil">
      <button type="button" class="cat-barra-movil__btn" data-abrir-filtros aria-controls="filtros" aria-expanded="false">${ICONOS.filtro} <span>Filtrar<span data-n-filtros></span></span></button>
      <button type="button" class="cat-barra-movil__btn" data-abrir-orden>${ICONOS.orden} <span>Ordenar</span></button>
    </div>
    <div class="cat-layout">
      <aside class="filtros" id="filtros" aria-label="Filtros">
        <div class="filtros__cab">
          <h2 class="filtros__tit">Filtros</h2>
          <button type="button" class="limpiar-todo" data-limpiar>Limpiar todo</button>
          <button type="button" class="filtros__cerrar" data-cerrar-filtros aria-label="Cerrar filtros">${ICONOS.x}</button>
        </div>
        <div class="filtros__panel" id="filtros-panel"></div>
        <div class="filtros__pie"><button type="button" class="btn btn--primario btn--bloque" data-cerrar-filtros>Ver <span data-contador-btn></span></button></div>
      </aside>
      <section class="cat-resultados" aria-labelledby="t-piezas">
        <h2 class="sr-only" id="t-piezas">Piezas</h2>
        <div class="cat-toolbar">
          <p class="cat-toolbar__n" data-contador aria-live="polite"></p>
          <div class="cat-chips" id="filtros-chips"></div>
          <div class="orden" id="orden"></div>
        </div>
        <div id="grilla"></div>
        <div class="paginacion" id="paginacion"></div>
      </section>
    </div>
  </div>`;

  const raiz = main.querySelector('.catalogo');
  const citaCfg = modo === 'cat' ? CITAS[cat.slug] : null;
  const motor = crearMotor({
    raiz,
    base,
    facetas,
    paramDe: { categoria: 'categoria' },
    fijos: modo === 'taller' ? ['taller'] : [],
    abiertas: ['sub', 'categoria', 'taller', 'material', 'acabado', 'precio', 'disp'],
    ui: {
      panel: raiz.querySelector('#filtros-panel'),
      chips: raiz.querySelector('#filtros-chips'),
      contadores: [...raiz.querySelectorAll('[data-contador]')],
      grilla: raiz.querySelector('#grilla'),
      paginacion: raiz.querySelector('#paginacion'),
      orden: raiz.querySelector('#orden'),
    },
    insertar: (lista) => {
      if (citaCfg) return htmlCitaTaller(citaCfg, tallerPorNombre(citaCfg.taller));
      const cuenta = {};
      lista.forEach((x) => (cuenta[x.taller] = (cuenta[x.taller] || 0) + 1));
      const top = Object.keys(cuenta).sort((a, b) => cuenta[b] - cuenta[a])[0];
      return htmlCitaTaller(null, tallerDe(top));
    },
    vacio: (n) => htmlVacio(n, '<a class="btn btn--primario" href="/catalogo">Ver todo el catálogo</a>'),
    onChange: (st, lista, n) => {
      raiz.querySelectorAll('[data-n-filtros]').forEach((el) => (el.textContent = n ? ` (${n})` : ''));
      raiz.querySelectorAll('[data-contador-btn]').forEach((el) => (el.textContent = `${lista.length} ${lista.length === 1 ? 'pieza' : 'piezas'}`));
      raiz.querySelectorAll('.limpiar-todo[data-limpiar]').forEach((el) => (el.hidden = !n));
      if (filaF) {
        const s = st.sel[filaF];
        raiz.querySelectorAll('[data-fila]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v ? s.has(b.dataset.v) : !s.size));
      }
    },
  });
  raiz.addEventListener('click', (e) => {
    const b = e.target.closest('[data-fila]');
    if (b) motor.alternar(b.dataset.fila, b.dataset.v, true);
  });
  cajonFiltros(raiz.querySelector('#filtros'), [...raiz.querySelectorAll('[data-abrir-filtros]')]);
  revealOnScroll(main);
}

if (document.body.dataset.page === 'catalogo') iniciarCatalogo();
