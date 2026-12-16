/* ==========================================================================
   artefacto · app.js  (módulo ES, se auto-inicializa al importarse)
   Cabecera, mega menús, buscador con sugerencias, mini carrito, menú móvil,
   pie, toasts, carrito/favoritos/checkout/pedidos (localStorage) y helpers.
   ========================================================================== */
import { CATEGORIAS, PRODUCTOS, porId, buscar } from '/js/data/productos.js';
import { AMBIENTES } from '/js/data/ambientes.js';

// Talleres y diario se cargan sin romper el sitio si faltaran.
const { TALLERES = [] } = await import('/js/data/talleres.js').catch(() => ({}));
const { ARTICULOS = [] } = await import('/js/data/diario.js').catch(() => ({}));

/* ---------- Constantes de contacto ---------- */
export const WHATSAPP_NUM = '51949172612';
export const WHATSAPP = 'https://wa.me/51949172612';
export const INSTAGRAM = 'https://www.instagram.com/jhers_creative/';
export const ENVIO_GRATIS_DESDE = 1000;
export const COSTO_ENVIO = 120;

/* ---------- Helpers básicos ---------- */
export function waLink(texto) {
  return texto ? `${WHATSAPP}?text=${encodeURIComponent(texto)}` : WHATSAPP;
}
export function formatBs(n) {
  const v = Math.round(Number(n) || 0);
  const s = String(Math.abs(v)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `${v < 0 ? '−' : ''}Bs ${s}`;
}
export function qs(nombre) {
  return new URLSearchParams(location.search).get(nombre);
}
export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
const norm = s => String(s ?? '').normalize('NFC').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const unico = arr => [...new Set(arr)];

/* ---------- Iconos (SVG en línea, trazo 1.5) ---------- */
const svg = (d, extra = '') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"${extra}>${d}</svg>`;
export const ICONOS = {
  buscar: svg('<circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/>'),
  tienda: svg('<path d="M4.5 10.5V20h15v-9.5"/><path d="M3.5 4h17l1 5.2a2.9 2.9 0 0 1-5.3 1.2 2.9 2.9 0 0 1-4.2.6 2.9 2.9 0 0 1-4.2-.6A2.9 2.9 0 0 1 2.5 9.2z"/><path d="M10 20v-4.5h4V20"/>'),
  usuario: svg('<circle cx="12" cy="8" r="3.8"/><path d="M4.5 20.5c1.3-3.7 4.2-5.6 7.5-5.6s6.2 1.9 7.5 5.6"/>'),
  corazon: svg('<path d="M12 20s-7.2-4.4-8.9-9C1.9 7.7 4.1 4.6 7.3 4.6c2 0 3.6 1.1 4.7 2.7 1.1-1.6 2.7-2.7 4.7-2.7 3.2 0 5.4 3.1 4.2 6.4-1.7 4.6-8.9 9-8.9 9z"/>'),
  bolsa: svg('<path d="M5.2 8.2h13.6l-1 12.3H6.2z"/><path d="M9 8.2V6.5a3 3 0 0 1 6 0v1.7"/>'),
  chat: svg('<path d="M20 11.6a8 8 0 0 1-11.7 7.1L4 20l1.3-4A8 8 0 1 1 20 11.6z"/>'),
  menu: svg('<path d="M3.5 7h17M3.5 12h17M3.5 17h17"/>'),
  cerrar: svg('<path d="M6 6l12 12M18 6L6 18"/>'),
  flecha: svg('<path d="M4.5 12h15M13.5 6l6 6-6 6"/>'),
  atras: svg('<path d="M15 5.5L8.5 12l6.5 6.5"/>'),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
  pin: svg('<path d="M12 21s-6.5-5.8-6.5-11a6.5 6.5 0 0 1 13 0c0 5.2-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.2"/>'),
  reloj: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>'),
  camion: svg('<path d="M2.5 6.5h11.5v10H2.5z"/><path d="M14 9.5h4l3.5 3.8v3.2H14"/><circle cx="6.5" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>'),
  mas: svg('<path d="M12 5v14M5 12h14"/>'),
  menos: svg('<path d="M5 12h14"/>'),
  info: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>'),
  candado: svg('<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'),
  instagram: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="4.5"/><circle cx="12" cy="12" r="3.8"/><path d="M17.2 6.8h.01"/>'),
  whatsapp: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.07-.3-.15-1.26-.46-2.39-1.47-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.21-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.41.25-.7.25-1.29.18-1.41-.08-.13-.27-.2-.57-.35M12.05 21.8h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.88 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89 0-3.18-1.24-6.16-3.48-8.41z"/></svg>',
  estrella: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12 2.8l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 17.2l-5.6 3 1.1-6.3L2.9 9.5l6.3-.9z"/></svg>'
};
export const icon = (nombre, clase = '') => clase ? ICONOS[nombre].replace('<svg ', `<svg class="${clase}" `) : ICONOS[nombre];

/* ---------- Datos derivados ---------- */
const TALLERES_RESPALDO = [
  { slug: 'estudio-pirai', nombre: 'Estudio Piraí', ciudad: 'Santa Cruz', altitud: 416 },
  { slug: 'luz-de-valle', nombre: 'Luz de Valle', ciudad: 'Tarija', altitud: 1854 },
  { slug: 'casa-barro', nombre: 'Casa Barro', ciudad: 'Cochabamba', altitud: 2558 },
  { slug: 'oficio-sur', nombre: 'Oficio Sur', ciudad: 'Sucre', altitud: 2810 },
  { slug: 'taller-andesita', nombre: 'Taller Andesita', ciudad: 'La Paz', altitud: 3640 },
  { slug: 'colectivo-totora', nombre: 'Colectivo Totora', ciudad: 'Copacabana', altitud: 3841 }
];
const LISTA_TALLERES = TALLERES.length ? TALLERES : TALLERES_RESPALDO;
export function tallerDe(p) {
  const slug = typeof p === 'string' ? p : p?.taller;
  return LISTA_TALLERES.find(t => t.slug === slug) || null;
}
const esFemenino = p => {
  if (p?.g) return p.g.startsWith('f');
  const w = norm((p?.nombre || '').split(' ')[0]);
  return /a$/.test(w) && !['sofa', 'puma'].includes(w);
};
function raizOficio(p) {
  const m = norm(`${p?.material || ''} ${p?.sub || ''} ${p?.cat || ''}`);
  if (/vidrio|cristal/.test(m)) return ['Soplad', 'sopla'];
  if (/ceramic|barro|arcilla|greda|terracota|gres/.test(m)) return ['Modelad', 'modela'];
  if (/piedra|andesita|marmol|granito/.test(m)) return ['Labrad', 'labra'];
  if (/totora|ratan|mimbre|fibra|lana|alpaca|llama|algodon|lino|junco|palma|tejid|textil|manta|cojin|alfombra/.test(m)) return ['Tejid', 'teje'];
  if (/madera|roble|morado|cedro|tajibo|nogal|almendrillo|mara|cuchi|mobiliario/.test(m)) return ['Tallad', 'talla'];
  if (/cuero/.test(m)) return ['Cosid', 'cose'];
  if (/laton|cobre|hierro|metal|bronce/.test(m)) return ['Forjad', 'forja'];
  return ['Hech', 'hace'];
}
/** «Tallada en Santa Cruz» (usa p.origen si el dato existe) */
export function origenTexto(p) {
  if (p?.origen) return p.origen;
  const t = tallerDe(p);
  const [raiz] = raizOficio(p);
  return `${raiz}${esFemenino(p) ? 'a' : 'o'} en ${t?.ciudad || 'Bolivia'}`;
}
const tallerLinea = p => { const t = tallerDe(p); return t ? `${t.nombre} · ${t.ciudad}` : (p?.tallerNombre ? `${p.tallerNombre} · ${p.ciudad || ''}` : ''); };
const plazoCorto = p => {
  const txt = String(p?.plazo || '');
  if (p?.estado !== 'bajo-pedido') { const h = txt.match(/(\d+)\s*horas?/); return h ? `En stock · sale en ${h[1]} horas` : 'En stock · lista para enviar'; }
  const m = txt.match(/(\d+)\s*(?:a|–|-)\s*(\d+)\s*semanas/) || txt.match(/(\d+)\s*semanas/);
  return `Bajo pedido · ${m ? (m[2] ? `${m[1]}–${m[2]}` : m[1]) + ' semanas' : '3–5 semanas'}`;
};
/** Miniatura (usa p.thumbs si existe) */
const miniatura = (p, i = 0) => (p?.thumbs || [])[i] || (p?.imgs || [])[i] || '';
/** Si falta la miniatura -sm, vuelve a la foto grande */
document.addEventListener('error', e => {
  const img = e.target;
  if (img.tagName === 'IMG' && /-sm\.(jpe?g|webp|png)$/.test(img.src) && !img.dataset.respaldo) {
    img.dataset.respaldo = '1';
    img.src = img.src.replace(/-sm\.(jpe?g|webp|png)$/, '.$1');
  }
}, true);
const contarCat = slug => PRODUCTOS.filter(p => p.cat === slug).length;
const contarSub = (cat, sub) => PRODUCTOS.filter(p => p.cat === cat && p.sub === sub).length;
const piezas = n => `${n} ${n === 1 ? 'pieza' : 'piezas'}`;

/* ---------- Almacenamiento seguro ---------- */
function leer(store, key, def) {
  try { const v = store.getItem(key); return v ? JSON.parse(v) : def; } catch { return def; }
}
function escribir(store, key, val) {
  try { store.setItem(key, JSON.stringify(val)); } catch { /* modo privado o cuota llena */ }
}
function emisor(evento) {
  const fns = new Set();
  return {
    on(fn) { fns.add(fn); return () => fns.delete(fn); },
    emit(arg) {
      fns.forEach(fn => { try { fn(arg); } catch (e) { console.error(e); } });
      document.dispatchEvent(new CustomEvent(evento, { detail: arg }));
    }
  };
}

/* ---------- Carrito ---------- */
const KEY_CARRITO = 'artefacto.carrito';
const evCarrito = emisor('artefacto:carrito');
let lineas = leer(localStorage, KEY_CARRITO, []);
if (!Array.isArray(lineas)) lineas = [];
const guardarCarrito = () => { escribir(localStorage, KEY_CARRITO, lineas); evCarrito.emit(cart); };
const idLinea = (id, variante) => variante ? `${id}::${norm(variante).replace(/[^a-z0-9]+/g, '-')}` : id;

export const cart = {
  items() {
    return lineas.map(l => {
      const base = porId(l.id);
      const extra = Number(l.extra) || 0;
      // Con recargo por opción (p. ej. «Cuero +Bs 260») la línea lleva el precio unitario final.
      const producto = base && extra ? { ...base, precio: base.precio + extra, precioBase: base.precio } : base;
      return { ...l, producto };
    }).filter(l => l.producto);
  },
  add(id, { qty = 1, variante = null, extra = 0 } = {}) {
    const p = porId(id);
    if (!p) { console.warn('[artefacto] producto inexistente:', id); return null; }
    const lineId = idLinea(id, variante);
    const n = Math.max(1, Math.floor(Number(qty) || 1));
    const ex = lineas.find(l => l.lineId === lineId);
    if (ex) ex.qty = Math.min(99, ex.qty + n);
    else lineas.push({ lineId, id, variante: variante || null, qty: Math.min(99, n), extra: Math.max(0, Number(extra) || 0) });
    guardarCarrito();
    return lineId;
  },
  setQty(lineId, qty) {
    const n = Math.floor(Number(qty) || 0);
    if (n <= 0) return cart.remove(lineId);
    const l = lineas.find(x => x.lineId === lineId);
    if (l) { l.qty = Math.min(99, n); guardarCarrito(); }
  },
  remove(lineId) {
    const antes = lineas.length;
    lineas = lineas.filter(l => l.lineId !== lineId);
    if (lineas.length !== antes) guardarCarrito();
  },
  clear() { lineas = []; guardarCarrito(); },
  count() { return cart.items().reduce((s, l) => s + l.qty, 0); },
  subtotal() { return cart.items().reduce((s, l) => s + (l.producto.precio || 0) * l.qty, 0); },
  /** 0 si subtotal ≥ Bs 1.000 y la ciudad es Santa Cruz (o aún no se eligió); si no, Bs 120. */
  envio() {
    const sub = cart.subtotal();
    if (!sub) return 0;
    const ciudad = norm(checkout.get().ciudad || '');
    const enSantaCruz = !ciudad || ciudad.includes('santa cruz');
    return sub >= ENVIO_GRATIS_DESDE && enSantaCruz ? 0 : COSTO_ENVIO;
  },
  onChange(fn) { return evCarrito.on(fn); }
};

/* ---------- Favoritos ---------- */
const KEY_FAVS = 'artefacto.favoritos';
const evFavs = emisor('artefacto:favoritos');
let favIds = leer(localStorage, KEY_FAVS, []);
if (!Array.isArray(favIds)) favIds = [];
const guardarFavs = () => { escribir(localStorage, KEY_FAVS, favIds); evFavs.emit(favs); };
export const favs = {
  has(id) { return favIds.includes(id); },
  toggle(id) {
    const ya = favIds.includes(id);
    favIds = ya ? favIds.filter(x => x !== id) : [...favIds, id];
    guardarFavs();
    return !ya;
  },
  list() { return favIds.filter(id => porId(id)); },
  count() { return favs.list().length; },
  onChange(fn) { return evFavs.on(fn); }
};

/* ---------- Checkout (sessionStorage) ---------- */
const KEY_CHECKOUT = 'artefacto.checkout';
export const checkout = {
  /** Siempre devuelve un objeto (vacío si no hay datos). */
  get() { const d = leer(sessionStorage, KEY_CHECKOUT, {}); return d && typeof d === 'object' ? d : {}; },
  /** Combina con lo ya guardado. */
  set(datos = {}) { const d = { ...checkout.get(), ...datos }; escribir(sessionStorage, KEY_CHECKOUT, d); return d; },
  clear() { try { sessionStorage.removeItem(KEY_CHECKOUT); } catch { /* */ } }
};

/* ---------- Pedidos ---------- */
const KEY_PEDIDOS = 'artefacto.pedidos';
export const orders = {
  save(pedido = {}) {
    const lista = orders.list();
    const p = {
      numero: pedido.numero || `ART-${String(Date.now()).slice(-6)}`,
      fecha: pedido.fecha || new Date().toISOString(),
      ...pedido
    };
    escribir(localStorage, KEY_PEDIDOS, [p, ...lista.filter(x => x.numero !== p.numero)].slice(0, 30));
    return p;
  },
  last() { return orders.list()[0] || null; },
  list() { const l = leer(localStorage, KEY_PEDIDOS, []); return Array.isArray(l) ? l : []; }
};

/* Sincroniza entre pestañas y al volver con «atrás» (bfcache) */
function recargarEstado() {
  const nl = leer(localStorage, KEY_CARRITO, []);
  const nf = leer(localStorage, KEY_FAVS, []);
  if (JSON.stringify(nl) !== JSON.stringify(lineas)) { lineas = Array.isArray(nl) ? nl : []; evCarrito.emit(cart); }
  if (JSON.stringify(nf) !== JSON.stringify(favIds)) { favIds = Array.isArray(nf) ? nf : []; evFavs.emit(favs); }
}
window.addEventListener('storage', e => { if (e.key === KEY_CARRITO || e.key === KEY_FAVS) recargarEstado(); });
window.addEventListener('pageshow', e => { if (e.persisted) recargarEstado(); });

/* ---------- Toast ---------- */
let toastsEl = null;
export function toast(msg, { accion, href, onAccion } = {}) {
  if (!toastsEl) {
    toastsEl = document.createElement('div');
    toastsEl.className = 'toasts';
    toastsEl.setAttribute('role', 'status');
    toastsEl.setAttribute('aria-live', 'polite');
    document.body.appendChild(toastsEl);
  }
  const t = document.createElement('div');
  t.className = 'toast';
  t.innerHTML = `${ICONOS.check}<span>${esc(msg)}</span>${accion ? (href
    ? `<a class="toast__accion" href="${esc(href)}">${esc(accion)}</a>`
    : `<button type="button" class="toast__accion">${esc(accion)}</button>`) : ''}`;
  if (accion && !href && onAccion) t.querySelector('.toast__accion').addEventListener('click', () => { onAccion(); cerrar(); });
  toastsEl.appendChild(t);
  while (toastsEl.children.length > 3) toastsEl.firstElementChild.remove();
  let tid = setTimeout(cerrar, 3500);
  t.addEventListener('mouseenter', () => clearTimeout(tid));
  t.addEventListener('mouseleave', () => { tid = setTimeout(cerrar, 1800); });
  function cerrar() {
    if (!t.isConnected) return;
    t.classList.add('is-saliendo');
    setTimeout(() => t.remove(), 260);
  }
  return t;
}

/* ==========================================================================
   Componentes HTML
   ========================================================================== */
export function productCard(p, { size = 'md', agregar = false, eager = false } = {}) {
  if (typeof p === 'string') p = porId(p);
  if (!p) return '';
  const imgs = p.imgs || [];
  const href = `/producto?id=${encodeURIComponent(p.id)}`;
  const etiqueta = p.etiqueta || (p.nuevo ? 'Nuevo' : p.estado === 'bajo-pedido' ? 'Bajo pedido' : p.precioAntes ? 'Oferta' : '');
  const fav = favs.has(p.id);
  const carga = eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';
  const colores = (p.variantes || []).filter(v => v.hex).slice(0, 4);
  return `<article class="tarjeta tarjeta--${esc(size)}${imgs[1] ? '' : ' tarjeta--sin-alt'}" data-id="${esc(p.id)}">
  <a class="tarjeta__enlace" href="${href}">
    <div class="tarjeta__media">
      ${imgs[0] ? `<img class="tarjeta__img" src="${esc(imgs[0])}" alt="${esc(p.nombre)}${p.material ? `, ${esc(p.material.toLowerCase())}` : ''}" width="620" height="714" ${carga} decoding="async">` : ''}
      ${imgs[1] ? `<img class="tarjeta__img tarjeta__img--alt" src="${esc(imgs[1])}" alt="" aria-hidden="true" width="620" height="714" loading="lazy" decoding="async">` : ''}
      ${etiqueta ? `<span class="tarjeta__etiqueta">${esc(etiqueta)}</span>` : ''}
      <span class="tarjeta__ver" aria-hidden="true">Ver la pieza</span>
    </div>
    <div class="tarjeta__info">
      <div class="tarjeta__fila">
        <h3 class="tarjeta__nombre">${esc(p.nombre)}</h3>
        <span class="tarjeta__precio">${formatBs(p.precio)}${p.precioAntes ? `<s>${formatBs(p.precioAntes)}</s>` : ''}</span>
      </div>
      <p class="tarjeta__taller">${esc(tallerLinea(p))}</p>
      ${colores.length ? `<div class="tarjeta__colores" aria-label="${colores.length} acabados">${colores.map((v, i) => `<span class="muestra${i === 0 ? ' is-activa' : ''}" style="--c:${esc(v.hex)}" title="${esc(v.nombre || '')}"></span>`).join('')}</div>` : ''}
      <p class="origen tarjeta__origen">${ICONOS.pin}${esc(origenTexto(p))}</p>
    </div>
  </a>
  <button type="button" class="corazon tarjeta__fav" data-fav="${esc(p.id)}" aria-pressed="${fav}" aria-label="${fav ? 'Quitar de favoritos' : 'Guardar en favoritos'}: ${esc(p.nombre)}">${ICONOS.corazon}</button>
  ${agregar ? `<div class="tarjeta__acciones"><button type="button" class="btn btn--contorno btn--sm btn--bloque" data-add="${esc(p.id)}">Agregar al carrito</button></div>` : ''}
</article>`;
}

export function categoryCircle(cat) {
  if (!cat) return '';
  const href = cat.href || `/catalogo?cat=${encodeURIComponent(cat.slug)}`;
  const n = cat.n ?? cat.count ?? contarCat(cat.slug);
  return `<a class="categoria-circulo" href="${esc(href)}">
  <span class="categoria-circulo__img"><img src="${esc(cat.img || '')}" alt="" width="368" height="368" loading="lazy" decoding="async"></span>
  <span class="categoria-circulo__nombre">${esc(cat.nombre)}</span>
  <span class="categoria-circulo__n">${esc(typeof n === 'number' ? piezas(n) : n)}</span>
</a>`;
}

export function breadcrumbs(items = []) {
  return `<nav class="migas" aria-label="Migas de pan"><ol>${items.map((it, i) => {
    const ultimo = i === items.length - 1;
    return `<li>${it.href && !ultimo ? `<a href="${esc(it.href)}">${esc(it.label)}</a>` : `<span${ultimo ? ' aria-current="page"' : ''}>${esc(it.label)}</span>`}</li>`;
  }).join('')}</ol></nav>`;
}

export function stars(rating = 0, n) {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  const cinco = ICONOS.estrella.repeat(5);
  const txt = r.toFixed(1).replace('.', ',');
  return `<span class="valoracion"><span class="estrellas" role="img" aria-label="${txt} de 5 estrellas${n != null ? `, ${n} reseñas` : ''}"><span class="estrellas__capa">${cinco}</span><span class="estrellas__capa estrellas__capa--llena" style="width:${(r / 5) * 100}%">${cinco}</span></span>${n != null ? `<span class="estrellas__n" aria-hidden="true">(${esc(n)})</span>` : ''}</span>`;
}

const SIMBOLO = `<path d="M160.531 69.996L160.531 139.275C160.531 140.663 159.406 141.787 158.019 141.787L125.648 141.787C124.260 141.787 123.136 140.663 123.136 139.275L123.136 73.482C123.136 64.600 120.923 55.803 116.375 48.174C104.427 28.128 82.392 22.919 52.895 28.687C52.074 28.847 51.621 27.767 52.306 27.287C91.222 0.000 144.099 12.917 157.638 51.924C159.651 57.723 160.531 63.857 160.531 69.996"/><path d="M19.571 141.824L51.852 141.824C53.297 141.824 54.447 140.636 54.433 139.191C54.070 101.238 67.382 76.833 97.881 69.456C101.344 68.619 101.695 63.852 98.382 62.543C45.273 41.548 0.000 92.194 17.131 140.128C17.496 141.150 18.486 141.824 19.571 141.824"/><path d="M110.304 123.720C110.304 134.578 101.502 143.380 90.644 143.380C79.786 143.380 70.984 134.578 70.984 123.720C70.984 112.862 79.786 104.060 90.644 104.060C101.502 104.060 110.304 112.862 110.304 123.720"/>`;
let selloN = 0;
/** Sello «Hecho a mano en Bolivia» en línea (usa la fuente Jost de la página). size: 'md' (128) | 'sm' (104) | 'xs' (72) */
export function sello({ size = 'md', clase = '' } = {}) {
  const k = ++selloN;
  return `<span class="sello${size !== 'md' ? ` sello--${size}` : ''} ${esc(clase)}" role="img" aria-label="Hecho a mano en Bolivia"><svg viewBox="0 0 128 128" aria-hidden="true"><defs><path id="sello-a${k}" d="M 19 64 A 45 45 0 0 1 109 64"/><path id="sello-b${k}" d="M 10.5 64 A 53.5 53.5 0 0 0 117.5 64"/></defs><circle cx="64" cy="64" r="64" fill="#2F4D61"/><circle cx="64" cy="64" r="34" fill="none" stroke="#fff" stroke-opacity=".55" stroke-dasharray="1.2 3.2" stroke-linecap="round"/><g fill="#fff" font-size="11.5" font-weight="500" letter-spacing="3.2"><text text-anchor="middle"><textPath href="#sello-a${k}" startOffset="50%">HECHO A MANO</textPath></text><text text-anchor="middle"><textPath href="#sello-b${k}" startOffset="50%">EN BOLIVIA</textPath></text></g><circle cx="13.5" cy="64" r="1.6" fill="#fff"/><circle cx="114.5" cy="64" r="1.6" fill="#fff"/><g fill="#fff" transform="translate(47 48.82) scale(.2118)">${SIMBOLO}</g></svg></span>`;
}

/** Selector de cantidad accesible (lo maneja app.js por delegación: dispara «change» en el input). */
export function cantidadHTML(valor = 1, { min = 1, max = 99, sm = false, attrs = '' } = {}) {
  return `<div class="cantidad${sm ? ' cantidad--sm' : ''}"><button type="button" data-paso="-1" aria-label="Quitar uno"${valor <= min ? ' disabled' : ''}>${ICONOS.menos}</button><input type="number" inputmode="numeric" min="${min}" max="${max}" value="${valor}" aria-label="Cantidad" ${attrs}><button type="button" data-paso="1" aria-label="Agregar uno"${valor >= max ? ' disabled' : ''}>${ICONOS.mas}</button></div>`;
}

/* ---------- Delegación global (tarjetas, cantidades) ---------- */
function sincronizarFavs(root = document) {
  root.querySelectorAll('[data-fav]').forEach(b => {
    const id = b.dataset.fav;
    const on = favs.has(id);
    b.setAttribute('aria-pressed', on);
    const nombre = porId(id)?.nombre || '';
    if (b.classList.contains('corazon')) b.setAttribute('aria-label', `${on ? 'Quitar de favoritos' : 'Guardar en favoritos'}${nombre ? `: ${nombre}` : ''}`);
  });
}
let delegacionLista = false;
function instalarDelegacion() {
  if (delegacionLista) return;
  delegacionLista = true;
  document.addEventListener('click', e => {
    const bf = e.target.closest('[data-fav]');
    if (bf) {
      e.preventDefault();
      const id = bf.dataset.fav;
      const on = favs.toggle(id);
      bf.classList.remove('is-latido'); void bf.offsetWidth; bf.classList.add('is-latido');
      const nombre = porId(id)?.nombre || 'La pieza';
      toast(on ? `${nombre} se guardó en favoritos` : `${nombre} se quitó de favoritos`, on ? { accion: 'Ver favoritos', href: '/favoritos' } : {});
      return;
    }
    const ba = e.target.closest('[data-add]');
    if (ba && !ba.closest('#mini-carrito')) {
      e.preventDefault();
      addToCart(ba.dataset.add, { qty: Number(ba.dataset.qty) || 1, variante: ba.dataset.variante || null });
      return;
    }
    const paso = e.target.closest('.cantidad [data-paso]');
    if (paso && !paso.closest('#mini-carrito')) {
      const input = paso.closest('.cantidad').querySelector('input');
      if (!input) return;
      const min = Number(input.min || 1), max = Number(input.max || 99);
      const v = Math.min(max, Math.max(min, (Number(input.value) || min) + Number(paso.dataset.paso)));
      input.value = v;
      actualizarBotonesCantidad(input);
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
    }
  });
  document.addEventListener('change', e => {
    const input = e.target.closest('.cantidad input');
    if (input && !input.closest('#mini-carrito')) {
      const min = Number(input.min || 1), max = Number(input.max || 99);
      const v = Math.min(max, Math.max(min, Math.floor(Number(input.value) || min)));
      if (String(v) !== input.value) input.value = v;
      actualizarBotonesCantidad(input);
    }
  });
  favs.onChange(() => sincronizarFavs());
}
function actualizarBotonesCantidad(input) {
  const c = input.closest('.cantidad');
  const v = Number(input.value), min = Number(input.min || 1), max = Number(input.max || 99);
  const [menos, mas] = c.querySelectorAll('[data-paso]');
  if (menos) menos.disabled = v <= min;
  if (mas) mas.disabled = v >= max;
}
/** Sincroniza corazones dentro de root. Los clics en [data-fav] y [data-add] ya se manejan por delegación global. */
export function bindCardEvents(root = document) {
  instalarDelegacion();
  sincronizarFavs(root);
}

/* ---------- Reveal ---------- */
const reduceMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let io = null;
export function revealOnScroll(root = document) {
  const els = [...(root.querySelectorAll ? root.querySelectorAll('.reveal:not(.is-visible)') : [])];
  if (root.classList?.contains('reveal') && !root.classList.contains('is-visible')) els.push(root);
  if (!els.length) return;
  if (reduceMovimiento() || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('is-visible')); return; }
  if (!io) {
    io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  }
  els.forEach(el => io.observe(el));
}

/* ==========================================================================
   Cabecera
   ========================================================================== */
const MENU = [
  { key: 'novedades', label: 'Novedades', href: '/catalogo?novedades=1' },
  { key: 'mobiliario', cat: true },
  { key: 'iluminacion', cat: true },
  { key: 'decoracion', cat: true },
  { key: 'textiles', cat: true },
  { key: 'talleres', label: 'Talleres', href: '/talleres' },
  { key: 'diario', label: 'Diario', href: '/diario' }
];
const catPorSlug = slug => CATEGORIAS.find(c => c.slug === slug);
const DESTACADOS = { mobiliario: 'aparador-yotau', iluminacion: 'lampara-sajama', decoracion: 'jarron-tiquipaya', textiles: 'manta-titicaca' };

function megaHTML(cat) {
  const prods = PRODUCTOS.filter(p => p.cat === cat.slug);
  const subs = (cat.subs || []).slice(0, 6);
  const porSub = subs.length > 5 ? 3 : 4;
  const urlCat = `/catalogo?cat=${cat.slug}`;
  const cols = subs.map(s => {
    const ps = prods.filter(p => p.sub === s.slug).slice(0, porSub);
    const urlSub = `${urlCat}&sub=${s.slug}`;
    return `<div><a class="mega__col-titulo" href="${urlSub}">${esc(s.nombre)}</a><ul class="mega__lista">
      ${ps.map(p => `<li><a href="/producto?id=${p.id}">${esc(p.nombre)}</a></li>`).join('')}
      <li><a class="mega__ver-todo" href="${urlSub}">Ver todo</a></li></ul></div>`;
  }).join('');
  const talleresCat = LISTA_TALLERES.filter(t => prods.some(p => p.taller === t.slug));
  const listaT = (talleresCat.length ? talleresCat : LISTA_TALLERES).slice(0, 6);
  const dest = porId(cat.destacado) || porId(DESTACADOS[cat.slug]) || prods.find(p => p.masVendido) || prods[0];
  const nuevo = prods.find(p => p.nuevo && p !== dest) || prods.find(p => p !== dest);
  const buscados = unico([...prods.filter(p => p.masVendido).map(p => p.nombre), ...prods.map(p => p.nombre)]).slice(0, 2);
  const materiales = unico(prods.map(p => (p.material || '').split(/[,·]| y /)[0].trim()).filter(Boolean)).slice(0, 2);
  const ambs = AMBIENTES.filter(a => prods.some(p => (p.ambientes || []).includes(a.slug))).slice(0, 4);
  const destT = dest ? tallerDe(dest) : null;
  return `<div class="mega" id="mega-${cat.slug}" role="region" aria-label="${esc(cat.nombre)}">
  <div class="contenedor mega__interior">
    <div class="mega__cabeza">
      <div><p class="mega__titulo">${esc(cat.nombre)}</p>${cat.desc ? `<p class="mega__desc">${esc(cat.desc)}</p>` : ''}</div>
      <a class="enlace" href="${urlCat}">Ver todo ${esc(cat.nombre)}</a>
    </div>
    <div class="mega__cuerpo">
      <div class="mega__cols">
        <div class="mega__subs" style="--n:${subs.length}">${cols}</div>
        <div class="mega__chips">
          <div><p class="mega__buscado-label">Lo más buscado en ${esc(cat.nombre)}</p><div class="chips">
            ${buscados.map(n => { const p = prods.find(x => x.nombre === n); return `<a class="chip chip--lg" href="/producto?id=${p.id}">${esc(n)}</a>`; }).join('')}
            ${materiales.map(m => `<a class="chip chip--lg" href="/buscar?q=${encodeURIComponent(m.toLowerCase())}">${esc(m)}</a>`).join('')}
          </div></div>
          ${ambs.length ? `<div><p class="mega__buscado-label">Por ambiente</p><div class="chips">${ambs.map(a => `<a class="chip chip--lg" href="/catalogo?ambiente=${a.slug}">${esc(a.nombre)}</a>`).join('')}</div></div>` : ''}
        </div>
      </div>
      <div class="mega__taller">
        <a class="mega__col-titulo" href="/talleres">Por taller</a>
        <ul class="mega__talleres">${listaT.map(t => `<li><a href="${urlCat}&taller=${t.slug}">${esc(t.nombre)}<span class="origen">${ICONOS.pin}${esc(t.ciudad)}${t.altitud ? ` · ${formatBs(t.altitud).replace('Bs ', '')} m` : ''}</span></a></li>`).join('')}</ul>
      </div>
      ${dest ? `<div class="mega__destacado">
        <p class="eyebrow">Destacado</p>
        <a class="mega__destacado-img" href="/producto?id=${dest.id}" tabindex="-1" aria-hidden="true"><img src="${esc((dest.imgs || [])[1] || (dest.imgs || [])[0] || '')}" alt="" loading="lazy" decoding="async" width="564" height="300"></a>
        <a class="mega__destacado-titulo serif" href="/producto?id=${dest.id}">${esc(dest.nombre)}${dest.edicionLimitada ? ', edición limitada' : ''}</a>
        <p class="mega__destacado-desc">${esc(origenTexto(dest))}${destT ? ` por ${esc(destT.nombre)}` : ''} · ${formatBs(dest.precio)}</p>
        <a class="enlace" href="/producto?id=${dest.id}">Descubrir</a>
        ${nuevo ? `<div class="mega__nuevo"><img src="${esc(miniatura(nuevo))}" alt="" loading="lazy" decoding="async" width="112" height="112"><div><strong>${nuevo.nuevo ? 'Nuevo: ' : ''}${esc(nuevo.nombre)}</strong><a href="/producto?id=${nuevo.id}">${(nuevo.variantes || []).length > 1 ? 'Ver acabados' : 'Ver la pieza'}</a></div></div>` : ''}
      </div>` : ''}
    </div>
    <div class="mega__pie">
      <span>${ICONOS.reloj}Bajo pedido · 4 a 6 semanas</span>
      <a href="/ayuda#envios">${ICONOS.camion}Envío a todo Bolivia</a>
      <a href="${waLink(`Hola artefacto, quiero asesoría de diseño para ${cat.nombre.toLowerCase()}.`)}" target="_blank" rel="noopener">${ICONOS.chat}Asesoría de diseño gratis por WhatsApp</a>
    </div>
  </div>
</div>`;
}

function formBuscador(clase = '') {
  return `<form class="buscador ${clase}" role="search" action="/buscar" method="get">
  <label class="buscador__campo">${ICONOS.buscar}<span class="sr-only">Buscar en artefacto</span>
    <input class="buscador__input" type="search" name="q" placeholder="Busca sillas, lámparas, talleres…" autocomplete="off" spellcheck="false" enterkeyhint="search" aria-controls="busqueda-panel" aria-expanded="false" aria-autocomplete="list">
    <button type="button" class="buscador__borrar" hidden>Borrar</button>
  </label>
</form>`;
}

function cabeceraHTML() {
  const nav = document.body.dataset.nav || '';
  const items = MENU.map(m => {
    if (m.cat) {
      const c = catPorSlug(m.key);
      if (!c) return '';
      return `<li class="menu__item${nav === c.slug ? ' is-activo' : ''}" data-mega="${c.slug}">
        <a class="menu__enlace" href="/catalogo?cat=${c.slug}" aria-expanded="false" aria-controls="mega-${c.slug}"${nav === c.slug ? ' aria-current="page"' : ''}>${esc(c.nombre)}</a>${megaHTML(c)}</li>`;
    }
    return `<li class="menu__item${nav === m.key ? ' is-activo' : ''}"><a class="menu__enlace" href="${m.href}"${nav === m.key ? ' aria-current="page"' : ''}>${m.label}</a></li>`;
  }).join('');
  const pg = document.body.dataset.page || '';
  const cur = k => (pg === k ? ' aria-current="page"' : '');
  return `<div class="aviso-superior"><span class="aviso-superior__largo">Envío gratis en Santa Cruz desde Bs 1.000 · Paga con QR</span><span class="aviso-superior__corto">Envío gratis desde Bs 1.000 · Paga con QR</span></div>
<div class="cabecera__principal">
  <div class="contenedor cabecera__fila">
    <button type="button" class="cabecera__hamburguesa" aria-label="Abrir menú" aria-expanded="false" aria-controls="menu-movil" data-abrir-menu>${ICONOS.menu}</button>
    <a class="logo" href="/" aria-label="artefacto, ir al inicio"><span class="logo__img"></span></a>
    ${formBuscador('buscador--escritorio')}
    <nav class="cabecera__iconos" aria-label="Accesos rápidos">
      <button type="button" class="icono-cab icono-cab--movil" data-abrir-busqueda aria-label="Buscar" aria-expanded="false" aria-controls="busqueda-panel">${ICONOS.buscar}</button>
      <a class="icono-cab icono-cab--escritorio" href="/showroom"${cur('showroom')}>${ICONOS.tienda}<span class="icono-cab__etiqueta">Showroom</span></a>
      <a class="icono-cab icono-cab--escritorio" href="/cuenta"${cur('cuenta')}>${ICONOS.usuario}<span class="icono-cab__etiqueta">Cuenta</span></a>
      <a class="icono-cab icono-cab--escritorio" href="/favoritos"${cur('favoritos')} data-favs-enlace>${ICONOS.corazon}<span class="contador is-cero" data-contador-favs>0</span><span class="icono-cab__etiqueta">Favoritos</span></a>
      <button type="button" class="icono-cab" data-abrir-carrito aria-controls="mini-carrito" aria-expanded="false" aria-label="Abrir carrito">${ICONOS.bolsa}<span class="contador is-cero" data-contador-carrito>0</span><span class="icono-cab__etiqueta">Carrito</span></button>
    </nav>
  </div>
  <div class="cabecera__buscador-movil">${formBuscador('buscador--movil')}</div>
  <nav class="menu" aria-label="Principal">
    <div class="contenedor menu__fila">
      <ul class="menu__lista">${items}</ul>
      <a class="menu__asesoria" href="/asesoria"${cur('asesoria')}>${ICONOS.chat}Asesoría de diseño gratis</a>
    </div>
  </nav>
  <div class="busqueda-panel" id="busqueda-panel" role="region" aria-label="Sugerencias de búsqueda"><div class="contenedor" data-bp></div></div>
</div>`;
}

function cabeceraCheckoutHTML() {
  const b = document.body.dataset;
  const volverHref = b.volverHref || '/carrito';
  const volverLabel = b.volverLabel || 'Volver al carrito';
  return `<div class="cabecera__principal">
  <div class="contenedor cabecera__fila">
    <a class="cabecera__volver" href="${esc(volverHref)}" aria-label="${esc(volverLabel)}">${ICONOS.atras}<span>${esc(volverLabel)}</span></a>
    <a class="logo" href="/" aria-label="artefacto, ir al inicio"><span class="logo__img"></span></a>
    <span class="cabecera__seguro">${ICONOS.check}<span>Pago seguro</span></span>
  </div>
</div>`;
}

/* ---------- Panel de búsqueda (D03) ---------- */
const POPULARES = ['silla de comedor', 'lámpara de totora', 'jarrón de cerámica', 'manta de alpaca', 'mesa de centro'];
function resaltar(texto, q) {
  const t = String(texto), nq = norm(q).trim();
  if (!nq) return esc(t);
  const i = norm(t).indexOf(nq);
  if (i < 0) return esc(t);
  return `${esc(t.slice(0, i))}<mark>${esc(t.slice(i, i + nq.length))}</mark>${esc(t.slice(i + nq.length))}`;
}
const linkBuscar = q => `/buscar?q=${encodeURIComponent(q)}`;
const minuscInicial = s => s.charAt(0).toLowerCase() + s.slice(1);

function piezaBP(p, q) {
  return `<a class="bp-pieza" href="/producto?id=${p.id}"><span class="bp-pieza__img"><img src="${esc(miniatura(p))}" alt="" loading="lazy" decoding="async" width="300" height="300"></span>
  <span class="bp-pieza__nombre">${resaltar(p.nombre, q)}</span><span class="bp-pieza__precio">${formatBs(p.precio)}</span><span class="origen">${ICONOS.pin}${esc(origenTexto(p))}</span></a>`;
}

function panelBusquedaHTML(qRaw) {
  const q = (qRaw || '').trim();
  const nq = norm(q);
  let sugerencias, cats, prods, total, talleres, articulo, tituloProds;
  if (!nq) {
    sugerencias = POPULARES;
    cats = CATEGORIAS.map(c => ({ label: c.nombre, href: `/catalogo?cat=${c.slug}`, n: contarCat(c.slug) }));
    prods = PRODUCTOS.filter(p => p.masVendido).slice(0, 4);
    if (prods.length < 4) prods = unico([...prods, ...PRODUCTOS]).slice(0, 4);
    total = PRODUCTOS.length;
    tituloProds = 'Más vendidos';
    talleres = LISTA_TALLERES.slice(0, 3).map(t => ({ t, n: PRODUCTOS.filter(p => p.taller === t.slug).length }));
    articulo = ARTICULOS[0];
  } else {
    const res = buscar(q) || [];
    total = res.length;
    prods = res.slice(0, 4);
    tituloProds = 'Productos';
    const pool = unico([
      ...CATEGORIAS.flatMap(c => (c.subs || []).map(s => s.nombre.toLowerCase())),
      ...PRODUCTOS.map(p => minuscInicial(p.nombre)),
      ...PRODUCTOS.map(p => (p.material || '').toLowerCase()).filter(Boolean),
      ...CATEGORIAS.map(c => c.nombre.toLowerCase()),
      ...AMBIENTES.map(a => `${(a.nombre || '').toLowerCase()}`),
      ...POPULARES
    ]);
    sugerencias = pool.filter(s => norm(s).includes(nq)).sort((a, b) => norm(a).indexOf(nq) - norm(b).indexOf(nq) || a.length - b.length).slice(0, 5);
    const subsTodas = CATEGORIAS.flatMap(c => (c.subs || []).map(s => ({ c, s })));
    cats = subsTodas
      .filter(({ c, s }) => norm(s.nombre).includes(nq) || norm(c.nombre).includes(nq) || res.some(p => p.cat === c.slug && p.sub === s.slug))
      .map(({ c, s }) => ({ label: `${s.nombre} · ${c.nombre}`, href: `/catalogo?cat=${c.slug}&sub=${s.slug}`, n: contarSub(c.slug, s.slug), pr: norm(s.nombre).includes(nq) ? 0 : 1 }))
      .sort((a, b) => a.pr - b.pr || b.n - a.n).slice(0, 4);
    talleres = LISTA_TALLERES.map(t => {
      const porNombre = [t.nombre, t.ciudad, t.oficio].some(x => norm(x).includes(nq));
      const n = res.filter(p => p.taller === t.slug).length;
      return { t, n: porNombre ? PRODUCTOS.filter(p => p.taller === t.slug).length : n, ok: porNombre || n > 0, pr: porNombre ? 0 : 1 };
    }).filter(x => x.ok).sort((a, b) => a.pr - b.pr || b.n - a.n).slice(0, 2);
    const ids = new Set(res.map(p => p.id));
    articulo = ARTICULOS.find(a => norm(a.titulo).includes(nq)) || ARTICULOS.find(a => (a.productos || []).some(id => ids.has(id)));
  }
  const sinRes = nq && !total;
  const izq = `<div>
    <div class="bp__bloque"><p class="bp__titulo">${nq ? 'Búsquedas sugeridas' : 'Búsquedas populares'}</p>
      <ul class="bp__sugerencias">${(sugerencias.length ? sugerencias : POPULARES).map(s => `<li><a href="${linkBuscar(s)}">${ICONOS.buscar}<span>${resaltar(s, q)}</span></a></li>`).join('')}</ul></div>
    ${cats.length ? `<div class="bp__bloque"><p class="bp__titulo">Categorías</p><ul class="bp__cats">${cats.map(c => `<li><a href="${c.href}"><em style="font-style:normal">${resaltar(c.label, q)}</em><span>${c.n}</span></a></li>`).join('')}</ul></div>` : ''}
  </div>`;
  const centro = `<div>
    ${sinRes
      ? `<p class="bp__titulo">Productos</p><p class="bp__vacio">No encontramos piezas para <strong>«${esc(q)}»</strong>. Prueba con otra palabra o mira lo más vendido:</p>
         <div class="bp__productos">${PRODUCTOS.filter(p => p.masVendido).slice(0, 4).map(p => piezaBP(p, '')).join('')}</div>`
      : `<p class="bp__titulo">${tituloProds}<span>${nq ? `${prods.length} de ${total}` : ''}</span></p><div class="bp__productos">${prods.map(p => piezaBP(p, q)).join('')}</div>`}
  </div>`;
  const der = `<div class="bp__lateral">
    ${talleres.length ? `<div class="bp__bloque"><p class="bp__titulo">Talleres</p><ul class="bp__talleres">${talleres.map(({ t, n }) => `<li><a class="bp-taller" href="/taller?id=${t.slug}"><img src="${esc(t.imgSm || t.img || (t.imgs || [])[0] || '')}" alt="" loading="lazy" decoding="async" width="96" height="96"><span><strong>${resaltar(t.nombre, q)}</strong><span class="origen">${ICONOS.pin}${esc(t.ciudad)} · ${piezas(n)}</span></span></a></li>`).join('')}</ul></div>` : ''}
    ${articulo ? `<div class="bp__bloque"><p class="bp__titulo">Del diario</p><a class="bp-articulo" href="/articulo?id=${articulo.slug}"><img src="${esc(articulo.imgSm || articulo.img || '')}" alt="" loading="lazy" decoding="async" width="128" height="96"><span>${esc(articulo.titulo)}</span></a></div>` : ''}
  </div>`;
  const pie = `<div class="bp__pie">
    ${nq ? `<a class="enlace" href="${linkBuscar(q)}">${total ? `Ver los ${total} resultados` : `Buscar «${esc(q)}» en todo`}</a>` : `<a class="enlace" href="/catalogo">Ver todo el catálogo</a>`}
    <small>Enter para ver todo · Esc para cerrar</small>
  </div>`;
  return `<div class="bp">${izq}${centro}${der}</div>${pie}`;
}

/* ==========================================================================
   Mini carrito (D07.2)
   ========================================================================== */
let ultimoAgregado = null;
let modoAgregado = false;
function miniCarritoHTML() {
  const items = cart.items();
  const titulo = document.getElementById('mc-titulo');
  if (titulo) titulo.innerHTML = modoAgregado && items.length ? `${ICONOS.check}Añadido al carrito` : `Tu carrito${items.length ? ` <span class="texto-sec" style="font-weight:400">(${cart.count()})</span>` : ''}`;
  if (!items.length) {
    return `<div class="mc-vacio"><span class="mc-vacio__icono">${ICONOS.bolsa}</span>
      <p class="h3">Tu carrito está vacío</p>
      <p>Cada pieza se hace a mano en uno de nuestros seis talleres. Empieza por lo más querido.</p>
      <a class="btn btn--primario" href="/catalogo">Explorar el catálogo</a>
      <a class="enlace" href="/catalogo?novedades=1">Ver novedades</a></div>`;
  }
  const orden = [...items].reverse();
  if (ultimoAgregado) orden.sort((a, b) => (b.lineId === ultimoAgregado) - (a.lineId === ultimoAgregado));
  const sub = cart.subtotal();
  const falta = Math.max(0, ENVIO_GRATIS_DESDE - sub);
  const pct = Math.min(100, (sub / ENVIO_GRATIS_DESDE) * 100);
  const lista = orden.map(l => {
    const p = l.producto;
    const href = `/producto?id=${p.id}`;
    const img = (l.variante && (p.variantes || []).find(v => v.nombre === l.variante)?.imgs?.[0]) || miniatura(p);
    return `<li class="mc-item${l.lineId === ultimoAgregado && modoAgregado ? ' is-nuevo' : ''}" data-linea="${esc(l.lineId)}">
      <a class="mc-item__img" href="${href}" tabindex="-1" aria-hidden="true"><img src="${esc(img)}" alt="" width="192" height="232" loading="lazy" decoding="async"></a>
      <div>
        <div class="mc-item__fila"><a class="mc-item__nombre" href="${href}">${esc(p.nombre)}</a><span class="mc-item__precio">${formatBs(p.precio * l.qty)}</span></div>
        <p class="origen mc-item__origen">${ICONOS.pin}${esc(origenTexto(p))}</p>
        <p class="mc-item__meta">${l.variante ? `Acabado: ${esc(l.variante)} · ` : ''}Cantidad: ${l.qty}${l.qty > 1 ? ` · ${formatBs(p.precio)} c/u` : ''}</p>
        <span class="insignia mc-item__plazo">${p.estado === 'bajo-pedido' ? ICONOS.reloj : ICONOS.check}${esc(plazoCorto(p))}</span>
        <div class="mc-item__acciones">
          <div class="cantidad cantidad--sm"><button type="button" data-mc-paso="-1" data-linea="${esc(l.lineId)}" aria-label="Quitar uno de ${esc(p.nombre)}">${ICONOS.menos}</button><input type="number" min="1" max="99" value="${l.qty}" data-mc-input="${esc(l.lineId)}" aria-label="Cantidad de ${esc(p.nombre)}"><button type="button" data-mc-paso="1" data-linea="${esc(l.lineId)}" aria-label="Agregar uno de ${esc(p.nombre)}"${l.qty >= 99 ? ' disabled' : ''}>${ICONOS.mas}</button></div>
          <button type="button" class="mc-item__quitar" data-mc-quitar="${esc(l.lineId)}">Quitar</button>
        </div>
      </div>
    </li>`;
  }).join('');
  // «Completa el look»: piezas del mismo ambiente, de otra categoría, que no estén en el carrito
  const base = (items.find(l => l.lineId === ultimoAgregado) || orden[0]).producto;
  const enCarrito = new Set(items.map(l => l.id));
  const amb = new Set(base.ambientes || []);
  const cand = PRODUCTOS.filter(p => !enCarrito.has(p.id));
  const lookCand = [
    ...cand.filter(p => p.cat !== base.cat && (p.ambientes || []).some(a => amb.has(a))),
    ...cand.filter(p => (p.ambientes || []).some(a => amb.has(a))),
    ...cand.filter(p => p.masVendido), ...cand
  ].filter((p, i, a) => a.indexOf(p) === i);
  const look = [];
  for (const p of lookCand) { if (look.length === 2) break; if (!look.length || p.cat !== look[0].cat) look.push(p); }
  if (look.length < 2) look.push(...lookCand.filter(p => !look.includes(p)).slice(0, 2 - look.length));
  const t = tallerDe(base);
  const [, verbo] = raizOficio(base);
  const nota = t ? `Tu ${base.nombre.split(' ')[0].toLowerCase()} ${esFemenino(base) ? 'la' : 'lo'} ${verbo} ${t.nombre}, en ${t.ciudad}.` : '';
  return `<ul class="mc-lista">${lista}</ul>
  <div class="mc-resumen">
    <div class="mc-resumen__fila"><span>Subtotal · tu carrito (${cart.count()})</span><strong>${formatBs(sub)}</strong></div>
    <div class="barra-envio" role="progressbar" aria-label="Progreso hacia el envío gratis" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><div class="barra-envio__relleno" style="--p:${pct}%"></div></div>
    <p class="mc-resumen__msg">${falta ? `Te faltan ${formatBs(falta)} para el envío gratis en Santa Cruz.` : 'Ya tienes envío gratis en Santa Cruz.'}</p>
  </div>
  <div class="mc-botones"><a class="btn btn--contorno" href="/carrito">Ver carrito</a><a class="btn btn--primario" href="/checkout">Ir a pagar</a></div>
  <button type="button" class="mc-seguir" data-cerrar-carrito>Seguir comprando</button>
  ${look.length ? `<div class="mc-look"><p class="eyebrow mc-look__titulo">Completa el look</p>${look.map(p => `<div class="mini-pieza">
      <a href="/producto?id=${p.id}" tabindex="-1" aria-hidden="true"><img class="mini-pieza__img" src="${esc(miniatura(p))}" alt="" width="144" height="172" loading="lazy" decoding="async"></a>
      <div><a class="mini-pieza__nombre" href="/producto?id=${p.id}">${esc(p.nombre)}</a><p class="mini-pieza__meta">${esc(tallerLinea(p))}</p><p class="mini-pieza__precio">${formatBs(p.precio)}</p></div>
      <button type="button" class="btn btn--contorno btn--sm" data-mc-add="${esc(p.id)}" aria-label="Agregar ${esc(p.nombre)}">Agregar</button>
    </div>`).join('')}</div>` : ''}
  ${nota ? `<p class="mc-nota">${esc(nota)}</p>` : ''}`;
}

let ultimoFoco = null;
let cajonAbierto = null;
function renderMiniCarrito() {
  const cuerpo = document.querySelector('[data-mc-cuerpo]');
  if (!cuerpo) return;
  const act = document.activeElement;
  const claveFoco = act && cuerpo.contains(act)
    ? ['data-mc-paso', 'data-mc-input', 'data-mc-add'].map(a => act.hasAttribute(a) ? `[${a}="${CSS.escape(act.getAttribute(a))}"]${a === 'data-mc-paso' ? `[data-linea="${CSS.escape(act.dataset.linea)}"]` : ''}` : '').find(Boolean)
    : null;
  cuerpo.innerHTML = miniCarritoHTML();
  if (claveFoco) (cuerpo.querySelector(claveFoco) || document.getElementById('mini-carrito'))?.focus();
  else if (act && !act.isConnected && cajonAbierto) document.querySelector('#mini-carrito .cajon__cerrar')?.focus();
}

function abrirCajon(el, disparador) {
  if (!el) return;
  if (cajonAbierto && cajonAbierto !== el) cerrarCajon(cajonAbierto, false);
  cerrarPaneles();
  ultimoFoco = disparador || document.activeElement;
  cajonAbierto = el;
  el.classList.add('is-abierto');
  el.removeAttribute('aria-hidden');
  el.inert = false;
  velo().classList.add('is-visible');
  const sb = window.innerWidth - document.documentElement.clientWidth;
  if (sb > 0) document.body.style.paddingRight = `${sb}px`;
  document.body.classList.add('sin-scroll');
  document.querySelectorAll(`[aria-controls="${el.id}"]`).forEach(b => b.setAttribute('aria-expanded', 'true'));
  setTimeout(() => (el.querySelector('.cajon__cerrar') || el).focus({ preventScroll: true }), 60);
}
function cerrarCajon(el = cajonAbierto, devolverFoco = true) {
  if (!el) return;
  el.classList.remove('is-abierto');
  el.setAttribute('aria-hidden', 'true');
  el.inert = true;
  document.querySelectorAll(`[aria-controls="${el.id}"]`).forEach(b => b.setAttribute('aria-expanded', 'false'));
  if (cajonAbierto === el) cajonAbierto = null;
  if (!cajonAbierto) {
    velo().classList.remove('is-visible');
    document.body.classList.remove('sin-scroll');
    document.body.style.paddingRight = '';
  }
  if (el.id === 'mini-carrito') modoAgregado = false;
  if (devolverFoco && ultimoFoco && ultimoFoco.isConnected) ultimoFoco.focus({ preventScroll: true });
}
export function openMiniCart() {
  const el = document.getElementById('mini-carrito');
  if (!el) return;
  if (!el.classList.contains('is-abierto')) { if (!modoAgregado) ultimoAgregado = null; }
  renderMiniCarrito();
  abrirCajon(el, document.activeElement);
}
export function closeMiniCart() {
  const el = document.getElementById('mini-carrito');
  if (el?.classList.contains('is-abierto')) cerrarCajon(el);
}
export function addToCart(id, opts = {}) {
  const lineId = cart.add(id, opts);
  if (!lineId) { toast('No pudimos agregar esa pieza'); return null; }
  ultimoAgregado = lineId;
  modoAgregado = true;
  const el = document.getElementById('mini-carrito');
  if (el?.classList.contains('is-abierto')) renderMiniCarrito();
  else openMiniCart();
  return lineId;
}

let veloEl = null, veloCab = null;
function velo() {
  if (!veloEl) {
    veloEl = document.createElement('div');
    veloEl.className = 'velo';
    veloEl.addEventListener('click', () => cerrarCajon());
    document.body.appendChild(veloEl);
  }
  return veloEl;
}
function veloCabecera() {
  if (!veloCab) {
    veloCab = document.createElement('div');
    veloCab.className = 'velo velo--cabecera';
    veloCab.addEventListener('click', cerrarPaneles);
    document.body.appendChild(veloCab);
  }
  return veloCab;
}

/* ---------- Atrapar foco en cajones ---------- */
const FOCOS = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
function atraparFoco(e) {
  if (e.key !== 'Tab' || !cajonAbierto) return;
  const f = [...cajonAbierto.querySelectorAll(FOCOS)].filter(x => x.offsetParent !== null || x === document.activeElement);
  if (!f.length) return;
  const primero = f[0], ultimo = f[f.length - 1];
  if (!cajonAbierto.contains(document.activeElement)) { e.preventDefault(); primero.focus(); return; }
  if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
}

/* ==========================================================================
   Paneles de cabecera (mega menú y búsqueda)
   ========================================================================== */
let cab = null;
let megaAbierto = null;
let tAbrir = 0, tCerrar = 0;
function abrirMega(li) {
  if (!li || megaAbierto === li) return;
  cerrarBusqueda();
  if (megaAbierto) { megaAbierto.classList.remove('is-abierto'); megaAbierto.querySelector('.menu__enlace')?.setAttribute('aria-expanded', 'false'); }
  megaAbierto = li;
  li.classList.add('is-abierto');
  li.querySelector('.menu__enlace')?.setAttribute('aria-expanded', 'true');
  veloCabecera().classList.add('is-visible');
}
function cerrarMega() {
  clearTimeout(tAbrir); clearTimeout(tCerrar);
  if (!megaAbierto) return;
  megaAbierto.classList.remove('is-abierto');
  megaAbierto.querySelector('.menu__enlace')?.setAttribute('aria-expanded', 'false');
  megaAbierto = null;
  if (!cab?.classList.contains('is-buscando')) veloCab?.classList.remove('is-visible');
}
function abrirBusqueda(input) {
  if (!cab) return;
  cerrarMega();
  const panel = cab.querySelector('[data-bp]');
  panel.innerHTML = panelBusquedaHTML(input?.value || '');
  cab.classList.add('is-buscando');
  cab.querySelectorAll('.buscador__input, [data-abrir-busqueda]').forEach(x => x.setAttribute('aria-expanded', 'true'));
  veloCabecera().classList.add('is-visible');
}
function cerrarBusqueda() {
  if (!cab || !cab.classList.contains('is-buscando')) return;
  cab.classList.remove('is-buscando');
  cab.querySelectorAll('.buscador__input, [data-abrir-busqueda]').forEach(x => x.setAttribute('aria-expanded', 'false'));
  if (!megaAbierto) veloCab?.classList.remove('is-visible');
}
function cerrarPaneles() { cerrarMega(); cerrarBusqueda(); }

function prepararBuscador(form) {
  const input = form.querySelector('.buscador__input');
  const borrar = form.querySelector('.buscador__borrar');
  const inicial = document.body.dataset.page === 'buscar' ? (qs('q') || '') : '';
  input.value = inicial;
  borrar.hidden = !input.value;
  let tid = 0;
  input.addEventListener('focus', () => abrirBusqueda(input));
  input.addEventListener('input', () => {
    borrar.hidden = !input.value;
    clearTimeout(tid);
    tid = setTimeout(() => {
      // sincroniza el otro buscador (escritorio/móvil)
      cab.querySelectorAll('.buscador__input').forEach(o => { if (o !== input) o.value = input.value; });
      abrirBusqueda(input);
    }, 90);
  });
  borrar.addEventListener('click', () => { input.value = ''; borrar.hidden = true; input.focus(); abrirBusqueda(input); });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const q = input.value.trim();
    location.href = q ? linkBuscar(q) : '/catalogo';
  });
}

/* ==========================================================================
   Menú móvil
   ========================================================================== */
function menuMovilHTML() {
  const nav = document.body.dataset.nav || '';
  const cats = CATEGORIAS.map(c => `<li>
    <button type="button" class="menu-movil__boton" aria-expanded="${nav === c.slug}" aria-controls="mm-${c.slug}">${esc(c.nombre)}${ICONOS.mas}</button>
    <div class="menu-movil__panel${nav === c.slug ? ' is-abierto' : ''}" id="mm-${c.slug}"><ul class="menu-movil__sub">
      ${(c.subs || []).map(s => `<li><a href="/catalogo?cat=${c.slug}&sub=${s.slug}">${esc(s.nombre)}</a></li>`).join('')}
      <li><a class="is-fuerte" href="/catalogo?cat=${c.slug}">Ver todo ${esc(c.nombre)}</a></li>
    </ul></div></li>`).join('');
  return `<aside class="cajon cajon--izq menu-movil" id="menu-movil" role="dialog" aria-modal="true" aria-label="Menú" tabindex="-1" aria-hidden="true">
  <div class="cajon__cabeza"><a class="logo" href="/" aria-label="artefacto, ir al inicio" style="width:112px;height:22px"><span class="logo__img"></span></a>
    <button type="button" class="cajon__cerrar" data-cerrar-menu aria-label="Cerrar menú">${ICONOS.cerrar}</button></div>
  <div class="cajon__cuerpo">
    <form class="buscador menu-movil__buscar" role="search" action="/buscar" method="get"><label class="buscador__campo">${ICONOS.buscar}<span class="sr-only">Buscar</span><input class="buscador__input" type="search" name="q" placeholder="Busca sillas, lámparas, talleres…" enterkeyhint="search"></label></form>
    <ul class="menu-movil__lista">
      <li><a class="menu-movil__enlace" href="/catalogo?novedades=1">Novedades</a></li>
      ${cats}
      <li><a class="menu-movil__enlace" href="/talleres">Talleres</a></li>
      <li><a class="menu-movil__enlace" href="/diario">Diario</a></li>
    </ul>
    <ul class="menu-movil__secundario">
      <li><a href="/asesoria">${ICONOS.chat}Asesoría de diseño gratis</a></li>
      <li><a href="/showroom">${ICONOS.tienda}Showroom</a></li>
      <li><a href="/favoritos">${ICONOS.corazon}Favoritos <span class="texto-sec" data-favs-texto></span></a></li>
      <li><a href="/cuenta">${ICONOS.usuario}Cuenta</a></li>
      <li><a href="/ayuda">${ICONOS.info}Ayuda</a></li>
    </ul>
    <div class="menu-movil__redes"><a href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a><a href="${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a></div>
  </div>
</aside>`;
}

/* ==========================================================================
   Pie
   ========================================================================== */
function pieHTML() {
  const col = (titulo, id, links) => `<div class="pie__col">
    <h2 class="pie__h"><button type="button" class="pie__titulo" aria-expanded="false" aria-controls="pie-${id}">${titulo}${ICONOS.mas}</button></h2>
    <div class="pie__panel" id="pie-${id}"><ul class="pie__lista">${links.map(([t, h, ext]) => `<li><a href="${esc(h)}"${ext ? ' target="_blank" rel="noopener"' : ''}>${esc(t)}</a></li>`).join('')}</ul></div>
  </div>`;
  const tienda = [...CATEGORIAS.map(c => [c.nombre, `/catalogo?cat=${c.slug}`]), ['Novedades', '/catalogo?novedades=1']];
  const talleres = LISTA_TALLERES.map(t => [`${t.nombre} · ${t.ciudad}`, `/taller?id=${t.slug}`]);
  const ayuda = [['Envíos y plazos', '/ayuda#envios'], ['Devoluciones', '/ayuda#devoluciones'], ['Cuidado de las piezas', '/ayuda#cuidados'], ['Medios de pago', '/ayuda#pagos'], ['Preguntas frecuentes', '/ayuda'], ['Contacto · WhatsApp', '/ayuda#contacto']];
  const artefacto = [['Sobre nosotros', '/talleres'], ['Diario', '/diario'], ['Showroom', '/showroom'], ['Asesoría de diseño', '/asesoria'], ['Trabaja con nosotros', waLink('Hola artefacto, me gustaría trabajar con ustedes / sumar mi taller.'), true]];
  return `<footer class="pie">
  <div class="contenedor pie__interior">
    <div class="pie__grilla">
      <div class="pie__marca">
        <a class="logo logo--claro" href="/" aria-label="artefacto, ir al inicio"><span class="logo__img"></span></a>
        <p class="pie__frase">Diseño de autor hecho a mano en Bolivia.</p>
        <p class="pie__direccion"><a href="/showroom">Showroom · Av. San Martín, Equipetrol · Santa Cruz</a></p>
      </div>
      ${col('Tienda', 'tienda', tienda)}
      ${col('Talleres', 'talleres', talleres)}
      ${col('Ayuda', 'ayuda', ayuda)}
      ${col('Artefacto', 'artefacto', artefacto)}
    </div>
    <div class="pie__base">
      <p>© 2026 Artefacto · Santa Cruz de la Sierra, Bolivia · Proyecto académico</p>
      <div class="pie__base-der">
        <nav class="pie__redes" aria-label="Redes sociales"><a href="${INSTAGRAM}" target="_blank" rel="noopener">Instagram</a><a href="${WHATSAPP}" target="_blank" rel="noopener">WhatsApp</a></nav>
        <span class="pie__pagos">QR Simple · Tarjeta · Transferencia</span>
      </div>
    </div>
  </div>
</footer>`;
}
function pieCheckoutHTML() {
  return `<footer class="pie pie--checkout"><div class="contenedor"><div class="pie__base">
    <p>© 2026 Artefacto · Santa Cruz de la Sierra · Proyecto académico</p>
    <a href="${waLink('Hola artefacto, tengo una duda con mi pedido.')}" target="_blank" rel="noopener">${ICONOS.chat}¿Dudas con tu pedido? Escríbenos por WhatsApp</a>
  </div></div></footer>`;
}

/* ==========================================================================
   Contadores
   ========================================================================== */
function pintarContadores(pulso = false) {
  const n = cart.count(), f = favs.count();
  document.querySelectorAll('[data-contador-carrito]').forEach(el => {
    const cambio = el.textContent !== String(n);
    el.textContent = n > 99 ? '99+' : n;
    el.classList.toggle('is-cero', !n);
    if (pulso && cambio && n) { el.classList.remove('is-pulso'); void el.offsetWidth; el.classList.add('is-pulso'); }
  });
  document.querySelectorAll('[data-abrir-carrito]').forEach(b => b.setAttribute('aria-label', n ? `Abrir carrito, ${piezas(n)}` : 'Abrir carrito, vacío'));
  document.querySelectorAll('[data-contador-favs]').forEach(el => { el.textContent = f; el.classList.toggle('is-cero', !f); });
  document.querySelectorAll('[data-favs-enlace]').forEach(a => a.setAttribute('aria-label', f ? `Favoritos, ${piezas(f)}` : 'Favoritos'));
  document.querySelectorAll('[data-favs-texto]').forEach(el => { el.textContent = f ? `(${f})` : ''; });
}

/* ==========================================================================
   Init
   ========================================================================== */
function montar(id, html, clase) {
  let el = document.getElementById(id);
  if (!el) {
    el = document.createElement('div');
    el.id = id;
    if (id === 'site-header') document.body.prepend(el); else document.body.appendChild(el);
  }
  if (clase) el.className = clase;
  el.innerHTML = html;
  return el;
}

function init() {
  document.documentElement.classList.remove('no-js');
  document.documentElement.classList.add('js');
  const esCheckout = document.body.dataset.layout === 'checkout';

  // Saltar al contenido
  const main = document.getElementById('main') || document.querySelector('main');
  if (main && !document.querySelector('.saltar-contenido')) {
    if (!main.id) main.id = 'main';
    main.setAttribute('tabindex', '-1');
    const s = document.createElement('a');
    s.className = 'saltar-contenido'; s.href = `#${main.id}`; s.textContent = 'Saltar al contenido';
    document.body.prepend(s);
  }

  // Cabecera
  cab = montar('site-header', esCheckout ? cabeceraCheckoutHTML() : cabeceraHTML(), `cabecera${esCheckout ? ' cabecera--checkout' : ''}`);
  cab.setAttribute('role', 'banner');

  // Pie
  const pie = montar('site-footer', esCheckout ? pieCheckoutHTML() : pieHTML());

  // Mini carrito
  if (!document.getElementById('mini-carrito')) {
    document.body.insertAdjacentHTML('beforeend', `<aside class="cajon" id="mini-carrito" role="dialog" aria-modal="true" aria-labelledby="mc-titulo" tabindex="-1" aria-hidden="true">
      <div class="cajon__cabeza"><h2 class="cajon__titulo" id="mc-titulo">Tu carrito</h2><button type="button" class="cajon__cerrar" data-cerrar-carrito aria-label="Cerrar carrito">${ICONOS.cerrar}</button></div>
      <div class="cajon__cuerpo" data-mc-cuerpo></div></aside>`);
    document.getElementById('mini-carrito').inert = true;
  }

  // Menú móvil + WhatsApp flotante
  if (!esCheckout) {
    document.body.insertAdjacentHTML('beforeend', menuMovilHTML());
    document.getElementById('menu-movil').inert = true;
    if (!document.querySelector('.wa-flotante') && document.body.dataset.wa !== 'no') {
      document.body.insertAdjacentHTML('beforeend', `<a class="wa-flotante" href="${waLink('Hola artefacto, tengo una consulta.')}" target="_blank" rel="noopener" aria-label="Escríbenos por WhatsApp">${ICONOS.whatsapp}<span class="wa-flotante__texto">Escríbenos</span></a>`);
    }
  }

  instalarDelegacion();
  pintarContadores();
  cart.onChange(() => { pintarContadores(true); if (document.getElementById('mini-carrito')?.classList.contains('is-abierto')) renderMiniCarrito(); });
  favs.onChange(() => pintarContadores());

  /* ---- Eventos de cabecera ---- */
  if (!esCheckout) {
    cab.querySelectorAll('form.buscador').forEach(prepararBuscador);
    // Mega menús: hover con intención + foco
    cab.querySelectorAll('[data-mega]').forEach(li => {
      li.addEventListener('mouseenter', () => {
        clearTimeout(tCerrar); clearTimeout(tAbrir);
        if (window.matchMedia('(max-width: 768px)').matches) return;
        tAbrir = setTimeout(() => abrirMega(li), megaAbierto ? 0 : 120);
      });
      li.addEventListener('mouseleave', () => { clearTimeout(tAbrir); tCerrar = setTimeout(cerrarMega, 180); });
      li.addEventListener('focusin', () => { clearTimeout(tCerrar); abrirMega(li); });
      li.addEventListener('focusout', e => { if (!li.contains(e.relatedTarget)) cerrarMega(); });
    });
    cab.querySelectorAll('.menu__item:not([data-mega])').forEach(li => li.addEventListener('mouseenter', () => { clearTimeout(tAbrir); tCerrar = setTimeout(cerrarMega, 120); }));
    // Cerrar búsqueda al salir con el foco
    cab.addEventListener('focusout', e => {
      if (!cab.classList.contains('is-buscando')) return;
      const n = e.relatedTarget;
      if (n && (n.closest('.buscador') || n.closest('.busqueda-panel') || n.closest('[data-abrir-busqueda]'))) return;
      setTimeout(() => { if (!cab.contains(document.activeElement) || !document.activeElement.closest('.buscador, .busqueda-panel')) cerrarBusqueda(); }, 0);
    });
    // Evita que el clic dentro del panel quite el foco del buscador antes de navegar
    cab.querySelector('.busqueda-panel')?.addEventListener('mousedown', e => e.preventDefault());
    cab.querySelector('[data-abrir-busqueda]')?.addEventListener('click', () => {
      if (cab.classList.contains('is-buscando')) { cerrarBusqueda(); return; }
      const inp = cab.querySelector('.buscador--movil .buscador__input');
      abrirBusqueda(inp);
      setTimeout(() => inp?.focus(), 30);
    });
    cab.querySelector('[data-abrir-menu]')?.addEventListener('click', e => abrirCajon(document.getElementById('menu-movil'), e.currentTarget));
  }
  document.addEventListener('click', e => {
    if (e.target.closest('[data-abrir-carrito]')) { e.preventDefault(); modoAgregado = false; openMiniCart(); return; }
    if (e.target.closest('[data-cerrar-carrito]')) { closeMiniCart(); return; }
    if (e.target.closest('[data-cerrar-menu]')) { cerrarCajon(document.getElementById('menu-movil')); return; }
    const mmb = e.target.closest('.menu-movil__boton');
    if (mmb) {
      const abierto = mmb.getAttribute('aria-expanded') === 'true';
      mmb.setAttribute('aria-expanded', !abierto);
      document.getElementById(mmb.getAttribute('aria-controls'))?.classList.toggle('is-abierto', !abierto);
      return;
    }
    // Mini carrito
    const mc = e.target.closest('#mini-carrito');
    if (mc) {
      const paso = e.target.closest('[data-mc-paso]');
      if (paso) {
        const l = cart.items().find(x => x.lineId === paso.dataset.linea);
        if (l) cart.setQty(l.lineId, l.qty + Number(paso.dataset.mcPaso));
        return;
      }
      const quitar = e.target.closest('[data-mc-quitar]');
      if (quitar) {
        const l = cart.items().find(x => x.lineId === quitar.dataset.mcQuitar);
        if (l) {
          const copia = { id: l.id, qty: l.qty, variante: l.variante };
          cart.remove(l.lineId);
          toast(`${l.producto.nombre} se quitó del carrito`, { accion: 'Deshacer', onAccion: () => cart.add(copia.id, copia) });
        }
        return;
      }
      const add = e.target.closest('[data-mc-add]');
      if (add) { addToCart(add.dataset.mcAdd); return; }
      if (e.target.closest('a[href]')) cerrarCajon(mc, false);
    }
  });
  document.addEventListener('change', e => {
    const inp = e.target.closest('[data-mc-input]');
    if (inp) cart.setQty(inp.dataset.mcInput, Math.max(1, Math.min(99, Math.floor(Number(inp.value) || 1))));
  });

  // Pie: acordeones en móvil
  const mqMovil = window.matchMedia('(max-width: 768px)');
  const ajustarPie = () => pie.querySelectorAll('.pie__titulo').forEach(b => {
    b.disabled = !mqMovil.matches;
    if (!mqMovil.matches) { b.setAttribute('aria-expanded', 'true'); document.getElementById(b.getAttribute('aria-controls'))?.classList.remove('is-abierto'); }
    else if (!b.dataset.tocado) b.setAttribute('aria-expanded', 'false');
  });
  ajustarPie();
  mqMovil.addEventListener('change', ajustarPie);
  pie.addEventListener('click', e => {
    const b = e.target.closest('.pie__titulo');
    if (!b || b.disabled) return;
    const abierto = b.getAttribute('aria-expanded') === 'true';
    b.dataset.tocado = '1';
    b.setAttribute('aria-expanded', !abierto);
    document.getElementById(b.getAttribute('aria-controls'))?.classList.toggle('is-abierto', !abierto);
  });
  mqMovil.addEventListener('change', () => { if (!mqMovil.matches && document.getElementById('menu-movil')?.classList.contains('is-abierto')) cerrarCajon(document.getElementById('menu-movil'), false); });

  // Teclado: Esc cierra (cajón → búsqueda → mega) y foco atrapado
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (cajonAbierto) { cerrarCajon(); return; }
      if (cab?.classList.contains('is-buscando')) {
        const inp = document.activeElement?.closest?.('.buscador') ? document.activeElement : null;
        cerrarBusqueda(); inp?.blur(); return;
      }
      if (megaAbierto) { const a = megaAbierto.querySelector('.menu__enlace'); cerrarMega(); a?.focus(); }
    }
    atraparFoco(e);
  });

  // Cabecera fija que se compacta + variables de altura
  const medir = () => {
    const h = cab.offsetHeight;
    const aviso = cab.querySelector('.aviso-superior')?.offsetHeight || 0;
    document.documentElement.style.setProperty('--cab-h', `${h}px`);
    document.documentElement.style.setProperty('--aviso-h', `${aviso}px`);
    document.documentElement.style.setProperty('--cab-visible', `${h - aviso}px`);
  };
  medir();
  if ('ResizeObserver' in window) new ResizeObserver(medir).observe(cab);
  let tick = false;
  const alScroll = () => {
    tick = false;
    const y = window.scrollY;
    cab.classList.toggle('is-compacta', y > 80 && !esCheckout);
    cab.classList.toggle('is-elevada', y > 4);
  };
  window.addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(alScroll); } }, { passive: true });
  alScroll();

  // Reveal automático (también para contenido pintado después)
  revealOnScroll(document);
  if ('MutationObserver' in window) {
    let pend = false;
    new MutationObserver(() => {
      if (pend) return; pend = true;
      queueMicrotask(() => { pend = false; revealOnScroll(document); sincronizarFavs(); });
    }).observe(document.body, { childList: true, subtree: true });
  }
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init, { once: true });
else init();
