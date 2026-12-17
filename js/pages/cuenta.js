// /cuenta — Compra como invitado + perfil local opcional.
// No hay registro ni contraseñas: el sitio es estático. El perfil (artefacto.perfil) y los
// pedidos (artefacto.pedidos) viven solo en localStorage de este navegador. Nunca datos de tarjeta.
import { esc, breadcrumbs, orders, perfil, favs, formatBs, waLink, toast } from '/js/app.js?v=20261216b';
import { porId } from '/js/data/productos.js?v=20261216b';
import { formatFecha, parseFecha, ICO, EMAIL_RE } from '/js/pages/editorial-util.js?v=20261216b';
import { DEPARTAMENTOS } from '/js/pages/checkout.js?v=20261216b';

const $ = (id) => document.getElementById(id);
const principal = $('cu-principal');
const lateral = $('cu-lateral');
$('cu-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Mi cuenta' }]);

const PREFIJOS = ['+591', '+595', '+51', '+54', '+56', '+55', '+34', '+1'];
const CIUDADES = Object.entries(DEPARTAMENTOS).flatMap(([d, cs]) => cs.map((c) => ({ c, d })));
const sinTildes = (x) => String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim();
const deptoDe = (ciudad) => {
  const n = sinTildes(ciudad);
  if (!n) return '';
  const hit = CIUDADES.find((x) => sinTildes(x.c) === n) || CIUDADES.find((x) => sinTildes(x.d) === n);
  return hit ? hit.d : '';
};
const primerNombre = (n) => String(n || '').trim().split(/\s+/)[0] || '';

/* ------------------------------------------------------------------ */
/* Pedidos: lectura tolerante + estado simulado según los días         */
/* ------------------------------------------------------------------ */
const ETAPAS = ['Confirmado', 'En el taller', 'En camino', 'Entregado'];
const ETAPAS_SHOWROOM = ['Confirmado', 'En el taller', 'Listo para retirar', 'Retirado'];
const primero = (...v) => v.find((x) => x !== undefined && x !== null && x !== '');

function normalizar(p, i) {
  const items = (p.lineas || p.items || p.productos || []).map((it) => {
    const prod = it.producto || porId(it.id) || {};
    const qty = Number(primero(it.qty, it.cantidad, 1));
    const precio = Number(primero(it.precio, prod.precio, 0));
    return {
      id: it.id || prod.id,
      nombre: primero(it.nombre, prod.nombre, it.id, 'Pieza'),
      variante: typeof it.variante === 'object' && it.variante ? it.variante.nombre : it.variante,
      img: primero(it.img, prod.thumbs && prod.thumbs[0]),
      qty, precio, total: Number(primero(it.total, precio * qty))
    };
  });
  const subtotal = Number(primero(p.subtotal, items.reduce((s, it) => s + it.total, 0)));
  const envio = Number(primero(p.envio, 0));
  const total = Number(primero(p.total, subtotal + envio));
  const ent = p.entrega && typeof p.entrega === 'object' ? p.entrega : {};
  const showroom = ent.metodo === 'showroom';
  const fecha = primero(p.fecha, p.creado, p.ts);
  // Etapa simulada: días desde la compra frente a fabricación + tránsito
  const d = parseFecha(fecha);
  const dias = d ? (Date.now() - d.getTime()) / 864e5 : 0;
  const fab = Math.max(2, Number(ent.fabricacionDias) || 0);
  const transito = Array.isArray(ent.transito) ? Number(ent.transito[1]) || 4 : 4;
  const etapa = dias < 1 ? 0 : dias < fab ? 1 : dias < fab + transito ? 2 : 3;
  const etapas = [...(showroom ? ETAPAS_SHOWROOM : ETAPAS)];
  // Transferencia sin verificar: el pedido está reservado (igual que en /confirmacion)
  if (p.pago && p.pago.estado === 'por-verificar') etapas[0] = 'Reservado';
  let plazo = '';
  if (Array.isArray(ent.transito)) {
    const f = Number(ent.fabricacionDias) || 0;
    plazo = showroom ? `${f ? `${f} días en el taller · t` : 'T'}e avisamos cuando esté listo`
      : `${f ? `${f} días en el taller + ` : ''}${ent.transito[0]} a ${ent.transito[1]} días de envío`;
  }
  const metodo = p.pago && typeof p.pago === 'object' ? (p.pago.etiqueta || p.pago.metodo) : (p.metodo || '');
  return {
    numero: String(primero(p.numero, p.id, `AR-${String(i + 1).padStart(5, '0')}`)),
    fecha, items, subtotal, envio, total, etapa, etapas,
    estado: etapas[etapa],
    metodo,
    pagoPendiente: !!(p.pago && p.pago.estado === 'por-verificar'),
    descuento: Number(p.descuento) || 0,
    envioEtiqueta: p.envioEtiqueta || (envio ? formatBs(envio) : 'Gratis'),
    direccion: showroom ? 'Retiro en showroom Equipetrol' : [ent.calle, ent.zona, ent.ciudad].filter(Boolean).join(', '),
    plazo
  };
}

function pedidos() {
  return orders.list().map(normalizar).sort((a, b) => (parseFecha(b.fecha) || 0) - (parseFecha(a.fecha) || 0));
}

function miniaturasHTML(items, max = 3) {
  const vis = items.slice(0, max);
  const resto = items.length - vis.length;
  return `<span class="cu-minis" aria-hidden="true">${vis.map((it) => it.img
    ? `<img src="${esc(it.img)}" alt="" width="40" height="48" loading="lazy" decoding="async">`
    : '<span class="cu-minis__ph"></span>').join('')}${resto > 0 ? `<span class="cu-minis__mas">+${resto}</span>` : ''}</span>`;
}

function etapasHTML(p) {
  return `<ol class="cu-etapas" aria-label="Estado del pedido">
    ${p.etapas.map((e, i) => `<li class="${i <= p.etapa ? 'is-hecha' : ''}${i === p.etapa ? ' is-actual' : ''}"${i === p.etapa ? ' aria-current="step"' : ''}>${e}</li>`).join('')}
  </ol>`;
}

const waPedido = (num) => waLink(`Hola, quiero consultar el estado de mi pedido ${num}.`);

function pedidoHTML(p, abierto) {
  const piezas = p.items.reduce((s, it) => s + it.qty, 0);
  const nombres = p.items.map((it) => it.nombre).join(', ');
  return `
    <details class="cu-pedido" id="pedido-${esc(p.numero)}"${abierto ? ' open' : ''}>
      <summary class="cu-pedido__sum">
        <span class="cu-pedido__num"><small>Pedido · ${esc(formatFecha(p.fecha) || '—')}</small>${esc(p.numero)}</span>
        ${miniaturasHTML(p.items)}
        <span class="sr-only">${piezas} ${piezas === 1 ? 'pieza' : 'piezas'}: ${esc(nombres)}.</span>
        <span class="cu-pedido__total"><small>${piezas} ${piezas === 1 ? 'pieza' : 'piezas'}</small>${formatBs(p.total)}</span>
        <span class="cu-estado cu-estado--${p.etapa}">${esc(p.estado)}</span>
        <span class="cu-pedido__chev" aria-hidden="true"></span>
      </summary>
      <div class="cu-pedido__det">
        ${etapasHTML(p)}
        <ul class="cu-items">
          ${p.items.map((it) => `
            <li class="cu-item">
              ${it.img ? `<img src="${esc(it.img)}" alt="" width="56" height="70" loading="lazy" decoding="async">` : '<span class="cu-item__ph"></span>'}
              <span class="cu-item__info">
                ${it.id ? `<a href="/producto?id=${encodeURIComponent(it.id)}">${esc(it.nombre)}</a>` : esc(it.nombre)}
                <small>${it.variante ? `${esc(it.variante)} · ` : ''}Cantidad: ${it.qty}</small>
              </span>
              <span class="cu-item__precio">${formatBs(it.total)}</span>
            </li>`).join('')}
        </ul>
        <dl class="cu-resumen">
          <div><dt>Subtotal</dt><dd>${formatBs(p.subtotal)}</dd></div>
          ${p.descuento ? `<div><dt>Descuento</dt><dd>− ${formatBs(p.descuento)}</dd></div>` : ''}
          <div><dt>Envío</dt><dd>${esc(p.envioEtiqueta)}</dd></div>
          <div class="cu-resumen__total"><dt>Total</dt><dd>${formatBs(p.total)}</dd></div>
          ${p.metodo ? `<div><dt>Pago</dt><dd>${esc(p.metodo)}${p.pagoPendiente ? ' · por verificar' : ''}</dd></div>` : ''}
          ${p.direccion ? `<div><dt>Entrega</dt><dd>${esc(p.direccion)}</dd></div>` : ''}
          ${p.plazo ? `<div><dt>Plazo</dt><dd>${esc(p.plazo)}</dd></div>` : ''}
        </dl>
        <div class="cu-pedido__acciones">
          <a class="btn btn--contorno btn--sm" href="${waPedido(p.numero)}" target="_blank" rel="noopener">${ICO.whatsapp} Consultar por WhatsApp</a>
          <a class="enlace" href="/ayuda#envios">Envíos y plazos</a>
        </div>
        <p class="cu-pedido__nota">Estado simulado según los días desde la compra (sitio de demostración).</p>
      </div>
    </details>`;
}

function listaPedidosHTML(lista, { titulo = 'Mis pedidos', vacioCompleto = true } = {}) {
  if (!lista.length) {
    if (!vacioCompleto) return '';
    return `<section class="cu-bloque" aria-labelledby="cu-ped-t">
      <div class="cu-bloque__cab"><h2 class="cu-h2" id="cu-ped-t">${esc(titulo)}</h2></div>
      <div class="info-vacio cu-vacio">
        <span class="info-vacio__ico">${ICO.bolsa}</span>
        <h3>Todavía no hay pedidos en este dispositivo</h3>
        <p>Cuando compres una pieza, aquí verás su número, las piezas y en qué etapa está.</p>
        <div class="info-vacio__acciones"><a class="btn btn--primario" href="/catalogo">Explorar la tienda</a></div>
      </div>
    </section>`;
  }
  return `<section class="cu-bloque" aria-labelledby="cu-ped-t">
    <div class="cu-bloque__cab">
      <h2 class="cu-h2" id="cu-ped-t">${esc(titulo)}</h2>
      <span class="cu-cuenta">${lista.length} ${lista.length === 1 ? 'pedido' : 'pedidos'}</span>
    </div>
    ${lista.map((p, i) => pedidoHTML(p, i === 0)).join('')}
  </section>`;
}

/* ------------------------------------------------------------------ */
/* Formulario de datos (crear o editar el perfil)                      */
/* ------------------------------------------------------------------ */
const telefonoDe = (pf) => (pf && pf.celular ? `${pf.prefijo && pf.prefijo !== '+591' ? `${pf.prefijo} ` : ''}${pf.celular}` : '');
const direccionTexto = (pf) => [pf.direccion, pf.zona].filter(Boolean).join(', ');

function separarTelefono(v) {
  const t = String(v || '').trim();
  if (t.startsWith('+')) {
    const d = t.replace(/[^\d+]/g, '');
    const pre = PREFIJOS.slice().sort((a, b) => b.length - a.length).find((x) => d.startsWith(x));
    if (pre) return { prefijo: pre, celular: d.slice(pre.length) };
    return { prefijo: '', celular: d.slice(1) };
  }
  return { prefijo: '+591', celular: t.replace(/\D/g, '') };
}

const REGLAS = {
  nombre: (v) => v.length < 3 ? 'Escribe tu nombre y apellido.' : (/\s/.test(v) ? '' : 'Agrega también el apellido.'),
  correo: (v) => !v ? 'Escribe tu correo electrónico.' : (EMAIL_RE.test(v) ? '' : 'Revisa el correo: debe tener la forma nombre@dominio.com.'),
  telefono: (v) => {
    if (!v) return 'Escribe tu celular.';
    const { prefijo, celular } = separarTelefono(v);
    if (!prefijo) return 'Usa un código de país conocido (+591, +51…) o escribe solo el número boliviano.';
    if (prefijo === '+591') return /^[67]\d{7}$/.test(celular) ? '' : 'En Bolivia el celular tiene 8 dígitos y empieza con 6 o 7.';
    return celular.length >= 6 && celular.length <= 12 ? '' : 'Revisa el número: entre 6 y 12 dígitos después del código.';
  },
  ciudad: (v) => v.length < 3 ? 'Escribe tu ciudad.' : '',
  direccion: (v) => v.length < 4 ? 'Escribe la calle y el número.' : '',
  nit: (v) => !v || /^\d{5,13}(\s?-?\s?[A-Za-z0-9]{1,3})?$/.test(v) ? '' : 'El NIT o CI lleva de 5 a 13 dígitos, con complemento opcional (ej.: 6543210 SC).'
};

function campo(id, label, { tipo = 'text', auto = '', ayuda = '', opcional = false, extra = '', valor = '', ancho = '' } = {}) {
  const desc = [ayuda ? `cu-${id}-ayuda` : '', `cu-${id}-error`].filter(Boolean).join(' ');
  return `<div class="campo cu-campo ${ancho}" data-campo="${id}">
    <label for="cu-${id}">${esc(label)}${opcional ? ' <span class="campo__opcional">(opcional)</span>' : ''}</label>
    <input id="cu-${id}" name="${id}" type="${tipo}" ${opcional ? '' : 'required aria-required="true"'} ${auto ? `autocomplete="${auto}"` : ''} value="${esc(valor)}" aria-describedby="${desc}" ${extra}>
    ${ayuda ? `<p class="campo__ayuda" id="cu-${id}-ayuda">${ayuda}</p>` : ''}
    <p class="campo__error" id="cu-${id}-error" aria-live="polite"></p>
  </div>`;
}

function formHTML(pf, { edicion = false, nota = '' } = {}) {
  const v = pf || {};
  return `<form class="cu-form" id="cu-form" novalidate>
    ${nota ? `<p class="cu-form__nota">${nota}</p>` : ''}
    <div class="campos campos--2">
      ${campo('nombre', 'Nombre y apellido', { auto: 'name', valor: v.nombre })}
      ${campo('correo', 'Correo electrónico', { tipo: 'email', auto: 'email', valor: v.correo, extra: 'inputmode="email" spellcheck="false" placeholder="tu@correo.com"' })}
      ${campo('telefono', 'Celular (WhatsApp)', { tipo: 'tel', auto: 'tel', valor: telefonoDe(v), ayuda: 'Solo el número si es de Bolivia; si no, con código (+51…).', extra: 'inputmode="tel" placeholder="7123 4567"' })}
      ${campo('ciudad', 'Ciudad', { auto: 'address-level2', valor: v.ciudad, extra: 'list="cu-ciudades" placeholder="Ej.: Santa Cruz de la Sierra"' })}
      ${campo('direccion', 'Dirección', { auto: 'street-address', valor: direccionTexto(v), ancho: 'campo--completo', ayuda: 'Calle y número, y si quieres la zona o barrio.', extra: 'placeholder="Ej.: Calle 9 Este 123, Equipetrol Norte"' })}
      ${campo('nit', 'NIT o CI para la factura', { opcional: true, valor: v.nit, extra: 'spellcheck="false" placeholder="6543210 SC"' })}
    </div>
    <datalist id="cu-ciudades">${CIUDADES.map((x) => `<option value="${esc(x.c)}"></option>`).join('')}</datalist>
    <div class="cu-form__acciones">
      <button class="btn btn--primario" type="submit">${edicion ? 'Guardar cambios' : 'Guardar mis datos'}</button>
      ${edicion ? '<button class="btn btn--texto" type="button" data-cancelar>Cancelar</button>' : ''}
    </div>
    <p class="cu-form__pie">${ICO.check} Sin contraseña. Se guardan solo en este navegador y nunca guardamos datos de tarjeta.</p>
  </form>`;
}

function validarCampo(form, id) {
  const el = form.elements[id];
  if (!el || !REGLAS[id]) return '';
  const msg = REGLAS[id](el.value.trim());
  const cont = el.closest('.campo');
  cont.classList.toggle('is-error', !!msg);
  el.setAttribute('aria-invalid', msg ? 'true' : 'false');
  $(`cu-${id}-error`).textContent = msg;
  return msg;
}

function enlazarForm(form, { alGuardar, alCancelar } = {}) {
  const tocados = new Set();
  form.addEventListener('focusout', (e) => {
    const id = e.target.name;
    if (REGLAS[id] && (e.target.value.trim() || tocados.has(id))) { tocados.add(id); validarCampo(form, id); }
  });
  form.addEventListener('input', (e) => { if (tocados.has(e.target.name)) validarCampo(form, e.target.name); });
  form.querySelector('[data-cancelar]')?.addEventListener('click', () => alCancelar?.());
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errores = Object.keys(REGLAS).filter((id) => { tocados.add(id); return validarCampo(form, id); });
    if (errores.length) { form.elements[errores[0]].focus(); return; }
    const val = (k) => form.elements[k].value.trim();
    const tel = separarTelefono(val('telefono'));
    // La dirección se guarda como «calle» y «zona» si se separan con coma (para el checkout)
    const [calle, ...resto] = val('direccion').split(',');
    const anterior = perfil.get() || {};
    perfil.set({
      nombre: val('nombre'), correo: val('correo'), prefijo: tel.prefijo, celular: tel.celular,
      ciudad: val('ciudad'), departamento: deptoDe(val('ciudad')) || anterior.departamento || '',
      direccion: calle.trim(), zona: resto.join(',').trim(),
      nit: val('nit'), razon: anterior.razon && anterior.nit === val('nit') ? anterior.razon : val('nombre')
    });
    alGuardar?.();
  });
}

/* ------------------------------------------------------------------ */
/* Lateral: seguir un pedido + accesos                                  */
/* ------------------------------------------------------------------ */
function seguirHTML() {
  return `<section class="cu-tarjeta cu-seguir" aria-labelledby="cu-seguir-t">
    <h2 class="cu-h3" id="cu-seguir-t">Seguir un pedido</h2>
    <form class="cu-seguir__form" id="cu-seguir" novalidate>
      <div class="campo">
        <label for="cu-num">Número de pedido</label>
        <div class="cu-seguir__fila">
          <input id="cu-num" name="num" type="text" placeholder="AR-71608" autocomplete="off" spellcheck="false" autocapitalize="characters" aria-describedby="cu-num-ayuda cu-num-error">
          <button class="btn btn--contorno" type="submit">Buscar</button>
        </div>
        <p class="campo__ayuda" id="cu-num-ayuda">Está en la confirmación y en el mensaje de WhatsApp.</p>
        <p class="campo__error" id="cu-num-error" aria-live="polite"></p>
      </div>
    </form>
    <div class="cu-seguir__res" id="cu-seguir-res" role="status" aria-live="polite"></div>
  </section>`;
}

function accesosHTML() {
  const nf = favs.count();
  return `<nav class="cu-accesos" aria-label="Accesos rápidos">
    <a class="cu-acceso" href="/favoritos"><span class="cu-acceso__ico">${ICO.corazon}</span><span class="cu-acceso__txt">Favoritos</span><small id="cu-favs">${nf ? `${nf}` : ''}</small></a>
    <a class="cu-acceso" href="/ayuda"><span class="cu-acceso__ico">${ICO.ayuda}</span><span class="cu-acceso__txt">Ayuda</span><small>Envíos y pagos</small></a>
    <a class="cu-acceso" href="${waLink('Hola, tengo una consulta para artefacto.')}" target="_blank" rel="noopener"><span class="cu-acceso__ico">${ICO.whatsapp}</span><span class="cu-acceso__txt">WhatsApp</span><small>+51 949 172 612</small></a>
  </nav>`;
}

function buscarPedido(valor) {
  const res = $('cu-seguir-res');
  const err = $('cu-num-error');
  const input = $('cu-num');
  const v = valor.trim().toUpperCase();
  if (!v) {
    err.textContent = 'Escribe el número de tu pedido, por ejemplo AR-71608.';
    input.closest('.campo').classList.add('is-error'); input.setAttribute('aria-invalid', 'true'); input.focus();
    res.innerHTML = '';
    return;
  }
  err.textContent = ''; input.closest('.campo').classList.remove('is-error'); input.setAttribute('aria-invalid', 'false');
  const num = /^\d+$/.test(v) ? `AR-${v}` : v;
  const crudo = orders.find(num);
  if (!crudo) {
    res.innerHTML = `<div class="cu-seguir__no">
      <p><strong>No encontramos <span class="cu-nowrap">${esc(num)}</span> en este dispositivo.</strong> Si compraste desde otro teléfono o computadora, consúltalo por WhatsApp con el número.</p>
      <a class="btn btn--primario btn--sm" href="${waPedido(num)}" target="_blank" rel="noopener">${ICO.whatsapp} Consultar ${esc(num)}</a>
    </div>`;
    return;
  }
  const lista = orders.list();
  const p = normalizar(crudo, lista.indexOf(crudo));
  res.innerHTML = `<div class="cu-seguir__ok">
    <div class="cu-seguir__cab"><strong>${esc(p.numero)}</strong><span class="cu-estado cu-estado--${p.etapa}">${esc(p.estado)}</span></div>
    <p class="cu-seguir__meta">${esc(formatFecha(p.fecha) || '')} · ${formatBs(p.total)}</p>
    ${etapasHTML(p)}
    <a class="enlace" href="#pedido-${esc(p.numero)}" data-ir-pedido="${esc(p.numero)}">Ver el detalle</a>
  </div>`;
  res.querySelector('[data-ir-pedido]')?.addEventListener('click', (e) => {
    const det = document.getElementById(`pedido-${p.numero}`);
    if (!det) return;
    e.preventDefault();
    det.open = true;
    det.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    det.querySelector('summary').focus({ preventScroll: true });
  });
}

function pintarLateral(pf) {
  lateral.innerHTML = `${pf ? datosHTML(pf) : ''}${seguirHTML()}${accesosHTML()}`;
  $('cu-seguir').addEventListener('submit', (e) => { e.preventDefault(); buscarPedido(e.currentTarget.elements.num.value); });
  if (pf) enlazarDatos(pf);
}

/* ------------------------------------------------------------------ */
/* Tarjeta «Mis datos» (con perfil)                                     */
/* ------------------------------------------------------------------ */
function datosHTML(pf) {
  const pre = pf.prefijo || '+591';
  const num = String(pf.celular || '');
  const tel = num ? `${pre} ${pre === '+591' && num.length === 8 ? num.replace(/(\d{4})(\d{4})/, '$1 $2') : num.replace(/(\d{3})(?=\d)/g, '$1 ')}` : '';
  const entrega = [direccionTexto(pf), pf.ciudad].filter(Boolean).join(', ');
  return `<section class="cu-tarjeta cu-datos" id="cu-datos" aria-labelledby="cu-datos-t">
    <div class="cu-datos__cab">
      <h2 class="cu-h3" id="cu-datos-t">Mis datos</h2>
      <button class="btn btn--contorno btn--sm" type="button" data-editar>Editar</button>
    </div>
    <dl class="cu-datos__dl">
      <div><dt>Nombre</dt><dd>${esc(pf.nombre)}</dd></div>
      ${pf.correo ? `<div><dt>Correo</dt><dd>${esc(pf.correo)}</dd></div>` : ''}
      ${tel ? `<div><dt>Celular</dt><dd>${esc(tel)}</dd></div>` : ''}
      ${entrega ? `<div><dt>Entrega</dt><dd>${esc(entrega)}</dd></div>` : ''}
      <div><dt>NIT/CI</dt><dd>${pf.nit ? esc(pf.nit) : '<span class="cu-tenue">Sin NIT</span>'}</dd></div>
    </dl>
    <p class="cu-datos__nota">Solo en este dispositivo. Los usamos para completar tus datos al comprar.</p>
    <button class="cu-borrar" type="button" data-borrar aria-expanded="false" aria-controls="cu-borrar-panel">Borrar mis datos</button>
    <div class="cu-confirmar" id="cu-borrar-panel" hidden>
      <p class="cu-confirmar__t" id="cu-borrar-t" tabindex="-1"><strong>¿Borrar tus datos de este dispositivo?</strong> No se puede deshacer.</p>
      ${orders.list().length ? `<label class="check"><input type="checkbox" id="cu-borrar-pedidos"> <span>Borrar también el historial de pedidos (${orders.list().length})</span></label>` : ''}
      <div class="cu-confirmar__acciones">
        <button class="btn btn--sm cu-btn-peligro" type="button" data-borrar-si>Sí, borrar</button>
        <button class="btn btn--texto btn--sm" type="button" data-borrar-no>Cancelar</button>
      </div>
    </div>
  </section>`;
}

function enlazarDatos(pf) {
  const card = $('cu-datos');
  const btnBorrar = card.querySelector('[data-borrar]');
  const panel = $('cu-borrar-panel');
  card.querySelector('[data-editar]').addEventListener('click', () => editar(pf));
  btnBorrar.addEventListener('click', () => {
    panel.hidden = false; btnBorrar.setAttribute('aria-expanded', 'true');
    $('cu-borrar-t').focus();
  });
  card.querySelector('[data-borrar-no]').addEventListener('click', () => {
    panel.hidden = true; btnBorrar.setAttribute('aria-expanded', 'false'); btnBorrar.focus();
  });
  card.querySelector('[data-borrar-si]').addEventListener('click', () => {
    const tambienPedidos = $('cu-borrar-pedidos')?.checked;
    perfil.clear();
    if (tambienPedidos) orders.clear();
    pintar();
    $('cu-titulo').focus();
    toast(tambienPedidos ? 'Borramos tus datos y tus pedidos de este dispositivo.' : 'Borramos tus datos de este dispositivo.');
  });
}

function editar(pf) {
  const card = $('cu-datos');
  card.innerHTML = `<div class="cu-datos__cab"><h2 class="cu-h3" id="cu-datos-t" tabindex="-1">Editar mis datos</h2></div>${formHTML(pf, { edicion: true })}`;
  card.classList.add('is-editando');
  enlazarForm($('cu-form'), {
    alGuardar: () => { pintar(); toast('Guardamos tus cambios.'); $('cu-datos-t')?.focus(); },
    alCancelar: () => { pintar(); $('cu-datos')?.querySelector('[data-editar]')?.focus(); }
  });
  $('cu-nombre').focus();
}

/* ------------------------------------------------------------------ */
/* Pintado según el estado                                              */
/* ------------------------------------------------------------------ */
function pintar() {
  const pf = perfil.get();
  const lista = pedidos();
  const titulo = $('cu-titulo');
  const lead = $('cu-lead');
  document.body.classList.toggle('cu--con-perfil', !!pf);

  if (pf) {
    titulo.textContent = `Hola, ${primerNombre(pf.nombre)}`;
    lead.textContent = lista.length
      ? 'Tus pedidos y tus datos, guardados solo en este dispositivo.'
      : 'Tus datos están guardados en este dispositivo: el checkout se completa solo.';
    principal.innerHTML = listaPedidosHTML(lista);
  } else {
    titulo.textContent = 'Mi cuenta';
    lead.textContent = 'Compras sin registrarte. Si quieres, guarda tus datos para la próxima compra: quedan solo en este dispositivo.';
    // Sin perfil: propone los datos del último pedido, si lo hay
    const ult = orders.last();
    const sugerido = ult && ult.cliente ? {
      nombre: ult.cliente.nombre, correo: ult.cliente.correo,
      ...separarTelefono(String(ult.cliente.celular || '').replace(/^\+591\s*/, '')),
      ciudad: ult.entrega?.metodo === 'domicilio' ? ult.entrega.ciudad : '',
      direccion: ult.entrega?.metodo === 'domicilio' ? ult.entrega.calle : '',
      zona: ult.entrega?.metodo === 'domicilio' ? ult.entrega.zona : '',
      nit: ult.factura?.nit || ''
    } : null;
    principal.innerHTML = `<section class="cu-bloque cu-tarjeta cu-guardar" aria-labelledby="cu-guardar-t">
        <h2 class="cu-h2" id="cu-guardar-t">Guardar mis datos</h2>
        <p class="cu-bloque__sub">Opcional. Así no los vuelves a escribir en el checkout.</p>
        ${formHTML(null, { nota: sugerido ? `<span>¿Compraste antes? Usa los datos de tu pedido <span class="cu-nowrap">${esc(ult.numero)}</span>.</span> <button type="button" class="cu-usar" data-usar-ultimo>Completar con esos datos</button>` : '' })}
      </section>
      ${listaPedidosHTML(lista, { titulo: 'Pedidos en este dispositivo', vacioCompleto: false })}`;
    // Solo a pedido de la persona (no se rellena solo: puede venir de borrar sus datos)
    principal.querySelector('[data-usar-ultimo]')?.addEventListener('click', (e) => {
      const f = $('cu-form');
      const v = { ...sugerido, telefono: telefonoDe(sugerido), direccion: direccionTexto(sugerido) };
      ['nombre', 'correo', 'telefono', 'ciudad', 'direccion', 'nit'].forEach((k) => { if (v[k]) f.elements[k].value = v[k]; });
      e.currentTarget.closest('.cu-form__nota').remove();
      f.elements.nombre.focus();
    });
    enlazarForm($('cu-form'), {
      alGuardar: () => {
        pintar();
        $('cu-titulo').focus();
        toast('Listo: guardamos tus datos en este dispositivo.');
      }
    });
  }
  pintarLateral(pf);
}

pintar();
favs.onChange(() => { const el = $('cu-favs'); if (el) el.textContent = favs.count() ? String(favs.count()) : ''; });
window.addEventListener('storage', (e) => {
  if (e.key === 'artefacto.perfil' || e.key === 'artefacto.pedidos') pintar();
});
