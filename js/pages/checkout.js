// /checkout — Datos y envío (D08 / M08).
// Además exporta las utilidades del flujo de compra (totales, envío, resumen, pasos, iconos),
// que reutilizan carrito.js, pago.js y confirmacion.js. La página solo se inicializa si
// <body data-page="checkout">.
import { cart, checkout, perfil, formatBs, esc, toast, WHATSAPP, waLink } from '/js/app.js?v=20261216b';
import { tallerPorSlug } from '/js/data/talleres.js?v=20261216b';

/* ------------------------------------------------------------------ */
/* Utilidades compartidas                                              */
/* ------------------------------------------------------------------ */

export const USD_TASA = 6.96;
export const usd = (bs) => Math.round((Number(bs) || 0) / USD_TASA).toLocaleString('es-BO');

export const CUPONES = { ARTEFACTO10: 10 };

export const DEPARTAMENTOS = {
  'Santa Cruz': ['Santa Cruz de la Sierra', 'Montero', 'Warnes', 'Cotoca', 'La Guardia', 'Samaipata', 'San Ignacio de Velasco', 'Concepción'],
  'La Paz': ['La Paz', 'El Alto', 'Copacabana', 'Coroico', 'Viacha', 'Achacachi'],
  'Cochabamba': ['Cochabamba', 'Quillacollo', 'Sacaba', 'Tiquipaya', 'Vinto', 'Punata'],
  'Chuquisaca': ['Sucre', 'Monteagudo', 'Camargo'],
  'Tarija': ['Tarija', 'Yacuiba', 'Bermejo', 'Villamontes'],
  'Oruro': ['Oruro', 'Challapata', 'Huanuni'],
  'Potosí': ['Potosí', 'Uyuni', 'Tupiza', 'Villazón'],
  'Beni': ['Trinidad', 'Riberalta', 'Rurrenabaque', 'Guayaramerín'],
  'Pando': ['Cobija']
};

export const SHOWROOM = 'Av. San Martín, Equipetrol · lun a sáb, 10:00–19:00';
const ENVIO_BASE = 120;
const ENVIO_SEGUNDO = 60;
const UMBRAL_GRATIS = 1000;

// Días de tránsito [mín, máx] según departamento.
export function transito(depto) {
  if (depto === 'Santa Cruz') return [2, 4];
  if (depto === 'La Paz' || depto === 'Cochabamba') return [3, 5];
  return [4, 7];
}

const rango = ([a, b], u = 'días') => `${a}–${b} ${u}`;

/** Semanas máximas de fabricación de un producto bajo pedido (0 si está en stock). */
export function diasFabricacion(p) {
  if (!p || p.estado !== 'bajo-pedido') return 0;
  const m = String(p.plazo || '').match(/(\d+)\s*(?:[–—-]|a)\s*(\d+)\s*semana/i);
  if (m) return Number(m[2]) * 7;
  const s = String(p.plazo || '').match(/(\d+)\s*semana/i);
  return s ? Number(s[1]) * 7 : 28;
}

/** «Bajo pedido · 4–5 semanas» o «En stock · 2–4 días». */
export function plazoCorto(p, depto = 'Santa Cruz') {
  if (!p) return '';
  if (p.estado === 'bajo-pedido') {
    const m = String(p.plazo || '').match(/(\d+)\s*(?:[–—-]|a)\s*(\d+)\s*semanas?/i);
    return m ? `Bajo pedido · ${m[1]}–${m[2]} semanas` : `Bajo pedido · ${p.plazo || 'a pedido'}`;
  }
  return `En stock · ${rango(transito(depto))}`;
}

export function esBajoPedido(p) { return p && p.estado === 'bajo-pedido'; }

export function tallerDe(p) {
  const t = p ? tallerPorSlug(p.taller) : null;
  return t || { slug: p?.taller || '', nombre: p?.taller || 'Taller', ciudad: '' };
}

export function hechoEn(p) {
  if (p?.origen) return p.origen;
  const t = tallerDe(p);
  return t.ciudad ? `Hecho a mano en ${t.ciudad}` : 'Hecho a mano en Bolivia';
}

/** Variante elegida (nombre) e imagen principal de una línea del carrito. */
export function varianteDe(linea) {
  const p = linea.producto || {};
  const vs = p.variantes || [];
  const nombre = typeof linea.variante === 'string' ? linea.variante : (linea.variante?.nombre || null);
  const v = vs.find(x => x.nombre === nombre) || (nombre ? null : vs[0]) || null;
  const img = (v?.imgs && v.imgs[0]) || (p.thumbs && p.thumbs[0]) || (p.imgs && p.imgs[0]) || '';
  return { nombre: nombre || v?.nombre || p.acabado || p.material || '', img, thumb: img };
}

/** Las fotos de producto no tienen versión -sm: se usa la ruta tal cual. */
export function miniatura(src) { return src || ''; }

/** Coste y textos del envío. costo = null → «Cotización». */
export function calcularEnvio({ subtotal, metodo = 'domicilio', departamento = 'Santa Cruz', ciudad = '', modalidad = 'junto', items = [] } = {}) {
  const mixto = items.some(l => esBajoPedido(l.producto)) && items.some(l => !esBajoPedido(l.producto));
  if (metodo === 'showroom') {
    return { costo: 0, etiqueta: 'Gratis', titulo: 'Retiro en showroom Equipetrol', destino: 'showroom', plazo: 'Te avisamos cuando esté lista', mixto };
  }
  if (metodo === 'exterior') {
    return { costo: null, etiqueta: 'Cotización', titulo: 'Envío al exterior', destino: 'el exterior', plazo: 'Te escribimos en 24 h hábiles', mixto };
  }
  // Misma regla que cart.envio() de app.js: gratis desde Bs 1.000 en Santa Cruz (capital).
  const sinTildes = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const zonaGratis = departamento === 'Santa Cruz' && (!ciudad || sinTildes(ciudad).includes('santa cruz'));
  const gratis = zonaGratis && subtotal >= UMBRAL_GRATIS;
  let costo = gratis ? 0 : ENVIO_BASE;
  if (mixto && modalidad === 'dos' && !gratis) costo += ENVIO_SEGUNDO;
  return {
    costo, etiqueta: costo === 0 ? 'Gratis' : formatBs(costo), titulo: 'Envío a domicilio',
    destino: ciudad || departamento, plazo: rango(transito(departamento)), gratis, mixto,
    zonaGratis, falta: zonaGratis ? Math.max(0, UMBRAL_GRATIS - subtotal) : null
  };
}

/** Totales del pedido según el carrito y lo guardado en checkout. */
export function totales(st = estado()) {
  const items = cart.items();
  const subtotal = Number(cart.subtotal()) || 0;
  const piezas = Number(cart.count()) || 0;
  const pct = CUPONES[st.cupon] || 0;
  const descuento = Math.round(subtotal * pct / 100);
  const env = calcularEnvio({ subtotal, metodo: st.metodo || 'domicilio', departamento: st.departamento || 'Santa Cruz', ciudad: st.ciudad || '', modalidad: st.modalidad || 'junto', items });
  const envio = env.costo ?? 0;
  const total = subtotal - descuento + envio;
  return { items, subtotal, piezas, pct, cupon: pct ? st.cupon : null, descuento, env, envio, total };
}

export function estado() {
  try { return checkout.get() || {}; } catch { return {}; }
}
export function guardar(parcial) {
  const nuevo = { ...estado(), ...parcial };
  checkout.set(nuevo);
  return nuevo;
}

export function nuevoNumeroPedido() {
  return 'AR-' + String(Math.floor(10000 + Math.random() * 90000));
}

const NUM_PALABRA = ['Ningún', 'Un', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis'];
export function talleresDe(items) {
  const vistos = new Map();
  items.forEach(l => { const t = tallerDe(l.producto); if (!vistos.has(t.slug)) vistos.set(t.slug, t); });
  return [...vistos.values()];
}
export function fraseTalleres(n) {
  if (n === 1) return 'Un taller prepara tu pedido.';
  return `${NUM_PALABRA[n] || n} talleres preparan tu pedido.`;
}

/* Iconos (trazo 1,5 px, currentColor) */
const P = {
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  truck: '<path d="M3 6.5h11v9H3zM14 9.5h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
  pin: '<path d="M12 21s-6.5-6-6.5-11a6.5 6.5 0 0113 0c0 5-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0112 7.6 4.3 4.3 0 0119.5 10c0 5.4-7.5 10-7.5 10z"/>',
  qr: '<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 14h2v2h-2zM14 18h2v2h-2zM18 18h2v2h-2zM16 16h2v2h-2z"/>',
  card: '<rect x="3" y="5.5" width="18" height="13" rx="1.5"/><path d="M3 10h18M6.5 15h4"/>',
  bank: '<path d="M3 9.5L12 4l9 5.5M4.5 10v8M9 10v8M15 10v8M19.5 10v8M3 20h18"/>',
  store: '<path d="M4 9.5V20h16V9.5M3 5h18l-1 4.5H4zM9.5 20v-5.5h5V20"/>',
  arrow: '<path d="M4 12h15M14 6.5l5.5 5.5-5.5 5.5"/>',
  arrowL: '<path d="M20 12H5M10 6.5L4.5 12l5.5 5.5"/>',
  chevron: '<path d="M6.5 9.5l5.5 5.5 5.5-5.5"/>',
  chevronL: '<path d="M14.5 6l-6 6 6 6"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.2"/>',
  gift: '<path d="M4 9h16v4H4zM5.5 13h13v7h-13zM12 9v11M12 9S10.5 4.5 8 5.5 9 9 12 9zM12 9s1.5-4.5 4-3.5S15 9 12 9z"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="1.5"/><path d="M8 10.5V8a4 4 0 018 0v2.5"/>',
  chat: '<path d="M4.5 19.5l1.2-3.6A7.5 7.5 0 1112 19.5a7.6 7.6 0 01-3.6-.9z"/>',
  user: '<circle cx="12" cy="8.5" r="3.8"/><path d="M4.5 20c1.2-3.6 4-5.3 7.5-5.3s6.3 1.7 7.5 5.3"/>',
  download: '<path d="M12 4v11M7 10.5l5 5 5-5M5 20h14"/>',
  share: '<path d="M12 15V4M7.5 8.5L12 4l4.5 4.5M5 13v7h14v-7"/>',
  refresh: '<path d="M19.5 12a7.5 7.5 0 11-2.2-5.3M19.5 4.5v4.5H15"/>',
  bag: '<path d="M5 8h14l-1 12H6zM9 8V6.5a3 3 0 016 0V8"/>',
  copy: '<rect x="8.5" y="8.5" width="11" height="11" rx="1.2"/><path d="M15.5 8.5v-3a1 1 0 00-1-1h-9a1 1 0 00-1 1v9a1 1 0 001 1h3"/>',
  shield: '<path d="M12 3.5l7 2.5v5.5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V6z"/><path d="M8.8 12l2.2 2.2 4.2-4.4"/>',
  tag: '<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.3"/>'
};
export function ico(nombre, tam = 18, extra = '') {
  return `<svg class="ico ico--${nombre} ${extra}" width="${tam}" height="${tam}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${P[nombre] || ''}</svg>`;
}

/** Indicador de pasos: actual = 'datos' | 'pago'. */
export function pasosHTML(actual) {
  const pasos = [
    { k: 'carrito', label: 'Carrito', href: '/carrito' },
    { k: 'datos', label: 'Datos y envío', href: '/checkout' },
    { k: 'pago', label: 'Pago', href: '/pago' },
    { k: 'confirmacion', label: 'Confirmación', href: null }
  ];
  const idx = pasos.findIndex(p => p.k === actual);
  return `<nav class="pasos" aria-label="Pasos de la compra"><ol class="pasos__lista">${pasos.map((p, i) => {
    const hecho = i < idx, actualP = i === idx;
    const marca = hecho ? ico('check', 14) : String(i + 1);
    const inner = `<span class="pasos__num" aria-hidden="true">${marca}</span><span class="pasos__label">${esc(p.label)}</span>${hecho ? '<span class="sr-only"> (completado)</span>' : ''}`;
    return `<li class="pasos__item ${hecho ? 'is-hecho' : ''} ${actualP ? 'is-actual' : ''}" ${actualP ? 'aria-current="step"' : ''}>${hecho && p.href ? `<a href="${p.href}">${inner}</a>` : `<span>${inner}</span>`}</li>`;
  }).join('')}</ol></nav>`;
}

/** Líneas compactas para los resúmenes laterales. */
export function lineasResumenHTML(items, { depto = 'Santa Cruz' } = {}) {
  return `<ul class="resumen__lineas">${items.map(l => {
    const p = l.producto || {}; const v = varianteDe(l); const t = tallerDe(p);
    return `<li class="resumen__linea">
      <a class="resumen__foto" href="/producto?id=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true">
        <img src="${esc(v.thumb)}" alt="" width="56" height="68" loading="lazy" decoding="async">
        <span class="resumen__qty">${l.qty}</span>
      </a>
      <div class="resumen__info">
        <a class="resumen__nombre" href="/producto?id=${encodeURIComponent(p.id)}">${esc(p.nombre)}</a>
        <span class="resumen__meta">${esc([v.nombre, t.nombre].filter(Boolean).join(' · '))}</span>
        <span class="resumen__plazo">${esc(plazoCorto(p, depto))}<span class="sr-only"> · Cantidad ${l.qty}</span></span>
      </div>
      <span class="resumen__precio">${formatBs((p.precio || 0) * l.qty)}</span>
    </li>`;
  }).join('')}</ul>`;
}

/** Filas de totales (subtotal, envío, descuento, total). */
export function totalesHTML(t, { cuponEditable = false, etiquetaTotal = 'Total' } = {}) {
  const destino = t.env.destino === 'showroom' ? 'retiro en showroom' : t.env.destino;
  return `<dl class="resumen__totales">
    <div class="resumen__fila"><dt>Subtotal <span class="resumen__tenue">(${t.piezas} ${t.piezas === 1 ? 'pieza' : 'piezas'})</span></dt><dd>${formatBs(t.subtotal)}</dd></div>
    <div class="resumen__fila"><dt>Envío · ${esc(destino)}</dt><dd class="${t.env.costo === 0 ? 'resumen__gratis' : ''}">${esc(t.env.etiqueta)}</dd></div>
    <div class="resumen__fila resumen__fila--descuento">${t.descuento
      ? `<dt>Descuento <span class="resumen__cupon">${esc(t.cupon)} · ${t.pct} %</span>${cuponEditable ? ` <button type="button" class="enlace-mini" data-quitar-cupon>Quitar</button>` : ''}</dt><dd>− ${formatBs(t.descuento)}</dd>`
      : `<dt>Descuento</dt><dd>${cuponEditable ? `<button type="button" class="enlace-mini" data-abrir-cupon aria-expanded="false" aria-controls="cupon-resumen">Agregar código</button>` : '—'}</dd>`}</div>
    ${cuponEditable && !t.descuento ? `<div class="resumen__cupon-form" id="cupon-resumen" hidden>
      <form class="cupon" data-cupon novalidate>
        <label class="sr-only" for="cupon-resumen-input">Código de descuento</label>
        <input id="cupon-resumen-input" class="cupon__input" name="cupon" placeholder="Código de descuento" autocomplete="off" aria-describedby="cupon-resumen-msg">
        <button class="btn btn--contorno btn--sm" type="submit">Aplicar</button>
      </form>
      <p class="cupon__msg" id="cupon-resumen-msg" role="status" aria-live="polite"></p>
    </div>` : ''}
    <div class="resumen__fila resumen__fila--total"><dt>${esc(etiquetaTotal)}</dt><dd><strong>${formatBs(t.total)}</strong><span class="resumen__usd">≈ USD ${usd(t.total)} · referencial</span></dd></div>
  </dl>`;
}

/** Valida y aplica un código. Devuelve {ok, msg}. */
export function aplicarCupon(codigo) {
  const c = String(codigo || '').trim().toUpperCase().replace(/\s+/g, '');
  if (!c) return { ok: false, msg: 'Escribe un código de descuento.' };
  if (!CUPONES[c]) return { ok: false, msg: `El código «${c}» no es válido o ya venció.` };
  guardar({ cupon: c });
  return { ok: true, msg: `Código ${c} aplicado: ${CUPONES[c]} % de descuento.` };
}

export function vacioHTML(titulo = 'Tu carrito está vacío') {
  return `<section class="flujo-vacio contenedor">
    <span class="flujo-vacio__ico">${ico('bag', 28)}</span>
    <h1 class="h2">${esc(titulo)}</h1>
    <p>Para continuar con la compra agrega al menos una pieza.</p>
    <div class="flujo-vacio__acciones">
      <a class="btn btn--primario" href="/catalogo">Explorar el catálogo ${ico('arrow', 16)}</a>
      <a class="btn btn--contorno" href="/carrito">Ver el carrito</a>
    </div>
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Página /checkout                                                    */
/* ------------------------------------------------------------------ */

// (la inicialización está al final del módulo, tras declarar sus constantes)

function iniciarCheckout() {
  const main = document.getElementById('main');
  if (!cart.items().length) {
    main.innerHTML = pasosHTML('datos') + vacioHTML('No hay piezas para pagar');
    return;
  }
  const st = estado();
  if (!st.pedido) guardar({ pedido: nuevoNumeroPedido() });
  aplicarPerfil();
  main.innerHTML = plantilla(estado());
  rellenar(estado());
  montarCiudades();
  actualizarMetodo();
  pintarResumen();
  enlazar();
  // Enlaces «Editar» desde /pago: /checkout#campo
  const destino = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (destino) { destino.scrollIntoView({ block: 'center' }); destino.focus({ preventScroll: true }); }
  cart.onChange?.(() => { if (!cart.items().length) location.reload(); else pintarResumen(); });
}

/** Completa los campos vacíos con el perfil local (una sola vez por compra). */
function aplicarPerfil() {
  const pf = perfil.get();
  const st = estado();
  if (!pf || st.perfilAplicado) return;
  const mapa = { correo: pf.correo, prefijo: pf.prefijo, celular: pf.celular, nombre: pf.nombre, departamento: pf.departamento,
    ciudad: pf.ciudad, zona: pf.zona, calle: pf.direccion, nit: pf.nit, razon: pf.razon };
  const extra = { perfilAplicado: true };
  Object.entries(mapa).forEach(([k, v]) => { if (v && !st[k]) extra[k] = v; });
  if (pf.departamento && !DEPARTAMENTOS[pf.departamento]) delete extra.departamento;
  if (pf.nit && st.pideFactura == null) extra.pideFactura = true;
  guardar(extra);
}

function opciones(lista, sel) {
  return lista.map(v => `<option value="${esc(v)}" ${v === sel ? 'selected' : ''}>${esc(v)}</option>`).join('');
}

function campo({ id, label, tipo = 'text', ayuda = '', req = true, auto = '', extra = '', placeholder = '', ancho = '' }) {
  return `<div class="campo co-campo ${ancho}" data-campo="${id}">
    <label for="${id}">${esc(label)}${req ? '' : ' <span class="co-opcional">(opcional)</span>'}</label>
    <div class="co-input">
      <input id="${id}" name="${id}" type="${tipo}" ${req ? 'required aria-required="true"' : ''} ${auto ? `autocomplete="${auto}"` : ''} ${placeholder ? `placeholder="${esc(placeholder)}"` : ''} aria-describedby="${id}-ayuda ${id}-error" ${extra}>
      <span class="co-input__ok" aria-hidden="true">${ico('check', 16)}</span>
    </div>
    <p class="co-error" id="${id}-error" aria-live="polite"></p>
    ${ayuda ? `<p class="co-ayuda" id="${id}-ayuda">${ayuda}</p>` : `<span id="${id}-ayuda" hidden></span>`}
  </div>`;
}

function plantilla(st) {
  const deptos = Object.keys(DEPARTAMENTOS);
  return `${pasosHTML('datos')}
  <div class="co-movil-resumen" data-resumen-movil>
    <button type="button" class="co-movil-resumen__btn" aria-expanded="false" aria-controls="co-resumen">
      ${ico('bag', 18)} <span data-resumen-label>Ver resumen</span> ${ico('chevron', 16, 'co-movil-resumen__chev')}
      <strong class="co-movil-resumen__total" data-total-movil></strong>
    </button>
  </div>
  <div class="contenedor co-grid">
    <form class="co-form" id="form-checkout" novalidate aria-labelledby="co-titulo">
      <h1 class="sr-only" id="co-titulo">Datos de contacto y envío</h1>
      <div class="co-errores" id="co-errores" role="alert" tabindex="-1" hidden></div>

      <section class="co-seccion" aria-labelledby="h-contacto">
        <div class="co-seccion__cab">
          <h2 class="co-h2" id="h-contacto">Contacto</h2>
          <p class="co-cab-extra">${perfil.get() ? `Usamos los datos guardados en <a class="enlace-sub" href="/cuenta">Mi cuenta</a>` : 'Compras sin registrarte'}</p>
        </div>
        <div class="co-fila">
          ${campo({ id: 'correo', label: 'Correo electrónico', tipo: 'email', auto: 'email', ayuda: 'Te enviamos la confirmación y la factura aquí.', placeholder: 'tu@correo.com', extra: 'inputmode="email" spellcheck="false"' })}
          <div class="campo co-campo" data-campo="celular">
            <label for="celular">Celular (WhatsApp)</label>
            <div class="co-input co-input--tel">
              <label class="sr-only" for="prefijo">Código de país</label>
              <select id="prefijo" name="prefijo" class="co-prefijo" autocomplete="tel-country-code">
                ${[['+591', 'Bolivia'], ['+51', 'Perú'], ['+54', 'Argentina'], ['+56', 'Chile'], ['+55', 'Brasil'], ['+595', 'Paraguay'], ['+1', 'EE. UU.'], ['+34', 'España']].map(([v, n]) => `<option value="${v}" title="${n}" aria-label="${n} ${v}" ${v === (st.prefijo || '+591') ? 'selected' : ''}>${v}</option>`).join('')}
              </select>
              <input id="celular" name="celular" type="tel" required aria-required="true" autocomplete="tel-national" inputmode="tel" placeholder="7123 4567" aria-describedby="celular-ayuda celular-error">
              <span class="co-input__ok" aria-hidden="true">${ico('check', 16)}</span>
            </div>
            <p class="co-error" id="celular-error" aria-live="polite"></p>
            <p class="co-ayuda" id="celular-ayuda">Te avisamos por WhatsApp el estado del envío.</p>
          </div>
        </div>
        <label class="check co-check"><input type="checkbox" name="novedades" id="novedades"> <span>Quiero recibir novedades y visitas de taller por correo</span></label>
      </section>

      <section class="co-seccion" aria-labelledby="h-direccion" data-bloque-direccion>
        <div class="co-seccion__cab">
          <h2 class="co-h2" id="h-direccion" data-titulo-direccion>Dirección de entrega</h2>
          <button type="button" class="co-ubicacion enlace-sub" data-ubicacion>${ico('pin', 16)} <span>Usar mi ubicación</span></button>
        </div>
        <div data-campos-showroom hidden>
          <p class="co-nota">${ico('store', 18)} Retiras en <strong>${esc(SHOWROOM)}</strong>. Solo necesitamos el nombre de quien retira.</p>
        </div>
        ${campo({ id: 'nombre', label: 'Nombre de quien recibe', auto: 'name', placeholder: 'Nombre y apellido' })}
        <div data-campos-envio>
          <div class="co-fila" data-campos-bolivia>
            <div class="campo co-campo" data-campo="departamento">
              <label for="departamento">Departamento</label>
              <div class="co-input co-input--select">
                <select id="departamento" name="departamento" required aria-required="true" autocomplete="address-level1" aria-describedby="departamento-error">${opciones(deptos, st.departamento || 'Santa Cruz')}</select>
                ${ico('chevron', 16, 'co-select-chev')}
              </div>
              <p class="co-error" id="departamento-error" aria-live="polite"></p>
            </div>
            ${campo({ id: 'ciudad', label: 'Ciudad', auto: 'address-level2', ayuda: 'Escribe y elige de la lista.', extra: 'list="lista-ciudades"' })}
            <datalist id="lista-ciudades"></datalist>
          </div>
          <div data-campos-exterior hidden>
            ${campo({ id: 'pais', label: 'País y ciudad', auto: 'country-name', placeholder: 'Ej.: Perú, Lima', ayuda: 'Cotizamos el flete hasta esa ciudad.' })}
          </div>
          <div class="co-fila">
            ${campo({ id: 'zona', label: 'Zona o barrio', placeholder: 'Ej.: Equipetrol Norte', ayuda: 'Te ayuda a calcular el plazo exacto.' })}
            ${campo({ id: 'calle', label: 'Calle y número', auto: 'address-line1', placeholder: 'Ej.: Calle 9 Este 123', ayuda: 'Agrega el número de casa o lote.' })}
          </div>
          ${campo({ id: 'referencia', label: 'Referencia', req: false, placeholder: 'Portón negro, frente a la plaza', ayuda: 'Ayuda al repartidor a encontrarte.' })}
        </div>
      </section>

      <section class="co-seccion" aria-labelledby="h-metodo">
        <h2 class="co-h2" id="h-metodo">Método de entrega</h2>
        <fieldset class="co-metodos">
          <legend class="sr-only">Elige cómo recibir tu pedido</legend>
          <div class="radio-tarjeta co-metodo" data-metodo="domicilio">
            <input type="radio" name="metodo" id="m-domicilio" value="domicilio">
            <label for="m-domicilio" class="co-metodo__label">
              <span class="co-metodo__ico">${ico('truck', 20)}</span>
              <span class="co-metodo__txt"><strong>Envío a domicilio</strong><span class="co-metodo__desc" data-desc-domicilio></span></span>
              <span class="co-metodo__precio" data-precio-domicilio></span>
            </label>
            <div class="co-metodo__extra" data-modalidad hidden>
              <div class="co-chips" role="radiogroup" aria-label="Cómo enviar las piezas">
                <label class="co-chip"><input type="radio" name="modalidad" value="junto"><span data-chip-junto>Todo junto</span></label>
                <label class="co-chip"><input type="radio" name="modalidad" value="dos"><span data-chip-dos>En dos envíos</span></label>
              </div>
            </div>
          </div>
          <div class="radio-tarjeta co-metodo" data-metodo="showroom">
            <input type="radio" name="metodo" id="m-showroom" value="showroom">
            <label for="m-showroom" class="co-metodo__label">
              <span class="co-metodo__ico">${ico('store', 20)}</span>
              <span class="co-metodo__txt"><strong>Retiro en showroom Equipetrol</strong><span class="co-metodo__desc">${esc(SHOWROOM)}. Te avisamos cuando esté lista.</span></span>
              <span class="co-metodo__precio">Gratis</span>
            </label>
          </div>
          <div class="radio-tarjeta co-metodo" data-metodo="exterior">
            <input type="radio" name="metodo" id="m-exterior" value="exterior">
            <label for="m-exterior" class="co-metodo__label">
              <span class="co-metodo__ico">${ico('pin', 20)}</span>
              <span class="co-metodo__txt"><strong>Envío al exterior</strong><span class="co-metodo__desc">Cotizamos el flete y te escribimos en 24 h hábiles. Pagas al aceptar la cotización.</span></span>
              <span class="co-metodo__precio">Cotización</span>
            </label>
          </div>
        </fieldset>
        <p class="co-ayuda">El costo se recalcula si cambias de ciudad o de método.</p>
      </section>

      <section class="co-seccion" aria-labelledby="h-factura">
        <h2 class="co-h2" id="h-factura">Factura</h2>
        <label class="check co-check"><input type="checkbox" id="pideFactura" name="pideFactura" aria-controls="co-factura-campos"> <span>Quiero factura con NIT o CI</span></label>
        <div class="co-factura-campos" id="co-factura-campos" data-campos-factura hidden>
          <label class="check co-check"><input type="checkbox" id="facturaContacto" name="facturaContacto" checked> <span>Usar el nombre de quien recibe como razón social</span></label>
          <div class="co-fila">
            ${campo({ id: 'nit', label: 'NIT o CI', placeholder: '6543210 SC', extra: 'inputmode="text" spellcheck="false"' })}
            ${campo({ id: 'razon', label: 'Razón social', auto: 'organization', placeholder: 'Nombre o empresa' })}
          </div>
        </div>
        <p class="co-ayuda" data-factura-ayuda>Emitimos factura electrónica y la enviamos a tu correo.</p>
      </section>

      <section class="co-seccion co-regalo" aria-label="Regalo">
        <label class="check co-check"><input type="checkbox" id="regalo" name="regalo"> <span>${ico('gift', 16)} Es un regalo: ocultar precios y agregar una nota</span></label>
        <div class="campo co-campo" data-nota-regalo hidden>
          <label for="nota">Nota para la tarjeta <span class="co-opcional">(opcional)</span></label>
          <textarea id="nota" name="nota" rows="3" maxlength="240" placeholder="Con cariño, para tu nueva casa…"></textarea>
        </div>
      </section>

      <div class="co-guardar-perfil">
        <label class="check co-check"><input type="checkbox" id="guardarPerfil" name="guardarPerfil"> <span>Guardar mis datos para la próxima compra</span></label>
        <p class="co-ayuda">Solo en este dispositivo, sin contraseña. Nunca guardamos datos de tarjeta. Los ves y borras en <a class="enlace-sub" href="/cuenta">Mi cuenta</a>.</p>
      </div>

      <div class="co-acciones">
        <a class="co-volver enlace-sub" href="/carrito">${ico('chevronL', 16)} <span>Volver al carrito</span></a>
        <button class="btn btn--primario co-continuar" type="submit">Continuar al pago ${ico('arrow', 18)}</button>
      </div>
      <p class="co-pie">Revisarás todo antes de pagar. Todavía no se hace ningún cobro.</p>
    </form>

    <aside class="resumen co-resumen" id="co-resumen" aria-labelledby="h-resumen" data-resumen></aside>
  </div>`;
}

const CAMPOS = ['correo', 'celular', 'nombre', 'departamento', 'ciudad', 'pais', 'zona', 'calle', 'referencia', 'nit', 'razon', 'nota'];

function rellenar(st) {
  const f = document.getElementById('form-checkout');
  CAMPOS.forEach(k => { if (st[k] != null && f.elements[k]) f.elements[k].value = st[k]; });
  if (!st.ciudad && (st.departamento || 'Santa Cruz') === 'Santa Cruz') f.elements.ciudad.value = 'Santa Cruz de la Sierra';
  f.elements.novedades.checked = !!st.novedades;
  f.elements.regalo.checked = !!st.regalo;
  f.elements.facturaContacto.checked = st.facturaContacto !== false;
  f.elements.pideFactura.checked = !!st.pideFactura;
  f.elements.guardarPerfil.checked = st.guardarPerfil != null ? !!st.guardarPerfil : !!perfil.get();
  mostrarFactura();
  const m = st.metodo || 'domicilio';
  f.querySelector(`input[name="metodo"][value="${m}"]`).checked = true;
  const mod = st.modalidad || 'junto';
  f.querySelector(`input[name="modalidad"][value="${mod}"]`).checked = true;
  document.querySelector('[data-nota-regalo]').hidden = !st.regalo;
  sincronizarFactura();
}

function montarCiudades() {
  const f = document.getElementById('form-checkout');
  const d = f.elements.departamento.value;
  document.getElementById('lista-ciudades').innerHTML = (DEPARTAMENTOS[d] || []).map(c => `<option value="${esc(c)}"></option>`).join('');
}

function valores() {
  const f = document.getElementById('form-checkout');
  const o = {};
  CAMPOS.forEach(k => { if (f.elements[k]) o[k] = f.elements[k].value.trim(); });
  o.prefijo = f.elements.prefijo.value;
  o.novedades = f.elements.novedades.checked;
  o.regalo = f.elements.regalo.checked;
  o.facturaContacto = f.elements.facturaContacto.checked;
  o.pideFactura = f.elements.pideFactura.checked;
  o.guardarPerfil = f.elements.guardarPerfil.checked;
  o.metodo = f.querySelector('input[name="metodo"]:checked')?.value || 'domicilio';
  o.modalidad = f.querySelector('input[name="modalidad"]:checked')?.value || 'junto';
  return o;
}

/* ---- Validación ---- */
const reglas = {
  correo: v => !v ? 'Escribe tu correo electrónico.' : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'Revisa el correo: debe tener la forma nombre@dominio.com.'),
  celular: (v, o) => {
    const d = v.replace(/\D/g, '');
    if (!d) return 'Escribe tu número de celular.';
    if (o.prefijo === '+591') return /^[67]\d{7}$/.test(d) ? '' : 'En Bolivia el celular tiene 8 dígitos y empieza con 6 o 7.';
    return d.length >= 6 && d.length <= 12 ? '' : 'Revisa el número: debe tener entre 6 y 12 dígitos.';
  },
  nombre: v => v.length < 3 ? 'Escribe el nombre y apellido de quien recibe.' : (/\s/.test(v) ? '' : 'Agrega también el apellido.'),
  departamento: (v, o) => o.metodo !== 'domicilio' || v ? '' : 'Elige un departamento.',
  ciudad: (v, o) => o.metodo !== 'domicilio' || v.length >= 3 ? '' : 'Escribe tu ciudad y elígela de la lista.',
  pais: (v, o) => o.metodo !== 'exterior' || v.length >= 3 ? '' : 'Indica el país y la ciudad de destino.',
  zona: (v, o) => o.metodo === 'showroom' || v.length >= 3 ? '' : 'Escribe la zona o el barrio.',
  calle: (v, o) => o.metodo === 'showroom' ? '' : (v.length < 4 ? 'Escribe la calle y el número.' : (/\d/.test(v) || /s\/?n/i.test(v) ? '' : 'Agrega el número de casa o lote (o «s/n»).')),
  referencia: () => '',
  nit: v => !v ? 'Escribe tu NIT o CI para la factura.' : (/^\d{5,13}(\s?-?\s?[A-Za-z0-9]{1,3})?$/.test(v) ? '' : 'El NIT o CI lleva de 5 a 13 dígitos, con complemento opcional (ej.: 6543210 SC).'),
  razon: v => v.length >= 2 ? '' : 'Escribe la razón social o tu nombre.',
  nota: () => ''
};

const tocados = new Set();

function validarCampo(id, mostrar = true) {
  const f = document.getElementById('form-checkout');
  const el = f.elements[id];
  if (!el || !reglas[id]) return '';
  const o = valores();
  const visible = !el.closest('[hidden]');
  const msg = visible ? reglas[id](el.value.trim(), o) : '';
  const cont = f.querySelector(`[data-campo="${id}"]`);
  if (mostrar) {
    const err = document.getElementById(`${id}-error`);
    if (err) err.textContent = msg;
    el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    cont?.classList.toggle('is-error', !!msg);
    cont?.classList.toggle('is-ok', !msg && !!el.value.trim() && el.required);
  }
  return msg;
}

function pintarErrores(errores) {
  const box = document.getElementById('co-errores');
  if (!errores.length) { box.hidden = true; box.innerHTML = ''; return; }
  box.hidden = false;
  box.innerHTML = `<p><strong>Revisa ${errores.length === 1 ? 'este dato' : `estos ${errores.length} datos`} para continuar:</strong></p>
    <ul>${errores.map(x => `<li><a href="#${x.id}">${esc(x.msg)}</a></li>`).join('')}</ul>`;
  box.querySelectorAll('a').forEach(a => a.addEventListener('click', (ev) => { ev.preventDefault(); document.getElementById(a.getAttribute('href').slice(1))?.focus(); }));
}

/** Si el resumen de errores está visible, lo mantiene al día mientras se corrige. */
function refrescarErrores() {
  const box = document.getElementById('co-errores');
  if (box.hidden) return;
  const f = document.getElementById('form-checkout');
  const o = valores();
  const errores = Object.keys(reglas).map(id => {
    const el = f.elements[id];
    const msg = el && !el.closest('[hidden]') ? reglas[id](el.value.trim(), o) : '';
    return msg ? { id, msg } : null;
  }).filter(Boolean);
  pintarErrores(errores);
}

function validarTodo() {
  const errores = [];
  Object.keys(reglas).forEach(id => {
    tocados.add(id);
    const msg = validarCampo(id, true);
    if (msg) errores.push({ id, msg });
  });
  return errores;
}

/* ---- Método de entrega ---- */
function actualizarMetodo() {
  const f = document.getElementById('form-checkout');
  const o = valores();
  document.querySelectorAll('.co-metodo').forEach(el => el.classList.toggle('is-activo', el.dataset.metodo === o.metodo));
  const showroom = o.metodo === 'showroom', exterior = o.metodo === 'exterior';
  document.querySelector('[data-campos-envio]').hidden = showroom;
  document.querySelector('[data-campos-showroom]').hidden = !showroom;
  document.querySelector('[data-campos-bolivia]').hidden = exterior;
  document.querySelector('[data-campos-exterior]').hidden = !exterior;
  document.querySelector('[data-ubicacion]').hidden = showroom || exterior;
  document.querySelector('[data-titulo-direccion]').textContent = showroom ? 'Quién retira' : 'Dirección de entrega';
  document.querySelector('label[for="nombre"]').textContent = showroom ? 'Nombre de quien retira' : 'Nombre de quien recibe';
  // Requeridos según método
  ['departamento', 'ciudad', 'zona', 'calle'].forEach(k => { f.elements[k].required = o.metodo === 'domicilio' || (exterior && (k === 'zona' || k === 'calle')); });
  f.elements.pais.required = exterior;

  // Descripciones y precios según la ciudad
  const items = cart.items();
  const sub = Number(cart.subtotal()) || 0;
  const env = calcularEnvio({ subtotal: sub, metodo: 'domicilio', departamento: o.departamento, ciudad: o.ciudad, modalidad: o.modalidad, items });
  const bajo = items.filter(l => esBajoPedido(l.producto));
  const stock = items.filter(l => !esBajoPedido(l.producto));
  const lento = bajo.slice().sort((x, y) => diasFabricacion(y.producto) - diasFabricacion(x.producto))[0];
  const plazoLento = lento ? plazoCorto(lento.producto).replace('Bajo pedido · ', '') : '';
  let desc = `${o.ciudad || o.departamento}. `;
  if (bajo.length && stock.length) {
    desc += `Piezas en stock en ${env.plazo}; ${bajo.map(l => l.producto.nombre).join(' y ')} ${bajo.length > 1 ? 'son' : 'es'} bajo pedido (${plazoLento}).`;
  } else if (bajo.length) {
    desc += `Piezas hechas a pedido: salen del taller en ${plazoLento} y llegan en ${env.plazo}.`;
  } else {
    desc += `Llega en ${env.plazo}.`;
  }
  if (!env.gratis) desc += ' Gratis en Santa Cruz de la Sierra desde Bs 1.000.';
  document.querySelector('[data-desc-domicilio]').textContent = desc;
  document.querySelector('[data-precio-domicilio]').textContent = env.etiqueta;
  const mod = document.querySelector('[data-modalidad]');
  mod.hidden = !(o.metodo === 'domicilio' && env.mixto);
  if (env.mixto) {
    document.querySelector('[data-chip-junto]').textContent = `Todo junto · ${plazoLento || env.plazo}`;
    document.querySelector('[data-chip-dos]').textContent = env.gratis ? 'En dos envíos · sin costo' : `En dos envíos · + ${formatBs(ENVIO_SEGUNDO)}`;
  }
}

/* ---- Resumen lateral ---- */
function pintarResumen() {
  const o = { ...estado(), ...valores() };
  const t = totales(o);
  const tall = talleresDe(t.items);
  const aside = document.querySelector('[data-resumen]');
  aside.innerHTML = `<div class="resumen__caja">
    <div class="resumen__cab"><h2 class="resumen__titulo" id="h-resumen">Resumen del pedido</h2><a class="enlace-sub" href="/carrito">Editar<span class="sr-only"> el carrito</span></a></div>
    ${lineasResumenHTML(t.items, { depto: o.departamento })}
    ${totalesHTML(t, { cuponEditable: true })}
    <div class="resumen__talleres">
      <p class="resumen__frase titulo-serif">${esc(fraseTalleres(tall.length))}</p>
      <p class="resumen__lista-talleres">${tall.map(x => `<a href="/taller?id=${encodeURIComponent(x.slug)}">${esc(x.nombre)}</a>`).join(' · ')}</p>
      <p class="resumen__seguro">${ico('check', 14)} Pago seguro con QR Simple, tarjeta o transferencia.</p>
    </div>
  </div>`;
  document.querySelector('[data-total-movil]').textContent = formatBs(t.total);
  document.querySelector('[data-resumen-label]').textContent = `Ver resumen (${t.piezas})`;
  enlazarCupon(aside);
}

function enlazarCupon(root) {
  root.querySelector('[data-abrir-cupon]')?.addEventListener('click', (e) => {
    const box = root.querySelector('.resumen__cupon-form');
    box.hidden = !box.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!box.hidden));
    if (!box.hidden) box.querySelector('input').focus();
  });
  root.querySelector('[data-cupon]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.cupon;
    const r = aplicarCupon(input.value);
    if (!r.ok) {
      const msg = root.querySelector('.cupon__msg');
      msg.textContent = r.msg; msg.classList.add('is-error');
      input.setAttribute('aria-invalid', 'true'); input.focus();
      return;
    }
    toast(r.msg);
    pintarResumen();
  });
  root.querySelector('[data-quitar-cupon]')?.addEventListener('click', () => {
    guardar({ cupon: null }); toast('Quitamos el código de descuento.'); pintarResumen();
  });
}

function mostrarFactura() {
  const f = document.getElementById('form-checkout');
  const si = f.elements.pideFactura.checked;
  document.querySelector('[data-campos-factura]').hidden = !si;
  document.querySelector('[data-factura-ayuda]').textContent = si
    ? 'Emitimos factura electrónica y la enviamos a tu correo.'
    : 'Sin NIT, la factura sale a nombre de consumidor final y la enviamos a tu correo.';
  ['nit', 'razon'].forEach(k => { f.elements[k].required = si; });
  if (!si) ['nit', 'razon'].forEach(k => { const c = f.querySelector(`[data-campo="${k}"]`); c?.classList.remove('is-error', 'is-ok'); f.elements[k].removeAttribute('aria-invalid'); const e = document.getElementById(`${k}-error`); if (e) e.textContent = ''; });
}

function sincronizarFactura() {
  const f = document.getElementById('form-checkout');
  if (f.elements.facturaContacto.checked && f.elements.nombre.value.trim()) {
    f.elements.razon.value = f.elements.nombre.value.trim();
    if (tocados.has('razon')) validarCampo('razon');
  }
}

let guardarT;
function guardarBorrador() {
  clearTimeout(guardarT);
  guardarT = setTimeout(() => guardar(valores()), 250);
}

function enlazar() {
  const f = document.getElementById('form-checkout');

  f.addEventListener('input', (e) => {
    const id = e.target.name;
    if (id === 'nombre') sincronizarFactura();
    if (id === 'razon') f.elements.facturaContacto.checked = f.elements.razon.value.trim() === f.elements.nombre.value.trim();
    if (tocados.has(id)) validarCampo(id);
    refrescarErrores();
    if (id === 'ciudad') { actualizarMetodo(); pintarResumen(); }
    guardarBorrador();
  });
  f.addEventListener('focusout', (e) => {
    const id = e.target.name;
    if (!reglas[id]) return;
    if (e.target.value.trim() || tocados.has(id)) { tocados.add(id); validarCampo(id); }
  });
  f.addEventListener('change', (e) => {
    const n = e.target.name;
    if (n === 'departamento') {
      montarCiudades();
      const lista = DEPARTAMENTOS[e.target.value] || [];
      f.elements.ciudad.value = lista[0] || '';
      if (tocados.has('ciudad')) validarCampo('ciudad');
    }
    if (n === 'prefijo' && tocados.has('celular')) validarCampo('celular');
    if (n === 'regalo') document.querySelector('[data-nota-regalo]').hidden = !e.target.checked;
    if (n === 'facturaContacto') sincronizarFactura();
    if (n === 'pideFactura') { mostrarFactura(); sincronizarFactura(); refrescarErrores(); if (e.target.checked) f.elements.nit.focus(); }
    if (['departamento', 'metodo', 'modalidad', 'ciudad'].includes(n)) {
      guardar(valores());
      actualizarMetodo(); pintarResumen();
      ['ciudad', 'zona', 'calle', 'pais', 'departamento'].forEach(k => { if (tocados.has(k)) validarCampo(k); });
      refrescarErrores();
    } else guardarBorrador();
  });

  f.addEventListener('submit', (e) => {
    e.preventDefault();
    const errores = validarTodo();
    pintarErrores(errores);
    if (errores.length) {
      document.getElementById(errores[0].id)?.focus();
      return;
    }
    const o = valores();
    if (!o.pideFactura) { o.nit = ''; o.razon = ''; }
    guardar({ ...o, datosOk: true });
    if (o.guardarPerfil) {
      // Perfil local: contacto y dirección (nunca datos de pago). Retiro/exterior no pisan la dirección guardada.
      const dom = o.metodo === 'domicilio';
      perfil.set({
        nombre: o.nombre, correo: o.correo, prefijo: o.prefijo, celular: o.celular.replace(/\D/g, ''),
        ...(dom ? { departamento: o.departamento, ciudad: o.ciudad, zona: o.zona, direccion: o.calle } : {}),
        ...(o.pideFactura ? { nit: o.nit, razon: o.razon } : {})
      });
    }
    location.href = '/pago';
  });

  // Ubicación aproximada → departamento más cercano
  document.querySelector('[data-ubicacion]').addEventListener('click', () => {
    if (!navigator.geolocation) { toast('Tu navegador no permite obtener la ubicación. Elige el departamento en la lista.'); return; }
    toast('Buscando tu ubicación…');
    navigator.geolocation.getCurrentPosition((pos) => {
      const capitales = { 'Santa Cruz': [-17.78, -63.18], 'La Paz': [-16.5, -68.15], 'Cochabamba': [-17.39, -66.16], 'Chuquisaca': [-19.04, -65.26], 'Tarija': [-21.53, -64.73], 'Oruro': [-17.97, -67.11], 'Potosí': [-19.58, -65.75], 'Beni': [-14.83, -64.9], 'Pando': [-11.03, -68.77] };
      const { latitude: la, longitude: lo } = pos.coords;
      let mejor = 'Santa Cruz', dmin = Infinity;
      Object.entries(capitales).forEach(([k, [a, b]]) => { const d = (a - la) ** 2 + (b - lo) ** 2; if (d < dmin) { dmin = d; mejor = k; } });
      if (dmin > 25) { toast('Parece que estás fuera de Bolivia: elige «Envío al exterior» o escribe tu dirección.'); return; }
      f.elements.departamento.value = mejor;
      f.elements.departamento.dispatchEvent(new Event('change', { bubbles: true }));
      toast(`Ubicación detectada: ${mejor}. Completa la zona y la calle.`);
      f.elements.zona.focus();
    }, () => toast('No pudimos obtener tu ubicación. Elige el departamento en la lista.'), { timeout: 8000 });
  });

  // Resumen plegable en móvil
  const btn = document.querySelector('.co-movil-resumen__btn');
  btn.addEventListener('click', () => {
    const abierto = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!abierto));
    document.getElementById('co-resumen').classList.toggle('is-abierto', !abierto);
  });
}

// Silencia «no usado» en algunos linters: WHATSAPP y waLink los usan otras páginas que importan este módulo.
export { WHATSAPP, waLink };

if (document.body?.dataset.page === 'checkout') iniciarCheckout();
