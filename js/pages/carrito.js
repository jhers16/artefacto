// /carrito — D07 (escritorio) y M07 (móvil).
import { cart, favs, formatBs, esc, toast, productCard, bindCardEvents, categoryCircle, qs } from '/js/app.js?v=20261216b';
import { PRODUCTOS, CATEGORIAS } from '/js/data/productos.js?v=20261216b';
import {
  ico, totales, estado, guardar, aplicarCupon, DEPARTAMENTOS, usd, plazoCorto, esBajoPedido,
  tallerDe, hechoEn, varianteDe, talleresDe
} from '/js/pages/checkout.js?v=20261216b';

const main = document.getElementById('main');
const MAX_QTY = 20;
const CLAVE_DESHACER = 'artefacto.deshacer';

restaurarDeshacer();
pintar();
cart.onChange?.(() => pintar({ conservarFoco: true }));
favs.onChange?.(() => pintarLineasFav());

/* ------------------------------------------------------------------ */

function pintar({ conservarFoco = false } = {}) {
  const activo = conservarFoco ? document.activeElement : null;
  const clave = activo?.dataset?.foco || null;
  const items = cart.items();
  if (!items.length) { pintarVacio(); return; }

  const st = estado();
  const t = totales(st);
  const tall = talleresDe(items);
  const lineasN = items.length;

  main.innerHTML = `
  <section class="contenedor cr" aria-labelledby="cr-titulo">
    <div class="cr-grid">
      <div class="cr-lista">
        <header class="cr-cab">
          <div>
            <h1 class="cr-titulo" id="cr-titulo">Tu carrito (${t.piezas})</h1>
            <p class="cr-sub">${lineasN} ${lineasN === 1 ? 'pieza' : 'piezas'} de ${tall.length} ${tall.length === 1 ? 'taller boliviano' : 'talleres bolivianos'}</p>
          </div>
          <a class="enlace cr-seguir" href="/catalogo">Seguir comprando</a>
        </header>
        <div class="cr-tabla-cab" aria-hidden="true"><span>Producto</span><span>Cantidad</span><span>Total</span></div>
        <ul class="cr-lineas" aria-label="Piezas en tu carrito">
          ${items.map(lineaHTML).join('')}
        </ul>
        <div class="cr-regalo">
          <label class="check co-check">
            <span class="cr-regalo__ico">${ico('gift', 18)}</span>
            <input type="checkbox" id="cr-regalo" ${st.regalo ? 'checked' : ''}>
            <span>Es un regalo: ocultar precios y agregar una nota</span>
          </label>
          <div class="campo cr-regalo__nota" ${st.regalo ? '' : 'hidden'}>
            <label for="cr-nota">Nota para la tarjeta <span class="co-opcional">(opcional)</span></label>
            <textarea id="cr-nota" rows="3" maxlength="240" placeholder="Con cariño, para tu nueva casa…">${esc(st.nota || '')}</textarea>
          </div>
        </div>
      </div>

      <aside class="cr-resumen resumen" aria-labelledby="cr-resumen-titulo">
        <div class="resumen__caja">
          <h2 class="resumen__titulo cr-resumen__titulo" id="cr-resumen-titulo">Resumen del pedido</h2>
          <dl class="resumen__totales">
            <div class="resumen__fila"><dt>Subtotal (${t.piezas} ${t.piezas === 1 ? 'pieza' : 'piezas'})</dt><dd>${formatBs(t.subtotal)}</dd></div>
            ${filaEnvio(st, t)}
          </dl>
          ${barraEnvio(st, t)}
          <form class="cupon cr-cupon" data-cupon novalidate>
            <label class="sr-only" for="cr-cupon">Código de descuento</label>
            <input class="cupon__input" id="cr-cupon" name="cupon" placeholder="Código de descuento" autocomplete="off" value="${esc(t.cupon || '')}" ${t.cupon ? 'readonly' : ''} aria-describedby="cr-cupon-msg">
            ${t.cupon
              ? `<button class="btn btn--contorno btn--sm" type="button" data-quitar-cupon data-foco="cupon">Quitar</button>`
              : `<button class="btn btn--contorno btn--sm" type="submit" data-foco="cupon">Aplicar</button>`}
          </form>
          <p class="cupon__msg ${t.cupon ? 'is-ok' : ''}" id="cr-cupon-msg" role="status" aria-live="polite">${t.cupon ? `${ico('check', 14)} ${esc(t.cupon)}: ${t.pct} % de descuento (− ${formatBs(t.descuento)}).` : ''}</p>
          <dl class="resumen__totales cr-total">
            <div class="resumen__fila resumen__fila--total"><dt>Total</dt><dd><strong>${formatBs(t.total)}</strong><span class="resumen__usd">≈ USD ${usd(t.total)} · referencial</span></dd></div>
          </dl>
          <p class="cr-impuestos">Incluye impuestos. Emitimos factura con NIT o CI.</p>
          <a class="btn btn--primario btn--bloque cr-pagar" href="/checkout">Ir a pagar ${ico('arrow', 18)}</a>
          <p class="cr-paga-con">Paga con</p>
          <ul class="cr-medios">
            <li><a href="/ayuda#pagos">${ico('qr', 20)}<span>QR Simple</span></a></li>
            <li><a href="/ayuda#pagos">${ico('card', 20)}<span>Tarjeta</span></a></li>
            <li><a href="/ayuda#pagos">${ico('bank', 20)}<span>Transferencia</span></a></li>
          </ul>
          <div class="cr-firma">
            <p class="titulo-serif">Cada pieza lleva el nombre de quien la hizo.</p>
            <p class="cr-firma__talleres">${tall.map(x => `<a href="/taller?id=${encodeURIComponent(x.slug)}">${esc(x.nombre)}</a>`).join(' · ')}</p>
          </div>
        </div>
      </aside>
    </div>
  </section>

  ${recomendadosHTML(items)}

  <div class="cr-barra" role="region" aria-label="Total y pago">
    <div><span class="cr-barra__label">Total · ${t.piezas} ${t.piezas === 1 ? 'pieza' : 'piezas'}</span><strong>${formatBs(t.total)}</strong></div>
    <a class="btn btn--primario" href="/checkout">Ir a pagar ${ico('arrow', 18)}</a>
  </div>`;

  enlazar();
  bindCardEvents(main);
  if (clave) main.querySelector(`[data-foco="${CSS.escape(clave)}"]`)?.focus();
}

function lineaHTML(l) {
  const p = l.producto || {};
  const v = varianteDe(l);
  const t = tallerDe(p);
  const url = `/producto?id=${encodeURIComponent(p.id)}`;
  const enFav = favs.has(p.id);
  const id = esc(l.lineId);
  return `<li class="cr-linea" data-linea="${id}">
    <a class="cr-linea__foto" href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(v.thumb)}" alt="" width="132" height="160" decoding="async"></a>
    <div class="cr-linea__info">
      <h2 class="cr-linea__nombre"><a href="${url}">${esc(p.nombre)}</a></h2>
      <p class="cr-linea__taller"><a href="/taller?id=${encodeURIComponent(t.slug)}">${esc(t.nombre)}</a></p>
      <p class="cr-linea__origen">${ico('pin', 13)} ${esc(hechoEn(p))}</p>
      ${v.nombre ? `<p class="cr-linea__variante">Acabado: ${esc(v.nombre)}</p>` : ''}
      <p class="cr-linea__plazo">${ico(esBajoPedido(p) ? 'clock' : 'truck', 14)} ${esc(plazoCorto(p, estado().departamento || 'Santa Cruz'))}</p>
      <div class="cr-linea__acciones">
        <button type="button" class="cr-accion" data-quitar="${id}" data-foco="quitar-${id}">${ico('x', 14)}<span>Quitar</span><span class="sr-only"> ${esc(p.nombre)} del carrito</span></button>
        <button type="button" class="cr-accion ${enFav ? 'is-fav' : ''}" data-fav="${esc(p.id)}" data-foco="fav-${id}" aria-pressed="${enFav}">${ico('heart', 14)}<span class="cr-accion__txt">${enFav ? 'En favoritos' : 'Guardar en favoritos'}</span><span class="sr-only"> ${esc(p.nombre)}</span></button>
      </div>
    </div>
    <div class="cr-linea__cant">
      <div class="cantidad" role="group" aria-label="Cantidad de ${esc(p.nombre)}">
        <button type="button" data-menos="${id}" data-foco="menos-${id}" aria-label="Quitar una unidad de ${esc(p.nombre)}" ${l.qty <= 1 ? 'aria-disabled="true"' : ''}>−</button>
        <span class="cantidad__n" aria-live="polite" aria-atomic="true"><span class="sr-only">Cantidad: </span>${l.qty}</span>
        <button type="button" data-mas="${id}" data-foco="mas-${id}" aria-label="Agregar una unidad de ${esc(p.nombre)}" ${l.qty >= MAX_QTY ? 'aria-disabled="true"' : ''}>+</button>
      </div>
    </div>
    <div class="cr-linea__total">
      <strong>${formatBs((p.precio || 0) * l.qty)}</strong>
      ${l.qty > 1 ? `<span>${formatBs(p.precio)} c/u</span>` : ''}
    </div>
  </li>`;
}

function filaEnvio(st, t) {
  const metodo = st.metodo || 'domicilio';
  if (metodo !== 'domicilio') {
    return `<div class="resumen__fila"><dt>${esc(t.env.titulo)} · <a class="enlace-sub" href="/checkout">Cambiar</a></dt><dd>${esc(t.env.etiqueta)}</dd></div>`;
  }
  const depto = st.departamento || 'Santa Cruz';
  return `<div class="resumen__fila cr-envio">
    <dt><label for="cr-depto">Envío a</label>
      <span class="cr-depto">${ico('pin', 14)}
        <select id="cr-depto" data-foco="depto">${Object.keys(DEPARTAMENTOS).map(d => `<option ${d === depto ? 'selected' : ''}>${esc(d)}</option>`).join('')}</select>
        ${ico('chevron', 14, 'cr-depto__chev')}
      </span>
    </dt>
    <dd class="${t.env.costo === 0 ? 'resumen__gratis' : ''}">${esc(t.env.etiqueta)}</dd>
  </div>`;
}

function barraEnvio(st, t) {
  if ((st.metodo || 'domicilio') !== 'domicilio') return '';
  const depto = st.departamento || 'Santa Cruz';
  if (!t.env.zonaGratis) {
    return `<div class="cr-gratis"><p class="cr-gratis__titulo">Envío a ${esc(st.ciudad || depto)}: ${formatBs(t.env.costo)} · llega en ${esc(t.env.plazo)}</p>
      <p class="cr-gratis__nota">Gratis en Santa Cruz desde Bs 1.000. Otras ciudades: según peso y volumen.</p></div>`;
  }
  const falta = t.env.falta || 0;
  const pct = Math.min(100, Math.round((t.subtotal / 1000) * 100));
  return `<div class="cr-gratis">
    <p class="cr-gratis__titulo">${falta > 0 ? `Te faltan ${formatBs(falta)} para el envío gratis` : `${ico('check', 14)} Tu envío a Santa Cruz de la Sierra es gratis`}</p>
    <div class="cr-gratis__barra" role="progressbar" aria-label="Avance hacia el envío gratis" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span style="width:${pct}%"></span></div>
    <p class="cr-gratis__nota">Gratis en Santa Cruz desde Bs 1.000. Otras ciudades: según peso y volumen.</p>
  </div>`;
}

function recomendadosHTML(items, { titulo = 'También te puede gustar', eyebrow = 'Completa el look' } = {}) {
  const enCarrito = new Set(items.map(l => l.id));
  const cats = new Set(items.map(l => l.producto?.cat));
  const puntaje = (p) => (cats.has(p.cat) ? 0 : 2) + (p.masVendido ? 0 : 1) + (p.nuevo ? -0.5 : 0);
  const lista = PRODUCTOS.filter(p => !enCarrito.has(p.id))
    .sort((a, b) => puntaje(a) - puntaje(b) || (b.rating || 0) - (a.rating || 0))
    .slice(0, 4);
  if (!lista.length) return '';
  return `<section class="contenedor cr-mas" aria-labelledby="cr-mas-titulo">
    <div class="cr-mas__cab">
      <div><p class="eyebrow">${esc(eyebrow)}</p><h2 class="titulo-serif cr-mas__titulo" id="cr-mas-titulo">${esc(titulo)}</h2></div>
      <a class="enlace" href="/catalogo">Ver todo</a>
    </div>
    <div class="cr-mas__grid">${lista.map(p => productCard(p)).join('')}</div>
  </section>`;
}

function pintarVacio() {
  main.innerHTML = `
  <section class="contenedor cr-vacio" aria-labelledby="cr-vacio-titulo">
    <span class="cr-vacio__ico">${ico('bag', 30)}</span>
    <h1 class="cr-titulo" id="cr-vacio-titulo">Tu carrito está vacío</h1>
    <p class="cr-sub">Cada pieza se hace a mano en un taller boliviano. Empieza por una categoría o mira lo más vendido.</p>
    <div class="cr-vacio__acciones">
      <a class="btn btn--primario" href="/catalogo">Explorar el catálogo ${ico('arrow', 18)}</a>
      <a class="btn btn--contorno" href="/favoritos">Ver mis favoritos</a>
    </div>
    <ul class="cr-vacio__cats">${CATEGORIAS.map(c => `<li>${categoryCircle(c)}</li>`).join('')}</ul>
  </section>
  ${recomendadosHTML([], { titulo: 'Lo más querido del taller', eyebrow: 'Más vendidos' })}`;
  bindCardEvents(main);
}

function pintarLineasFav() {
  main.querySelectorAll('[data-fav]').forEach(b => {
    const on = favs.has(b.dataset.fav);
    b.classList.toggle('is-fav', on);
    b.setAttribute('aria-pressed', String(on));
    const txt = b.querySelector('.cr-accion__txt');
    if (txt) txt.textContent = on ? 'En favoritos' : 'Guardar en favoritos';
  });
}

/* ------------------------------------------------------------------ */

function linea(lineId) { return cart.items().find(l => String(l.lineId) === String(lineId)); }

function enlazar() {
  main.querySelectorAll('[data-menos]').forEach(b => b.addEventListener('click', () => {
    const l = linea(b.dataset.menos); if (!l) return;
    if (l.qty <= 1) { quitar(l); return; }
    cart.setQty(l.lineId, l.qty - 1); pintarSiHaceFalta();
  }));
  main.querySelectorAll('[data-mas]').forEach(b => b.addEventListener('click', () => {
    const l = linea(b.dataset.mas); if (!l) return;
    if (l.qty >= MAX_QTY) { toast(`Para más de ${MAX_QTY} unidades escríbenos y lo coordinamos con el taller.`); return; }
    cart.setQty(l.lineId, l.qty + 1); pintarSiHaceFalta();
  }));
  main.querySelectorAll('[data-quitar]').forEach(b => b.addEventListener('click', () => {
    const l = linea(b.dataset.quitar); if (l) quitar(l);
  }));
  // [data-fav]: lo maneja la delegación global de app.js (bindCardEvents); aquí solo actualizamos el texto.

  const depto = main.querySelector('#cr-depto');
  depto?.addEventListener('change', () => {
    const d = depto.value;
    const lista = DEPARTAMENTOS[d] || [];
    guardar({ departamento: d, ciudad: lista[0] || '' });
    pintar(); main.querySelector('#cr-depto')?.focus();
  });

  main.querySelector('[data-cupon]')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.currentTarget.elements.cupon;
    const r = aplicarCupon(input.value);
    if (!r.ok) {
      const msg = main.querySelector('#cr-cupon-msg');
      msg.textContent = r.msg; msg.className = 'cupon__msg is-error';
      input.setAttribute('aria-invalid', 'true'); input.focus();
      return;
    }
    toast(r.msg);
    pintar(); main.querySelector('#cr-cupon')?.focus();
  });
  main.querySelector('#cr-cupon')?.addEventListener('input', (e) => {
    e.target.removeAttribute('aria-invalid');
    const msg = main.querySelector('#cr-cupon-msg'); if (msg.classList.contains('is-error')) { msg.textContent = ''; msg.className = 'cupon__msg'; }
  });
  main.querySelector('[data-quitar-cupon]')?.addEventListener('click', () => {
    guardar({ cupon: null }); toast('Quitamos el código de descuento.'); pintar(); main.querySelector('#cr-cupon')?.focus();
  });

  const regalo = main.querySelector('#cr-regalo');
  regalo?.addEventListener('change', () => {
    guardar({ regalo: regalo.checked });
    main.querySelector('.cr-regalo__nota').hidden = !regalo.checked;
    if (regalo.checked) main.querySelector('#cr-nota').focus();
  });
  main.querySelector('#cr-nota')?.addEventListener('input', (e) => guardar({ nota: e.target.value }));
}

// cart.onChange notifica de forma síncrona; por si no lo hiciera, comprobamos la vista.
function pintarSiHaceFalta() {
  const vista = [...main.querySelectorAll('.cr-linea')].map(li => `${li.dataset.linea}:${li.querySelector('.cantidad__n')?.textContent.replace(/\D/g, '')}`).join('|');
  const real = cart.items().map(l => `${l.lineId}:${l.qty}`).join('|');
  if (vista !== real) pintar({ conservarFoco: true });
}

function quitar(l) {
  const p = l.producto || {};
  const copia = { id: l.id, qty: l.qty, variante: l.variante ?? null, extra: Number(l.extra) || 0 };
  try { sessionStorage.setItem(CLAVE_DESHACER, JSON.stringify(copia)); } catch { /* sin almacenamiento */ }
  cart.remove(l.lineId);
  pintarSiHaceFalta();
  toast(`Quitamos ${p.nombre || 'la pieza'} del carrito.`, { accion: 'Deshacer', onAccion: () => deshacer(copia) });
  // Tras quitar, el foco va al título para no perderse.
  setTimeout(() => {
    if (main.contains(document.activeElement)) return;
    const h1 = main.querySelector('h1'); if (!h1) return;
    h1.setAttribute('tabindex', '-1'); h1.focus();
  }, 0);
}

/** Devuelve al carrito la pieza quitada (la del aviso pulsado o, al volver con ?deshacer=1, la última). */
function deshacer(desde = null) {
  let copia = desde;
  try {
    const guardada = JSON.parse(sessionStorage.getItem(CLAVE_DESHACER) || 'null');
    if (!copia) copia = guardada;
    if (guardada && guardada.id === copia?.id && guardada.variante === copia?.variante) sessionStorage.removeItem(CLAVE_DESHACER);
  } catch { /* nada */ }
  if (!copia) return false;
  cart.add(copia.id, { qty: copia.qty, variante: copia.variante, extra: copia.extra || 0 });
  pintarSiHaceFalta();
  toast('Listo, la pieza volvió a tu carrito.');
  return true;
}

function restaurarDeshacer() {
  if (qs('deshacer') !== '1') return;
  deshacer();
  history.replaceState(null, '', '/carrito');
}
