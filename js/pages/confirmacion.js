// /confirmacion — D10 (escritorio) y M10 (móvil). Lee el último pedido guardado.
import { orders, perfil, formatBs, esc, waLink, toast, sello } from '/js/app.js?v=20261216b';
import { tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { porId } from '/js/data/productos.js?v=20261216b';
import { ico, usd } from '/js/pages/checkout.js?v=20261216b';

const main = document.getElementById('main');
const pedido = orders.last?.() || null;


/* ------------------------------------------------------------------ */

const fmtLargo = (d) => d.toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' });
const fmtCorto = (d) => d.toLocaleDateString('es-BO', { day: 'numeric', month: 'short' }).replace('.', '');
const fmtHora = (d) => d.toLocaleTimeString('es-BO', { hour: '2-digit', minute: '2-digit', hour12: false });
const masDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const mismoDia = (a, b) => a.toDateString() === b.toDateString();

function rangoFechas(a, b) {
  const mes = (d) => d.toLocaleDateString('es-BO', { month: 'long' });
  if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return `${a.getDate()} al ${b.getDate()} de ${mes(b)} de ${b.getFullYear()}`;
  return `${a.getDate()} de ${mes(a)} al ${b.getDate()} de ${mes(b)} de ${b.getFullYear()}`;
}
function rangoCorto(a, b) {
  if (a.getMonth() === b.getMonth()) return `${a.getDate()} al ${b.getDate()} ${fmtCorto(b).split(' ').slice(1).join(' ')}`;
  return `${fmtCorto(a)} al ${fmtCorto(b)}`;
}

function pintar(p) {
  const fecha = new Date(p.fecha || Date.now());
  const hoy = new Date();
  const nombre = (p.cliente?.nombre || '').trim().split(/\s+/)[0] || '';
  const lineas = p.lineas || [];
  const ent = p.entrega || {};
  const pagado = p.pago?.estado !== 'por-verificar';
  const fab = Number(ent.fabricacionDias) || 0;
  const [tmin, tmax] = ent.transito || [2, 4];
  const salida = masDias(fecha, Math.max(1, fab));
  const llegaA = masDias(salida, tmin), llegaB = masDias(salida, tmax);
  const exterior = ent.metodo === 'exterior', showroom = ent.metodo === 'showroom';

  const etapas = [
    { t: pagado ? 'Confirmado' : 'Reservado', d: `${mismoDia(fecha, hoy) ? 'Hoy, ' : ''}${fmtCorto(fecha)} · ${fmtHora(fecha)}`, s: 'hecho', extra: pagado ? `Pagado con ${p.pago?.etiqueta || ''}` : 'Pago por verificar (hasta 24 h hábiles)' },
    { t: 'En el taller', d: fab ? `Desde el ${fmtCorto(masDias(fecha, 1))}` : 'Embalaje a mano', s: 'actual' },
    { t: showroom ? 'Listo para retirar' : 'En camino', d: exterior ? 'Según la cotización' : `Aprox. ${fmtCorto(salida)}`, s: '' },
    { t: showroom ? 'Retirado' : 'Entregado', d: exterior ? 'Te confirmamos la fecha' : rangoCorto(llegaA, llegaB), s: '' }
  ];

  const enStock = lineas.filter(l => l.estado !== 'bajo-pedido');
  const bajo = lineas.filter(l => l.estado === 'bajo-pedido');
  let notaEstado = 'Te avisamos por WhatsApp y correo en cada paso.';
  if (bajo.length && enStock.length && ent.modalidad === 'dos' && !showroom && !exterior) {
    const a = masDias(fecha, 1 + tmin), b = masDias(fecha, 1 + tmax);
    notaEstado = `${enStock.map(l => l.nombre).join(' y ')} ${enStock.length > 1 ? 'están' : 'está'} en stock y ${enStock.length > 1 ? 'llegan' : 'llega'} antes, del ${rangoCorto(a, b)}. Te avisamos en cada paso.`;
  } else if (bajo.length && enStock.length) {
    notaEstado = 'Tus piezas viajan juntas cuando estén listas las hechas a pedido. Te avisamos en cada paso.';
  }

  const entregaTxt = showroom
    ? `${p.cliente?.nombre} · Retiro en showroom: ${ent.calle}`
    : [p.cliente?.nombre, [ent.calle, ent.zona, ent.ciudad].filter(Boolean).join(', ')].filter(Boolean).join(' · ');
  const envioTxt = showroom ? 'Retiro en showroom · Gratis. Te avisamos cuando esté lista.'
    : exterior ? 'Envío al exterior · Te enviamos la cotización del flete en 24 h hábiles.'
    : `A domicilio · ${p.envioEtiqueta}.${bajo.length && enStock.length ? (ent.modalidad === 'dos' ? ' En dos envíos.' : ' Las piezas bajo pedido viajan juntas.') : ''}`;
  const pagoTxt = pagado ? `${p.pago?.etiqueta} · Pagado el ${fmtCorto(fecha)}, ${fmtHora(fecha)}` : `${p.pago?.etiqueta} · Por verificar (hasta 24 h hábiles)`;

  // Taller principal: el de la pieza de mayor importe.
  const principal = [...lineas].sort((a, b) => (b.total || 0) - (a.total || 0))[0];
  const slugs = [...new Set(lineas.map(l => l.taller).filter(Boolean))];
  const talleres = slugs.map(s => tallerPorSlug(s)).filter(Boolean);
  const tp = tallerPorSlug(principal?.taller) || talleres[0];
  const otros = talleres.filter(x => x !== tp);

  const waTexto = `Hola, tengo una consulta sobre mi pedido ${p.numero}.`;

  main.innerHTML = `
  <section class="cf-hero contenedor" aria-labelledby="cf-titulo">
    <span class="cf-hero__check" aria-hidden="true">${ico('check', 36)}</span>
    <h1 class="cf-titulo" id="cf-titulo" tabindex="-1">¡Gracias${nombre ? `, ${esc(nombre)}` : ''}! ${pagado ? 'Recibimos tu pedido' : 'Reservamos tu pedido'}</h1>
    <p class="cf-meta">Pedido <strong>${esc(p.numero)}</strong> · ${esc(fmtLargo(fecha))} · ${pagado ? 'Pagado con' : 'Pago por'} ${esc(p.pago?.etiqueta || '')}</p>
    <p class="cf-aviso">${ico('check', 14)} <span>Te enviaremos la confirmación a ${esc(p.cliente?.correo || 'tu correo')} y un aviso por WhatsApp</span></p>
    <p class="cf-demo">${ico('info', 14)} Pedido de demostración: no se realizó ningún cobro.</p>
    <div class="cf-hero__acciones">
      <a class="btn btn--primario" href="#estado">Seguir el pedido ${ico('truck', 18)}</a>
      <a class="btn btn--contorno" href="/catalogo">Seguir comprando</a>
    </div>
  </section>

  <section class="contenedor" aria-labelledby="estado-t">
    <div class="cf-estado" id="estado">
      <div class="cf-estado__cab">
        <h2 class="cf-h2" id="estado-t">Estado de tu pedido</h2>
        <p class="cf-estado__fecha">${exterior ? 'Entrega: según la cotización del flete' : `${showroom ? 'Listo para retirar' : 'Entrega estimada'}: ${esc(rangoFechas(llegaA, llegaB))}`}</p>
      </div>
      <ol class="cf-etapas">
        ${etapas.map((e, i) => `<li class="cf-etapa ${e.s ? 'is-' + e.s : ''}" ${e.s === 'actual' ? 'aria-current="step"' : ''}>
          <span class="cf-etapa__punto" aria-hidden="true">${e.s === 'hecho' ? ico('check', 12) : ''}</span>
          <strong>${esc(e.t)}</strong>
          <span class="cf-etapa__d">${esc(e.d)}</span>
          ${e.extra ? `<span class="cf-etapa__d">${esc(e.extra)}</span>` : ''}
          <span class="sr-only">${e.s === 'hecho' ? '(completado)' : e.s === 'actual' ? '(etapa actual)' : '(pendiente)'}</span>
        </li>`).join('')}
      </ol>
      <p class="cf-estado__nota">${ico('info', 14)} ${esc(notaEstado)}</p>
    </div>
  </section>

  <section class="contenedor cf-detalle">
    <div class="cf-piezas" aria-labelledby="piezas-t">
      <h2 class="cf-h2" id="piezas-t">Tus piezas</h2>
      <ul class="cf-lineas">${lineas.map(l => {
        const url = `/producto?id=${encodeURIComponent(l.id)}`;
        return `<li class="cf-linea">
          <a class="cf-linea__foto" href="${url}" tabindex="-1" aria-hidden="true"><img src="${esc(l.img)}" alt="" width="104" height="104" loading="lazy" decoding="async"></a>
          <div class="cf-linea__info">
            <h3><a href="${url}">${esc(l.nombre)}</a></h3>
            <p class="cf-linea__var">${esc([l.variante, l.tallerNombre].filter(Boolean).join(' · '))}<span class="cf-solo-movil"> · Cant. ${l.qty}</span></p>
            <p class="cf-linea__origen">${ico('pin', 13)} ${esc(l.hechoEn || '')}</p>
            <p class="cf-linea__plazo">${ico(l.estado === 'bajo-pedido' ? 'clock' : 'truck', 14)} ${esc(l.plazo || '')}</p>
          </div>
          <div class="cf-linea__total"><strong>${formatBs(l.total)}</strong><span>Cant. ${l.qty}</span></div>
        </li>`;
      }).join('')}</ul>
    </div>
    <div class="cf-entrega" aria-labelledby="entrega-t">
      <h2 class="cf-h2" id="entrega-t">Entrega y pago</h2>
      <dl class="cf-dl">
        <div><dt>${showroom ? 'Retira' : 'Entrega en'}</dt><dd>${esc(entregaTxt)}</dd></div>
        <div><dt>Envío</dt><dd>${esc(envioTxt)}</dd></div>
        <div><dt>Pago</dt><dd>${esc(pagoTxt)}</dd></div>
        <div><dt>Comprobante</dt><dd>${p.factura?.nit ? `Factura a NIT/CI ${esc(p.factura.nit)}` : 'Factura a consumidor final (sin NIT)'} · se envía a tu correo</dd></div>
        ${p.regalo ? `<div><dt>Regalo</dt><dd>Sin precios en el paquete${p.regalo.nota ? ` · «${esc(p.regalo.nota)}»` : ''}</dd></div>` : ''}
      </dl>
      <dl class="cf-totales">
        <div><dt>Subtotal</dt><dd>${formatBs(p.subtotal)}</dd></div>
        ${p.descuento ? `<div><dt>Descuento ${esc(p.cupon || '')}</dt><dd>− ${formatBs(p.descuento)}</dd></div>` : ''}
        <div><dt>Envío</dt><dd>${esc(p.envioEtiqueta)}</dd></div>
        <div class="cf-totales__total"><dt>${pagado ? 'Total pagado' : 'Total a pagar'}</dt><dd><strong>${formatBs(p.total)}</strong><span>≈ USD ${usd(p.total)}</span></dd></div>
      </dl>
    </div>
  </section>

  ${tp ? tallerHTML(tp, principal, lineas, otros) : ''}

  <section class="contenedor cf-ayuda" aria-label="Ayuda y cuenta">
    <div class="cf-ayuda__card">
      <span class="cf-ayuda__ico">${ico('chat', 22)}</span>
      <div>
        <h2 class="cf-h3">¿Dudas con tu pedido?</h2>
        <p>Escríbenos por WhatsApp y cita tu número <span class="cf-nowrap">${esc(p.numero)}</span>. Respondemos de lunes a sábado, de 9 a 19 h. También puedes revisar <a class="enlace-sub" href="/ayuda#envios">envíos y plazos</a>.</p>
        <a class="btn btn--contorno btn--sm" href="${waLink(waTexto)}" target="_blank" rel="noopener">Escribir por WhatsApp ${ico('chat', 16)}</a>
      </div>
    </div>
    <div class="cf-ayuda__card">
      <span class="cf-ayuda__ico">${ico('user', 22)}</span>
      <div>
        <h2 class="cf-h3">Tu pedido queda en Mi cuenta</h2>
        <p>${perfil.get() ? 'Lo guardamos junto a tus datos, en este dispositivo. Desde ahí ves en qué etapa está.' : 'Compraste sin registrarte: el pedido queda guardado en este dispositivo y puedes seguirlo con su número.'}</p>
        <a class="btn btn--contorno btn--sm" href="/cuenta">Ver mis pedidos</a>
      </div>
    </div>
  </section>`;

  main.querySelector('a[href="#estado"]').addEventListener('click', (e) => {
    e.preventDefault();
    const el = document.getElementById('estado');
    el.setAttribute('tabindex', '-1');
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.focus({ preventScroll: true });
  });

  if (sessionStorage.getItem('artefacto.confirmado') !== p.numero) {
    sessionStorage.setItem('artefacto.confirmado', p.numero);
    toast(`Pedido ${p.numero} confirmado.`);
  }
}

function tallerHTML(t, principal, lineas, otros) {
  const prod = porId?.(principal?.id);
  const imgs = (t.imgs || []).filter(Boolean);
  const hero = t.img || imgs[0] || principal?.img;
  const thumbs = imgs.filter(x => x !== hero).slice(0, 3);
  const plural = lineas.length > 1;
  const pieza = principal?.pieza || prod?.pieza || '';
  const cita = t.cita || '';
  return `<section class="cf-taller banda" aria-labelledby="cf-taller-t">
    <div class="contenedor cf-taller__grid">
      <figure class="cf-taller__foto">
        <img src="${esc(hero)}" alt="${esc(`Taller ${t.nombre} en ${t.ciudad}`)}" width="640" height="440" loading="lazy" decoding="async">
        ${pieza ? `<span class="etiqueta-pieza">Pieza N.º ${esc(pieza)}</span>` : ''}
        ${sello({ clase: 'cf-taller__sello' })}
      </figure>
      <div class="cf-taller__txt">
        <p class="eyebrow">${plural ? 'Tus piezas las hacen' : 'Tu pieza la hacen'}</p>
        <h2 class="titulo-serif cf-taller__nombre" id="cf-taller-t">${esc(t.nombre)}</h2>
        <p class="cf-taller__meta">${esc([t.ciudad, t.altitud ? `${Number(t.altitud).toLocaleString('es-BO')} m` : '', t.oficio].filter(Boolean).join(' · '))}</p>
        <p class="cf-taller__origen">${ico('pin', 13)} ${esc(principal?.hechoEn || '')}${principal ? ` · ${esc(principal.nombre)}` : ''}</p>
        ${cita ? `<blockquote class="cf-taller__cita titulo-serif">«${esc(cita.replace(/^[«"]|[»"]$/g, ''))}»</blockquote>${t.autor ? `<p class="cf-taller__autor">— ${esc(t.autor)}, ${esc(t.nombre)}</p>` : ''}` : ''}
        ${thumbs.length ? `<ul class="cf-taller__thumbs">${thumbs.map(src => `<li><img src="${esc(src)}" alt="" width="140" height="96" loading="lazy" decoding="async"></li>`).join('')}</ul>` : ''}
        <p class="cf-taller__nota">Te enviaremos fotos de tus piezas en el taller por WhatsApp.</p>
        <a class="enlace" href="/taller?id=${encodeURIComponent(t.slug)}">Conoce el taller</a>
        ${otros.length ? `<div class="cf-taller__otros"><p>También trabajan en tu pedido:</p><ul class="cf-taller__lista">${otros.map(o => `<li><a href="/taller?id=${encodeURIComponent(o.slug)}">${o.img ? `<img src="${esc(o.img)}" alt="" width="48" height="48" loading="lazy" decoding="async">` : ''}<span><strong>${esc(o.nombre)}</strong><span>${esc([o.ciudad, o.oficio].filter(Boolean).join(' · '))}</span></span>${ico('arrow', 16)}</a></li>`).join('')}</ul></div>` : ''}
      </div>
    </div>
  </section>`;
}

function sinPedido() {
  main.innerHTML = `<section class="contenedor flujo-vacio" aria-labelledby="cf-vacio">
    <span class="flujo-vacio__ico">${ico('bag', 28)}</span>
    <h1 class="h2" id="cf-vacio">Todavía no hay un pedido para mostrar</h1>
    <p>Cuando completes una compra, aquí verás su número, el estado y los talleres que la preparan.</p>
    <div class="flujo-vacio__acciones">
      <a class="btn btn--primario" href="/catalogo">Explorar el catálogo ${ico('arrow', 16)}</a>
      <a class="btn btn--contorno" href="/carrito">Ver el carrito</a>
      <a class="btn btn--contorno" href="/cuenta">Mi cuenta</a>
    </div>
    <p class="cf-vacio__ayuda">¿Pagaste y no ves tu pedido? <a class="enlace-sub" href="/ayuda#contacto">Escríbenos</a> y lo revisamos.</p>
  </section>`;
}

// Inicio (al final, tras declarar todas las constantes del módulo)
if (!pedido || !pedido.numero) sinPedido();
else pintar(pedido);
