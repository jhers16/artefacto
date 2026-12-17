// /pago — D09 (método), D09.2 (QR) y M09.
// Pago SIMULADO: no se realizan cobros ni se envían datos. Los campos de tarjeta
// no tienen atributo name, no se guardan en ningún almacenamiento y se borran al terminar.
import { cart, checkout, orders, formatBs, esc, toast, waLink, WHATSAPP } from '/js/app.js?v=20261216b';
import {
  ico, pasosHTML, totales, estado, guardar, usd, varianteDe, tallerDe, hechoEn, plazoCorto,
  esBajoPedido, diasFabricacion, transito, vacioHTML, nuevoNumeroPedido, SHOWROOM, talleresDe
} from '/js/pages/checkout.js?v=20261216b';

const main = document.getElementById('main');
const AVISO_DEMO = 'Sitio académico de demostración: no se realizan cobros ni se envían datos.';
const METODOS = {
  qr: { etiqueta: 'QR Simple', boton: 'Generar QR y pagar', icono: 'qr' },
  tarjeta: { etiqueta: 'Tarjeta de débito o crédito', boton: 'Pagar', icono: 'card' },
  transferencia: { etiqueta: 'Transferencia bancaria', boton: 'Ya transferí', icono: 'bank' }
};
const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;
let timers = [];
let pagando = false;


function iniciar() {
  if (!cart.items().length) {
    const ultimo = orders.last?.();
    main.innerHTML = pasosHTML('pago') + vacioHTML('No hay piezas para pagar') +
      (ultimo ? `<p class="contenedor pg-ultimo">¿Acabas de pagar? <a class="enlace-sub" href="/confirmacion">Ver tu pedido ${esc(ultimo.numero || '')}</a></p>` : '');
    return;
  }
  const st = estado();
  if (!st.datosOk || !st.correo || !st.nombre) { location.replace('/checkout'); return; }
  if (!st.pedido) guardar({ pedido: nuevoNumeroPedido() });
  vistaMetodo();
}

/* ------------------------------------------------------------------ */
/* Vista 1: elegir método (D09)                                        */
/* ------------------------------------------------------------------ */

function vistaMetodo() {
  limpiarTimers();
  const st = estado();
  const t = totales(st);
  const metodo = st.pagoMetodo && METODOS[st.pagoMetodo] ? st.pagoMetodo : 'qr';
  const env = t.env;
  const destino = st.metodo === 'showroom' ? `Retiro en showroom: ${SHOWROOM}`
    : st.metodo === 'exterior' ? `${st.pais || 'Exterior'} · ${st.calle || ''}${st.zona ? ', ' + st.zona : ''}`
    : [st.calle, st.zona, st.ciudad || st.departamento].filter(Boolean).join(', ');
  const envioTxt = st.metodo === 'showroom' ? 'Retiro en showroom · Gratis · te avisamos cuando esté lista'
    : st.metodo === 'exterior' ? 'Envío al exterior · Cotización en 24 h hábiles (no se cobra ahora)'
    : `A domicilio en ${st.ciudad || st.departamento} · ${env.etiqueta} · ${textoPlazoEnvio(t.items, st)}`;

  main.innerHTML = `${pasosHTML('pago')}
  ${resumenMovilHTML(t)}
  <div class="contenedor pg-grid">
    <form class="pg-main" id="pg-form" novalidate aria-labelledby="pg-titulo">
      <h1 class="pg-titulo" id="pg-titulo">Elige cómo pagar</h1>
      <p class="pg-sub">Tu pedido se confirma apenas recibimos el pago. Todos los pagos están cifrados.</p>
      <p class="pg-demo aviso-demo" role="note">${ico('info', 16)} <span>${AVISO_DEMO}</span></p>

      <fieldset class="pg-metodos">
        <legend class="sr-only">Método de pago</legend>
        ${metodoHTML('qr', metodo, 'Paga desde la app de cualquier banco. Generamos un QR por el monto exacto.', 'BNB · BCP · Banco Unión · Mercantil Santa Cruz · Tigo Money y más', '<span class="pg-badge">Más usado</span>')}
        ${metodoHTML('tarjeta', metodo, 'Visa, Mastercard o Amex. Los campos se abren al elegir esta opción.', '', '', tarjetaHTML())}
        ${metodoHTML('transferencia', metodo, 'Te damos los datos de la cuenta. Confirmamos el pago en hasta 24 h hábiles.', '', '', transferenciaHTML(st, t))}
      </fieldset>

      <section class="pg-revisa" aria-labelledby="pg-revisa-t">
        <h2 class="pg-h2" id="pg-revisa-t">Revisa tus datos</h2>
        <dl class="pg-datos">
          <div><dt>Contacto</dt><dd>${esc(st.nombre)} · ${esc(st.correo)} · ${esc(st.prefijo || '+591')} ${esc(st.celular)}</dd><a class="enlace-sub" href="/checkout#correo">Editar<span class="sr-only"> contacto</span></a></div>
          <div><dt>Entrega en</dt><dd>${esc(destino)}${st.referencia ? ` <span class="pg-tenue">(${esc(st.referencia)})</span>` : ''}</dd><a class="enlace-sub" href="/checkout#nombre">Editar<span class="sr-only"> dirección</span></a></div>
          <div><dt>Envío</dt><dd>${esc(envioTxt)}</dd><a class="enlace-sub" href="/checkout#m-${esc(st.metodo || 'domicilio')}">Editar<span class="sr-only"> envío</span></a></div>
          <div><dt>Factura</dt><dd>${st.pideFactura && st.nit ? `NIT/CI ${esc(st.nit)} · ${esc(st.razon)}` : 'Sin NIT · a consumidor final'}</dd><a class="enlace-sub" href="/checkout#${st.pideFactura ? 'nit' : 'pideFactura'}">Editar<span class="sr-only"> factura</span></a></div>
          ${st.regalo ? `<div><dt>Regalo</dt><dd>Sin precios en el paquete${st.nota ? ` · Nota: «${esc(st.nota)}»` : ''}</dd><a class="enlace-sub" href="/checkout#regalo">Editar<span class="sr-only"> regalo</span></a></div>` : ''}
        </dl>
      </section>

      <div class="pg-acciones">
        <label class="check co-check pg-terminos"><input type="checkbox" id="pg-terminos" ${st.terminos !== false ? 'checked' : ''} aria-describedby="pg-terminos-error"> <span>Acepto los <a class="enlace-sub" href="/ayuda#devoluciones">términos de venta y la política de devoluciones</a> (14 días)</span></label>
        <p class="co-error" id="pg-terminos-error" aria-live="polite"></p>
        <div class="pg-acciones__total"><span>Total</span><strong>${formatBs(t.total)} · ≈ USD ${usd(t.total)}</strong></div>
        <button type="submit" class="btn btn--primario btn--bloque pg-pagar" data-pagar></button>
        <p class="pg-nota" data-nota-boton></p>
      </div>
    </form>
    ${resumenHTML(st, t)}
  </div>`;

  enlazarMetodo();
  seleccionar(metodo, false);
}

function metodoHTML(k, sel, desc, bancos, badge, panel = '') {
  const m = METODOS[k];
  return `<div class="radio-tarjeta pg-metodo" data-metodo="${k}">
    <input type="radio" name="pago" id="pago-${k}" value="${k}" ${k === sel ? 'checked' : ''} aria-controls="${panel ? `panel-${k}` : ''}">
    <label for="pago-${k}" class="pg-metodo__label">
      <span class="pg-metodo__ico">${ico(m.icono, 20)}</span>
      <span class="pg-metodo__txt"><strong>${esc(m.etiqueta)}</strong><span class="pg-metodo__desc">${esc(desc)}</span>${bancos ? `<span class="pg-metodo__bancos">${esc(bancos)}</span>` : ''}</span>
      ${badge || (panel ? ico('chevron', 18, 'pg-metodo__chev') : '')}
    </label>
    ${panel ? `<div class="pg-panel" id="panel-${k}" ${k === sel ? '' : 'hidden'}>${panel}</div>` : ''}
  </div>`;
}

function tarjetaHTML() {
  // Sin atributos name y con autocomplete="off": nada se guarda ni se envía.
  const c = (id, label, extra, ayuda = '') => `<div class="campo co-campo" data-campo="${id}">
      <label for="${id}">${label}</label>
      <div class="co-input"><input id="${id}" ${extra} autocomplete="off" aria-describedby="${id}-error${ayuda ? ` ${id}-ayuda` : ''}"><span class="co-input__ok" aria-hidden="true">${ico('check', 16)}</span></div>
      <p class="co-error" id="${id}-error" aria-live="polite"></p>
      ${ayuda ? `<p class="co-ayuda" id="${id}-ayuda">${ayuda}</p>` : ''}
    </div>`;
  return `<div class="pg-tarjeta">
    <div class="campo co-campo pg-numero" data-campo="tj-numero">
      <label for="tj-numero">Número de tarjeta</label>
      <div class="co-input"><input id="tj-numero" inputmode="numeric" autocomplete="off" placeholder="1234 5678 9012 3456" maxlength="23" aria-describedby="tj-numero-error tj-numero-ayuda"><span class="pg-marca" data-marca aria-live="polite"></span></div>
      <p class="co-error" id="tj-numero-error" aria-live="polite"></p>
      <p class="co-ayuda" id="tj-numero-ayuda">Demostración: solo tarjetas de prueba, por ejemplo <span class="cf-nowrap">4242 4242 4242 4242</span>. No escribas una real.</p>
    </div>
    ${c('tj-nombre', 'Nombre en la tarjeta', 'placeholder="Como aparece en la tarjeta" spellcheck="false"')}
    <div class="co-fila">
      ${c('tj-venc', 'Vencimiento (MM/AA)', 'inputmode="numeric" placeholder="MM/AA" maxlength="5"')}
      ${c('tj-cvc', 'Código de seguridad (CVC)', 'inputmode="numeric" placeholder="123" maxlength="4"', '3 dígitos al reverso (4 al frente en Amex).')}
    </div>
    <p class="pg-tarjeta__nota">${ico('lock', 14)} No guardamos ni enviamos los datos de tu tarjeta.</p>
  </div>`;
}

const BANCO = { banco: 'Banco de Demostración S.A.', titular: 'artefacto (cuenta de demostración)', cuenta: '000-0000000-DEMO', tipo: 'Caja de ahorro en bolivianos', nit: '0000000 (demo)' };

function transferenciaHTML(st, t) {
  const fila = (k, v, copiar = false) => `<div><dt>${k}</dt><dd>${esc(v)}${copiar ? ` <button type="button" class="pg-copiar" data-copiar="${esc(v)}" aria-label="Copiar ${esc(k)}">${ico('copy', 14)}<span>Copiar</span></button>` : ''}</dd></div>`;
  const texto = `Hola, soy ${st.nombre || ''}. Adjunto el comprobante de transferencia del pedido ${st.pedido || ''} por ${formatBs(t.total)}.`;
  return `<div class="pg-transfer">
    <p class="pg-transfer__demo">${ico('info', 14)} Datos bancarios <strong>ficticios, solo de demostración</strong>. No transfieras dinero real.</p>
    <dl class="pg-transfer__datos">
      ${fila('Banco', BANCO.banco)}
      ${fila('Titular', BANCO.titular)}
      ${fila('Cuenta', BANCO.cuenta, true)}
      ${fila('Tipo', BANCO.tipo)}
      ${fila('Monto exacto', formatBs(t.total), true)}
      ${fila('Glosa / referencia', st.pedido || '', true)}
    </dl>
    <a class="btn btn--contorno btn--sm pg-transfer__wa" href="${waLink(texto)}" target="_blank" rel="noopener">${ico('chat', 16)} Enviar comprobante por WhatsApp</a>
    <p class="co-ayuda">Cuando pulses «Ya transferí», reservamos tu pedido y lo confirmamos en hasta 24 h hábiles.</p>
  </div>`;
}

function resumenHTML(st, t) {
  return `<aside class="resumen pg-resumen" id="pg-resumen" aria-labelledby="pg-resumen-t">
    <div class="resumen__caja resumen__caja--suave">
      <div class="resumen__cab"><h2 class="resumen__titulo resumen__titulo--sm" id="pg-resumen-t">Resumen del pedido</h2><span class="resumen__num">${esc(st.pedido || '')}</span></div>
      <ul class="resumen__lineas resumen__lineas--pago">${t.items.map(l => {
        const p = l.producto || {}; const v = varianteDe(l);
        return `<li class="resumen__linea">
          <a class="resumen__foto" href="/producto?id=${encodeURIComponent(p.id)}" tabindex="-1" aria-hidden="true"><img src="${esc(v.thumb)}" alt="" width="64" height="64" loading="lazy" decoding="async"></a>
          <div class="resumen__info"><a class="resumen__nombre" href="/producto?id=${encodeURIComponent(p.id)}">${esc(p.nombre)}</a><span class="resumen__meta">${esc(v.nombre)}</span><span class="resumen__meta">Cant. ${l.qty}</span></div>
          <span class="resumen__precio">${formatBs((p.precio || 0) * l.qty)}</span>
        </li>`;
      }).join('')}</ul>
      <dl class="resumen__totales">
        <div class="resumen__fila"><dt>Subtotal</dt><dd>${formatBs(t.subtotal)}</dd></div>
        ${t.descuento ? `<div class="resumen__fila"><dt>Descuento ${esc(t.cupon)}</dt><dd>− ${formatBs(t.descuento)}</dd></div>` : ''}
        <div class="resumen__fila"><dt>${esc(etiquetaEnvio(st))}</dt><dd class="${t.env.costo === 0 ? 'resumen__gratis' : ''}">${esc(t.env.etiqueta)}</dd></div>
        <div class="resumen__fila resumen__fila--total"><dt>Total</dt><dd><strong>${formatBs(t.total)}</strong><span class="resumen__usd">≈ USD ${usd(t.total)}</span></dd></div>
      </dl>
    </div>
    <ul class="pg-confianza">
      <li>${ico('check', 16)} Pago seguro y cifrado</li>
      <li>${ico('refresh', 16)} <a href="/ayuda#devoluciones">Devolución en 14 días</a></li>
      <li>${ico('chat', 16)} <a href="${waLink(`Hola, tengo una duda sobre mi pedido ${st.pedido || ''}.`)}" target="_blank" rel="noopener">¿Dudas? Escríbenos por WhatsApp</a></li>
    </ul>
  </aside>`;
}

function resumenMovilHTML(t) {
  return `<div class="co-movil-resumen">
    <button type="button" class="co-movil-resumen__btn" aria-expanded="false" aria-controls="pg-resumen">
      ${ico('bag', 18)} <span>Ver resumen · ${t.piezas} ${t.piezas === 1 ? 'pieza' : 'piezas'}</span> ${ico('chevron', 16, 'co-movil-resumen__chev')}
      <strong class="co-movil-resumen__total">${formatBs(t.total)}</strong>
    </button>
  </div>`;
}

function etiquetaEnvio(st) {
  if (st.metodo === 'showroom') return 'Retiro en showroom';
  if (st.metodo === 'exterior') return 'Envío al exterior';
  return `Envío a ${st.ciudad || st.departamento || 'Santa Cruz'}`;
}

function textoPlazoEnvio(items, st) {
  const [a, b] = transito(st.departamento || 'Santa Cruz');
  const stock = items.filter(l => !esBajoPedido(l.producto));
  const bajo = items.filter(l => esBajoPedido(l.producto));
  if (bajo.length && stock.length) {
    return st.modalidad === 'dos'
      ? `en dos envíos: lo que está en stock llega en ${a}–${b} días; las piezas bajo pedido, cuando estén listas`
      : 'todo junto, cuando estén listas las piezas bajo pedido';
  }
  if (bajo.length) return 'cuando estén listas las piezas bajo pedido';
  return `llega en ${a}–${b} días`;
}

function enlazarMetodo() {
  const form = document.getElementById('pg-form');
  form.querySelectorAll('input[name="pago"]').forEach(r => r.addEventListener('change', () => seleccionar(r.value, true)));

  // Resumen plegable (móvil)
  const btn = main.querySelector('.co-movil-resumen__btn');
  btn?.addEventListener('click', () => {
    const abierto = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!abierto));
    document.getElementById('pg-resumen').classList.toggle('is-abierto', !abierto);
  });

  // Copiar datos de transferencia
  form.querySelectorAll('[data-copiar]').forEach(b => b.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(b.dataset.copiar); toast('Copiado al portapapeles.'); }
    catch { toast(`Copia este dato: ${b.dataset.copiar}`); }
  }));

  form.querySelector('#pg-terminos').addEventListener('change', (e) => {
    guardar({ terminos: e.target.checked });
    if (e.target.checked) { document.getElementById('pg-terminos-error').textContent = ''; e.target.removeAttribute('aria-invalid'); }
  });

  enlazarTarjeta(form);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (pagando) return;
    const metodo = form.querySelector('input[name="pago"]:checked')?.value || 'qr';
    const term = form.querySelector('#pg-terminos');
    if (!term.checked) {
      document.getElementById('pg-terminos-error').textContent = 'Para continuar, acepta los términos de venta y la política de devoluciones.';
      term.setAttribute('aria-invalid', 'true'); term.focus();
      return;
    }
    if (metodo === 'qr') { vistaQR(); return; }
    if (metodo === 'tarjeta') {
      const errores = validarTarjeta(true);
      if (errores.length) { document.getElementById(errores[0])?.focus(); return; }
      procesando(form, 'Procesando pago…');
      timers.push(setTimeout(() => { borrarTarjeta(); confirmar('tarjeta'); }, 1500));
      return;
    }
    if (metodo === 'transferencia') {
      procesando(form, 'Registrando tu transferencia…');
      timers.push(setTimeout(() => confirmar('transferencia'), 900));
    }
  });
}

function procesando(form, texto) {
  pagando = true;
  const b = form.querySelector('[data-pagar]');
  b.disabled = true; b.setAttribute('aria-busy', 'true');
  b.innerHTML = `<span class="pg-spinner" aria-hidden="true"></span> ${esc(texto)}`;
  form.querySelectorAll('input[name="pago"]').forEach(r => { r.disabled = true; });
}

function seleccionar(metodo, enfocar) {
  guardar({ pagoMetodo: metodo });
  const t = totales(estado());
  main.querySelectorAll('.pg-metodo').forEach(el => {
    const on = el.dataset.metodo === metodo;
    el.classList.toggle('is-activo', on);
    const panel = el.querySelector('.pg-panel');
    if (panel) panel.hidden = !on;
  });
  const b = main.querySelector('[data-pagar]');
  const nota = main.querySelector('[data-nota-boton]');
  if (metodo === 'qr') {
    b.innerHTML = `Generar QR y pagar ${ico('qr', 18)}`;
    nota.innerHTML = `${ico('info', 14)} El QR vence en 15 minutos. Si se vence, generas uno nuevo sin perder tu pedido.`;
  } else if (metodo === 'tarjeta') {
    b.innerHTML = `${ico('lock', 18)} Pagar ${formatBs(t.total)}`;
    nota.innerHTML = `${ico('info', 14)} Simulación: no se realiza ningún cargo. Los datos de la tarjeta no se guardan ni se envían.`;
    if (enfocar) main.querySelector('#tj-numero')?.focus();
  } else {
    b.innerHTML = `Ya transferí ${ico('check', 18)}`;
    nota.innerHTML = `${ico('info', 14)} Reservamos tu pedido y lo confirmamos al verificar la transferencia (hasta 24 h hábiles).`;
  }
}

/* ---- Tarjeta: formato y validación (Luhn) ---- */
function marca(n) {
  if (/^4/.test(n)) return 'Visa';
  if (/^(5[1-5]|2[2-7])/.test(n)) return 'Mastercard';
  if (/^3[47]/.test(n)) return 'Amex';
  return '';
}
function luhn(n) {
  let s = 0, dbl = false;
  for (let i = n.length - 1; i >= 0; i--) {
    let d = Number(n[i]);
    if (dbl) { d *= 2; if (d > 9) d -= 9; }
    s += d; dbl = !dbl;
  }
  return n.length >= 13 && s % 10 === 0;
}
const tocadosTj = new Set();
// Demostración: solo se aceptan tarjetas de prueba públicas (Visa, Mastercard, Amex). Una tarjeta real se rechaza.
const TARJETAS_PRUEBA = new Set(['4242424242424242', '4000056655665556', '4111111111111111', '5555555555554444', '2223003122003222', '5200828282828210', '378282246310005', '371449635398431']);

function enlazarTarjeta(form) {
  const num = form.querySelector('#tj-numero');
  const venc = form.querySelector('#tj-venc');
  const cvc = form.querySelector('#tj-cvc');
  const nom = form.querySelector('#tj-nombre');
  num.addEventListener('input', () => {
    const d = num.value.replace(/\D/g, '').slice(0, 19);
    const m = marca(d);
    num.value = m === 'Amex'
      ? [d.slice(0, 4), d.slice(4, 10), d.slice(10, 15)].filter(Boolean).join(' ')
      : d.replace(/(\d{4})(?=\d)/g, '$1 ');
    form.querySelector('[data-marca]').textContent = m;
    cvc.maxLength = m === 'Amex' ? 4 : 3;
    if (tocadosTj.has('tj-numero')) validarTarjeta(false, 'tj-numero');
  });
  venc.addEventListener('input', (e) => {
    let d = venc.value.replace(/\D/g, '').slice(0, 4);
    if (d.length === 1 && Number(d) > 1) d = '0' + d;
    venc.value = d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : (d.length === 2 && e.inputType !== 'deleteContentBackward' ? d + '/' : d);
    if (tocadosTj.has('tj-venc')) validarTarjeta(false, 'tj-venc');
  });
  cvc.addEventListener('input', () => { cvc.value = cvc.value.replace(/\D/g, '').slice(0, cvc.maxLength); if (tocadosTj.has('tj-cvc')) validarTarjeta(false, 'tj-cvc'); });
  nom.addEventListener('input', () => { if (tocadosTj.has('tj-nombre')) validarTarjeta(false, 'tj-nombre'); });
  [num, venc, cvc, nom].forEach(el => el.addEventListener('blur', () => { if (el.value) { tocadosTj.add(el.id); validarTarjeta(false, el.id); } }));
}

function validarTarjeta(todos, solo = null) {
  const g = (id) => document.getElementById(id);
  const d = g('tj-numero').value.replace(/\D/g, '');
  const m = marca(d);
  const reglas = {
    'tj-numero': () => !d ? 'Escribe el número de la tarjeta.' : (!m ? 'Aceptamos Visa, Mastercard o Amex.' : (!luhn(d) || (m === 'Amex' ? d.length !== 15 : d.length < 16) ? 'El número no es válido. Revisa los dígitos.'
      : (!TARJETAS_PRUEBA.has(d) ? 'Es una demostración: usa una tarjeta de prueba (4242 4242 4242 4242). No escribas una tarjeta real.' : ''))),
    'tj-nombre': () => g('tj-nombre').value.trim().length < 3 ? 'Escribe el nombre como aparece en la tarjeta.' : '',
    'tj-venc': () => {
      const v = g('tj-venc').value;
      const x = v.match(/^(\d{2})\/(\d{2})$/);
      if (!x) return 'Escribe el vencimiento con el formato MM/AA.';
      const mes = Number(x[1]), anio = 2000 + Number(x[2]);
      if (mes < 1 || mes > 12) return 'El mes debe estar entre 01 y 12.';
      const hoy = new Date();
      if (anio < hoy.getFullYear() || (anio === hoy.getFullYear() && mes < hoy.getMonth() + 1)) return 'La tarjeta está vencida.';
      if (anio > hoy.getFullYear() + 20) return 'Revisa el año de vencimiento.';
      return '';
    },
    'tj-cvc': () => {
      const c = g('tj-cvc').value; const n = m === 'Amex' ? 4 : 3;
      return c.length !== n ? `El código de seguridad tiene ${n} dígitos.` : '';
    }
  };
  const errores = [];
  Object.keys(reglas).forEach(id => {
    if (solo && id !== solo) return;
    if (todos) tocadosTj.add(id);
    const msg = reglas[id]();
    if (msg) errores.push(id);
    g(`${id}-error`).textContent = msg;
    g(id).setAttribute('aria-invalid', msg ? 'true' : 'false');
    const cont = g(id).closest('.co-campo');
    cont.classList.toggle('is-error', !!msg);
    cont.classList.toggle('is-ok', !msg);
  });
  return errores;
}

function borrarTarjeta() {
  ['tj-numero', 'tj-nombre', 'tj-venc', 'tj-cvc'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
}

/* ------------------------------------------------------------------ */
/* Vista 2: QR Simple (D09.2)                                          */
/* ------------------------------------------------------------------ */

function vistaQR() {
  limpiarTimers();
  const st = estado();
  const t = totales(st);
  const svg = qrSVG(st.pedido || 'AR-00000');
  main.innerHTML = `${pasosHTML('pago')}
  <div class="contenedor pg-qr-grid">
    <section class="pg-qr-card" aria-labelledby="pg-qr-monto">
      <p class="eyebrow">Paga con QR Simple</p>
      <p class="pg-qr-monto" id="pg-qr-monto">${formatBs(t.total)}</p>
      <p class="pg-qr-ref">≈ USD ${usd(t.total)} · Pedido ${esc(st.pedido)}</p>
      <figure class="pg-qr-figura">
        <div class="pg-qr-img" role="img" aria-label="Código QR de demostración para el pedido ${esc(st.pedido)} por ${formatBs(t.total)}">${svg}</div>
        <figcaption class="pg-qr-demo">QR de demostración: no es escaneable y no genera cobros.</figcaption>
      </figure>
      <p class="pg-qr-timer">${ico('clock', 16)} El código vence en <strong data-timer>15:00</strong></p>
      <div class="pg-qr-botones">
        <button type="button" class="btn btn--primario" data-descargar>Descargar QR ${ico('download', 16)}</button>
        <button type="button" class="btn btn--contorno" data-compartir>Compartir ${ico('share', 16)}</button>
      </div>
      <p class="pg-qr-valido">Válido solo para este pedido y por el monto exacto.</p>
    </section>

    <section class="pg-qr-info" aria-labelledby="pg-qr-t">
      <h1 class="pg-titulo" id="pg-qr-t">Escanea y paga desde tu banco</h1>
      <p class="pg-sub">Tu pedido queda reservado mientras el código esté vigente. Apenas se acredite el pago, lo confirmamos.</p>
      <p class="pg-demo aviso-demo" role="note">${ico('info', 16)} <span>${AVISO_DEMO}</span></p>
      <div class="pg-estado" data-estado role="status" aria-live="polite">
        <span class="pg-estado__ico" data-estado-ico><span class="pg-spinner pg-spinner--grande" aria-hidden="true"></span></span>
        <div><p class="pg-estado__t" data-estado-t>Esperando tu pago…</p>
        <p class="pg-estado__d" data-estado-d>Lo confirmamos solos en segundos y te llevamos a la confirmación. No cierres esta página.</p></div>
      </div>
      <h2 class="pg-h2">Cómo pagar</h2>
      <ol class="pg-pasos-qr">
        <li><span>1</span><div><strong>Abre la app de tu banco</strong><p>BNB, BCP, Banco Unión, Mercantil Santa Cruz, Tigo Money o cualquiera con QR Simple.</p></div></li>
        <li><span>2</span><div><strong>Escanea o sube el QR</strong><p>Elige «Pagar con QR». Si pagas desde este celular, descarga el QR y súbelo desde tu galería.</p></div></li>
        <li><span>3</span><div><strong>Confirma el pago</strong><p>El monto ya viene cargado: ${formatBs(t.total)}. No necesitas escribir nada.</p></div></li>
      </ol>
      <div class="pg-qr-pedido">
        <div class="pg-qr-pedido__cab"><strong>Tu pedido · ${esc(st.pedido)}</strong>
          <button type="button" class="enlace-sub" data-detalle aria-expanded="false" aria-controls="pg-qr-detalle">Ver detalle</button></div>
        <dl>
          ${t.items.map(l => `<div><dt>${esc(l.producto?.nombre)} ×${l.qty}</dt><dd>${formatBs((l.producto?.precio || 0) * l.qty)}</dd></div>`).join('')}
          ${t.descuento ? `<div><dt>Descuento ${esc(t.cupon)}</dt><dd>− ${formatBs(t.descuento)}</dd></div>` : ''}
          <div><dt>${esc(etiquetaEnvio(st))}</dt><dd>${esc(t.env.etiqueta)}</dd></div>
          <div class="pg-qr-pedido__total"><dt>Total</dt><dd>${formatBs(t.total)} · ≈ USD ${usd(t.total)}</dd></div>
        </dl>
        <div class="pg-qr-pedido__detalle" id="pg-qr-detalle" hidden>
          <p><strong>Recibe:</strong> ${esc(st.nombre)} · ${esc(st.prefijo || '+591')} ${esc(st.celular)}</p>
          <p><strong>Entrega:</strong> ${esc(st.metodo === 'showroom' ? 'Retiro en showroom Equipetrol' : [st.calle, st.zona, st.ciudad || st.pais].filter(Boolean).join(', '))}</p>
        </div>
      </div>
      <button type="button" class="pg-cambiar enlace-sub" data-cambiar>${ico('chevronL', 16)} <span>Cambiar método de pago</span></button>
    </section>
  </div>`;

  main.querySelector('[data-cambiar]').addEventListener('click', () => { vistaMetodo(); main.querySelector('#pago-qr')?.focus(); });
  main.querySelector('[data-detalle]').addEventListener('click', (e) => {
    const d = main.querySelector('#pg-qr-detalle'); d.hidden = !d.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!d.hidden));
    e.currentTarget.textContent = d.hidden ? 'Ver detalle' : 'Ocultar detalle';
  });
  main.querySelector('[data-descargar]').addEventListener('click', () => {
    const blob = new Blob([`<?xml version="1.0" encoding="UTF-8"?>\n${svg}`], { type: 'image/svg+xml' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = `qr-${st.pedido}-demo.svg`;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    toast('Descargamos el QR de demostración.');
  });
  main.querySelector('[data-compartir]').addEventListener('click', async () => {
    const texto = `Pedido ${st.pedido} en artefacto: ${formatBs(t.total)} por QR Simple (demostración).`;
    if (navigator.share) { try { await navigator.share({ title: 'artefacto · QR de pago', text: texto }); return; } catch { /* cancelado */ } }
    try { await navigator.clipboard.writeText(texto); toast('Copiamos los datos del pago para que los compartas.'); }
    catch { toast(texto); }
  });

  main.querySelector('.pg-qr-info h1')?.setAttribute('tabindex', '-1');
  main.querySelector('.pg-qr-info h1')?.focus();
  window.scrollTo({ top: 0, behavior: reducido ? 'auto' : 'smooth' });

  // Cuenta regresiva
  let resto = 15 * 60;
  const timerEl = main.querySelector('[data-timer]');
  const iv = setInterval(() => {
    resto = Math.max(0, resto - 1);
    timerEl.textContent = `${String(Math.floor(resto / 60)).padStart(2, '0')}:${String(resto % 60).padStart(2, '0')}`;
  }, 1000);
  timers.push(iv);

  // Simulación del prototipo: a los 4 s el pago se acredita.
  timers.push(setTimeout(() => {
    clearInterval(iv);
    const box = main.querySelector('[data-estado]');
    box.classList.add('is-ok');
    main.querySelector('[data-estado-ico]').innerHTML = ico('check', 22);
    main.querySelector('[data-estado-t]').textContent = 'Pago recibido';
    main.querySelector('[data-estado-d]').textContent = 'Listo. Te llevamos a la confirmación de tu pedido…';
    timers.push(setTimeout(() => confirmar('qr'), 1400));
  }, 4000));
}

/* QR decorativo determinista a partir del número de pedido (no escaneable). */
function qrSVG(semilla) {
  const N = 29;
  let h = 2166136261;
  for (const ch of semilla) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
  const rnd = () => { h += 0x6D2B79F5; let x = h; x = Math.imul(x ^ (x >>> 15), x | 1); x ^= x + Math.imul(x ^ (x >>> 7), x | 61); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
  const M = Array.from({ length: N }, () => Array(N).fill(null));
  const finder = (r, c) => {
    for (let i = -1; i <= 7; i++) for (let j = -1; j <= 7; j++) {
      const y = r + i, x = c + j;
      if (y < 0 || x < 0 || y >= N || x >= N) continue;
      const borde = i === 0 || i === 6 || j === 0 || j === 6;
      const centro = i >= 2 && i <= 4 && j >= 2 && j <= 4;
      M[y][x] = (i >= 0 && i <= 6 && j >= 0 && j <= 6) && (borde || centro);
    }
  };
  finder(0, 0); finder(0, N - 7); finder(N - 7, 0);
  for (let i = 8; i < N - 8; i++) { M[6][i] = i % 2 === 0; M[i][6] = i % 2 === 0; }
  // Alineación
  for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) M[N - 9 + i][N - 9 + j] = Math.max(Math.abs(i), Math.abs(j)) !== 1;
  const c0 = Math.floor(N / 2) - 4, c1 = c0 + 8;
  let d = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
    if (y >= c0 && y <= c1 && x >= c0 && x <= c1) continue; // hueco del logo
    const v = M[y][x] === null ? rnd() < 0.5 : M[y][x];
    if (v) d += `M${x} ${y}h1v1h-1z`;
  }
  const s = 9 / 160.53 * 0.62; // símbolo de artefacto escalado dentro del hueco
  const ox = c0 + (9 - 160.53 * s) / 2, oy = c0 + (9 - 143.38 * s) / 2;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${N + 4} ${N + 4}" width="250" height="250" shape-rendering="crispEdges">
  <rect x="-2" y="-2" width="${N + 4}" height="${N + 4}" fill="#fff"/>
  <path d="${d}" fill="#1F2622"/>
  <g transform="translate(${ox.toFixed(3)} ${oy.toFixed(3)}) scale(${s.toFixed(5)})" fill="#1F2622" shape-rendering="geometricPrecision">
    <path d="M160.531 69.996L160.531 139.275C160.531 140.663 159.406 141.787 158.019 141.787L125.648 141.787C124.260 141.787 123.136 140.663 123.136 139.275L123.136 73.482C123.136 64.600 120.923 55.803 116.375 48.174C104.427 28.128 82.392 22.919 52.895 28.687C52.074 28.847 51.621 27.767 52.306 27.287C91.222 0.000 144.099 12.917 157.638 51.924C159.651 57.723 160.531 63.857 160.531 69.996"/>
    <path d="M19.571 141.824L51.852 141.824C53.297 141.824 54.447 140.636 54.433 139.191C54.070 101.238 67.382 76.833 97.881 69.456C101.344 68.619 101.695 63.852 98.382 62.543C45.273 41.548 0.000 92.194 17.131 140.128C17.496 141.150 18.486 141.824 19.571 141.824"/>
    <path d="M110.304 123.720C110.304 134.578 101.502 143.380 90.644 143.380C79.786 143.380 70.984 134.578 70.984 123.720C70.984 112.862 79.786 104.060 90.644 104.060C101.502 104.060 110.304 112.862 110.304 123.720"/>
  </g>
</svg>`;
}

/* ------------------------------------------------------------------ */
/* Confirmar: crear el pedido, guardarlo y limpiar                     */
/* ------------------------------------------------------------------ */

function confirmar(metodoPago) {
  limpiarTimers();
  const st = estado();
  const t = totales(st);
  const ahora = new Date();
  const fabricacion = Math.max(0, ...t.items.map(l => diasFabricacion(l.producto)));
  const [tmin, tmax] = st.metodo === 'showroom' ? [1, 2] : st.metodo === 'exterior' ? [10, 20] : transito(st.departamento || 'Santa Cruz');
  const pedido = {
    numero: st.pedido || nuevoNumeroPedido(),
    fecha: ahora.toISOString(),
    cliente: { nombre: st.nombre, correo: st.correo, celular: `${st.prefijo || '+591'} ${st.celular}`, novedades: !!st.novedades },
    entrega: {
      metodo: st.metodo || 'domicilio', modalidad: st.modalidad || 'junto',
      departamento: st.metodo === 'domicilio' || !st.metodo ? st.departamento : null,
      ciudad: st.metodo === 'showroom' ? 'Santa Cruz de la Sierra' : (st.metodo === 'exterior' ? st.pais : st.ciudad),
      zona: st.metodo === 'showroom' ? 'Equipetrol' : st.zona, calle: st.metodo === 'showroom' ? SHOWROOM : st.calle,
      referencia: st.referencia || '', etiqueta: t.env.titulo, costoEtiqueta: t.env.etiqueta,
      transito: [tmin, tmax], fabricacionDias: fabricacion
    },
    factura: st.pideFactura && st.nit ? { nit: st.nit, razon: st.razon } : null,
    regalo: st.regalo ? { nota: st.nota || '' } : null,
    lineas: t.items.map(l => {
      const p = l.producto || {}; const v = varianteDe(l); const tal = tallerDe(p);
      return {
        id: p.id, nombre: p.nombre, variante: v.nombre, qty: l.qty, precio: p.precio, total: (p.precio || 0) * l.qty,
        img: v.thumb, imgGrande: v.img, taller: tal.slug, tallerNombre: tal.nombre, ciudad: tal.ciudad || '', hechoEn: hechoEn(p),
        estado: p.estado, plazo: plazoCorto(p, st.departamento || 'Santa Cruz'), fabricacionDias: diasFabricacion(p), pieza: p.pieza || ''
      };
    }),
    talleres: talleresDe(t.items).map(x => x.slug),
    subtotal: t.subtotal, cupon: t.cupon, descuento: t.descuento, envio: t.envio, envioEtiqueta: t.env.etiqueta, total: t.total, usd: Math.round(t.total / 6.96),
    // Sin datos de tarjeta: solo el método y el estado.
    pago: {
      metodo: metodoPago,
      etiqueta: metodoPago === 'qr' ? 'QR Simple' : metodoPago === 'tarjeta' ? 'Tarjeta' : 'Transferencia bancaria',
      estado: metodoPago === 'transferencia' ? 'por-verificar' : 'pagado',
      fecha: ahora.toISOString()
    },
    demo: true
  };
  orders.save(pedido);
  cart.clear();
  checkout.clear();
  location.replace('/confirmacion');
}

function limpiarTimers() {
  timers.forEach(id => { clearTimeout(id); clearInterval(id); });
  timers = [];
  pagando = false;
}

window.addEventListener('pagehide', limpiarTimers);
export { WHATSAPP };

// Inicio (al final, tras declarar todas las constantes del módulo)
iniciar();
