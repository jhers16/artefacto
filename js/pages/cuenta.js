import { esc, breadcrumbs, orders, favs, cart, formatBs, waLink } from '/js/app.js';
import { porId } from '/js/data/productos.js';
import { formatFecha, parseFecha, ICO } from '/js/pages/editorial-util.js';

const $ = (id) => document.getElementById(id);
$('cu-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Mi cuenta' }]);
$('cu-wa').href = waLink('Hola, tengo una consulta sobre mi cuenta en artefacto.');
document.querySelectorAll('[data-ico]').forEach((el) => { el.innerHTML = ICO[el.dataset.ico] || ''; });

// ---------- Lectura tolerante de un pedido (lo guarda el flujo de compra) ----------
const ETAPAS = ['Recibido', 'En el taller', 'En camino', 'Entregado'];
const primero = (...v) => v.find((x) => x !== undefined && x !== null && x !== '');

function normalizar(p, i) {
  const items = (p.items || p.lineas || p.productos || []).map((it) => {
    const prod = it.producto || porId(it.id) || {};
    const qty = Number(primero(it.qty, it.cantidad, 1));
    const precio = Number(primero(it.precio, prod.precio, 0));
    return {
      id: it.id || prod.id,
      nombre: primero(it.nombre, prod.nombre, it.id, 'Pieza'),
      variante: typeof it.variante === 'object' && it.variante ? it.variante.nombre : it.variante,
      img: primero(it.img, prod.imgs && prod.imgs[0]),
      qty, precio
    };
  });
  const subtotal = Number(primero(p.subtotal, items.reduce((s, it) => s + it.precio * it.qty, 0)));
  const envio = Number(primero(p.envio, p.costoEnvio, 0));
  const total = Number(primero(p.total, subtotal + envio));
  const datos = p.datos || p.cliente || p.envioDatos || p.contacto || {};
  const fecha = primero(p.fecha, p.creado, p.createdAt, p.ts);
  const estadoTxt = primero(p.estado, p.status, '');
  // Etapa: usa el estado guardado si coincide; si no, la estima por días desde la compra
  let etapa = ETAPAS.findIndex((e) => e.toLowerCase() === String(estadoTxt).toLowerCase());
  if (etapa < 0) {
    const d = parseFecha(fecha);
    const dias = d ? (Date.now() - d.getTime()) / 864e5 : 0;
    etapa = dias < 1 ? 0 : dias < 14 ? 1 : dias < 21 ? 2 : 3;
  }
  const metodo = primero(p.metodo, p.pago && (p.pago.etiqueta || p.pago.nombre || p.pago.metodo), p.metodoPago, '');
  const ent = p.entrega && typeof p.entrega === 'object' ? p.entrega : null;
  let plazo = typeof p.entrega === 'string' ? p.entrega : primero(p.plazo, '');
  if (ent && Array.isArray(ent.transito)) {
    const fab = Number(ent.fabricacionDias) || 0;
    plazo = `${fab ? `${fab} días en el taller + ` : ''}${ent.transito[0]} a ${ent.transito[1]} días de envío`;
  }
  const direccion = ent
    ? [ent.calle, ent.zona, ent.ciudad].filter(Boolean).join(', ')
    : [primero(datos.direccion, ''), primero(datos.ciudad, p.ciudad, '')].filter(Boolean).join(', ');
  return {
    numero: String(primero(p.numero, p.id, p.codigo, `ART-${String(i + 1).padStart(4, '0')}`)),
    fecha, items, subtotal, envio, total, etapa,
    estado: estadoTxt || ETAPAS[etapa],
    metodo: typeof metodo === 'object' ? metodo.nombre : metodo,
    nombre: primero(datos.nombre, datos.nombres, p.nombre, ''),
    direccion, entrega: plazo,
    descuento: Number(p.descuento) || 0,
    pagoPendiente: !!(p.pago && p.pago.estado === 'por-verificar')
  };
}

function lista() {
  let l = [];
  try { l = orders.list() || []; } catch (_) { l = []; }
  return l.map(normalizar).sort((a, b) => (parseFecha(b.fecha) || 0) - (parseFecha(a.fecha) || 0));
}

function pedidoHTML(p, abierto) {
  const nItems = p.items.reduce((s, it) => s + it.qty, 0);
  return `
    <details class="cu-pedido"${abierto ? ' open' : ''}>
      <summary class="cu-pedido__sum">
        <span class="cu-pedido__num"><small>Pedido</small>N.º ${esc(p.numero)}</span>
        <span class="cu-pedido__fecha"><small>Fecha</small>${esc(formatFecha(p.fecha) || '—')}</span>
        <span class="cu-pedido__total"><small>Total</small>${formatBs(p.total)}</span>
        <span class="cu-estado cu-estado--${p.etapa}">${esc(p.estado)}</span>
        <span class="cu-pedido__chev" aria-hidden="true"></span>
      </summary>
      <div class="cu-pedido__det">
        <ol class="cu-etapas" aria-label="Estado del pedido">
          ${ETAPAS.map((e, i) => `<li class="${i <= p.etapa ? 'is-hecha' : ''}${i === p.etapa ? ' is-actual' : ''}"${i === p.etapa ? ' aria-current="step"' : ''}>${e}</li>`).join('')}
        </ol>
        <ul class="cu-items">
          ${p.items.map((it) => `
            <li class="cu-item">
              ${it.img ? `<img src="${esc(it.img)}" alt="" width="64" height="80" loading="lazy" decoding="async">` : '<span class="cu-item__ph"></span>'}
              <span class="cu-item__info">
                ${it.id ? `<a href="/producto?id=${encodeURIComponent(it.id)}">${esc(it.nombre)}</a>` : esc(it.nombre)}
                <small>${it.variante ? `${esc(it.variante)} · ` : ''}Cantidad: ${it.qty}</small>
              </span>
              <span class="cu-item__precio">${formatBs(it.precio * it.qty)}</span>
            </li>`).join('')}
        </ul>
        <dl class="cu-resumen">
          <div><dt>Subtotal (${nItems} ${nItems === 1 ? 'pieza' : 'piezas'})</dt><dd>${formatBs(p.subtotal)}</dd></div>
          ${p.descuento ? `<div><dt>Descuento</dt><dd>− ${formatBs(p.descuento)}</dd></div>` : ''}
          <div><dt>Envío</dt><dd>${p.envio ? formatBs(p.envio) : 'Gratis'}</dd></div>
          <div class="cu-resumen__total"><dt>Total</dt><dd>${formatBs(p.total)}</dd></div>
          ${p.metodo ? `<div><dt>Pago</dt><dd>${esc(p.metodo)}${p.pagoPendiente ? ' · por verificar' : ''}</dd></div>` : ''}
          ${p.direccion ? `<div><dt>Entrega en</dt><dd>${esc(p.direccion)}</dd></div>` : ''}
          ${p.entrega ? `<div><dt>Plazo</dt><dd>${esc(p.entrega)}</dd></div>` : ''}
        </dl>
        <div class="cu-pedido__acciones">
          <a class="btn btn--contorno btn--sm" href="${waLink(`Hola, quiero consultar por mi pedido N.º ${p.numero} (${formatBs(p.total)}).`)}" target="_blank" rel="noopener">${ICO.whatsapp} Consultar por WhatsApp</a>
          <a class="enlace" href="/ayuda#envios">Envíos y plazos</a>
          <a class="enlace" href="/ayuda#devoluciones">Devoluciones</a>
        </div>
      </div>
    </details>`;
}

function pintar() {
  const pedidos = lista();
  const nombre = pedidos.find((p) => p.nombre)?.nombre;
  $('cu-saludo').textContent = nombre ? `Hola, ${String(nombre).split(' ')[0]}` : 'Hola';
  $('cu-cuenta').textContent = pedidos.length ? `${pedidos.length} ${pedidos.length === 1 ? 'pedido' : 'pedidos'}` : '';
  $('cu-lista').innerHTML = pedidos.length
    ? pedidos.map((p, i) => pedidoHTML(p, i === 0)).join('')
    : `<div class="info-vacio">
        <span class="info-vacio__ico">${ICO.bolsa}</span>
        <h3>Todavía no tienes pedidos</h3>
        <p>Cuando compres una pieza, aquí verás su estado, el detalle y cómo contactarnos.</p>
        <div class="info-vacio__acciones">
          <a class="btn btn--primario" href="/catalogo">Explorar la tienda</a>
          <a class="enlace" href="/talleres">Conoce los talleres</a>
        </div>
      </div>`;
  contadores();
}

function contadores() {
  const nf = favs.count();
  $('cu-favs').textContent = nf ? `${nf} ${nf === 1 ? 'pieza guardada' : 'piezas guardadas'}` : 'Aún no guardas piezas';
  const nc = cart.count();
  $('cu-carrito').textContent = nc ? `${nc} ${nc === 1 ? 'pieza' : 'piezas'} · ${formatBs(cart.subtotal())}` : 'Tu carrito está vacío';
}

pintar();
favs.onChange(contadores);
cart.onChange(contadores);
window.addEventListener('storage', pintar);
