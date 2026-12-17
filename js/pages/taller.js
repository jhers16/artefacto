import { esc, qs, breadcrumbs, sello, productCard, bindCardEvents, revealOnScroll, waLink } from '/js/app.js?v=20261216b';
import { TALLERES, tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { filtrar } from '/js/data/productos.js?v=20261216b';
import { miles, pad2, coordsDe, oficioCorto, materialesTexto, ICO } from '/js/pages/editorial-util.js?v=20261216b';

const root = document.getElementById('tt-root');
const INTRO_MAT = {
  Madera: 'Lo que pasa entre el tronco y tu casa.',
  Vidrio: 'Lo que pasa entre el horno y tu mesa.',
  'Cerámica': 'Lo que pasa entre la tierra del valle y tu mesa.',
  'Madera y cuero': 'Lo que pasa entre el banco de trabajo y tu casa.',
  Piedra: 'Lo que pasa entre la cantera y tu casa.',
  Fibras: 'Lo que pasa entre el lago y tu casa.'
};
const slug = qs('id');
const t = slug ? tallerPorSlug(slug) : null;

if (!t) {
  noEncontrado();
} else {
  pintar(t);
}

function noEncontrado() {
  document.title = 'Taller no encontrado · artefacto';
  root.innerHTML = `
    <div class="contenedor">${breadcrumbs([{ label: 'Talleres', href: '/talleres' }, { label: 'No encontrado' }])}</div>
    <section class="contenedor seccion vacio-editorial">
      <p class="eyebrow">Talleres</p>
      <h1 class="titulo-serif vacio-editorial__titulo">No encontramos ese taller</h1>
      <p class="vacio-editorial__texto">${slug ? `«${esc(slug)}» no es uno de nuestros talleres.` : 'No indicaste qué taller quieres ver.'} Trabajamos con ${TALLERES.length} talleres, de Santa Cruz al Titicaca.</p>
      <div class="vacio-editorial__acciones">
        <a class="btn btn--primario" href="/talleres">Ver los ${TALLERES.length} talleres</a>
        <a class="btn btn--contorno" href="/catalogo">Ir a la tienda</a>
      </div>
      <ul class="vacio-editorial__lista">
        ${[...TALLERES].sort((a, b) => a.altitud - b.altitud).map((x) => `<li><a class="enlace" href="/taller?id=${esc(x.slug)}">${esc(x.nombre)} · ${esc(x.ciudad)}</a></li>`).join('')}
      </ul>
    </section>`;
}

function pintar(t) {
  const orden = [...TALLERES].sort((a, b) => a.altitud - b.altitud);
  const idx = orden.findIndex((x) => x.slug === t.slug);
  const total = pad2(orden.length);
  const piezas = filtrar({ taller: t.slug });
  const imgs = [t.img, ...(t.imgs || [])].filter((v, i, a) => v && a.indexOf(v) === i);
  const retrato = t.retrato || imgs[1] || t.img;
  const imgsExtra = imgs.filter((v) => v !== t.img && v !== retrato);
  const coords = t.coordenadas || t.coords || coordsDe(t.ciudad);
  const etiquetaPieza = (piezas[0] && piezas[0].pieza) || pad2(idx + 1).padStart(3, '0');
  const titulo = t.tituloHistoria || t.titulo || `${oficioCorto(t)} de ${t.ciudad}, trabajado a mano desde ${t.fundado}`;
  const historia = Array.isArray(t.historia) ? t.historia : t.historia ? [t.historia] : [];
  const urlCat = `/catalogo?taller=${encodeURIComponent(t.slug)}`;

  document.title = `${t.nombre} · Talleres · artefacto`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta) meta.setAttribute('content', `${t.nombre}, ${t.ciudad} (${miles(t.altitud)} m): ${t.oficio}. ${t.intro || ''}`.trim());

  // Materiales y oficio: usa t.galeria [{img,titulo,texto}] si existe; si no, combina materiales con fotos del taller.
  const fotosProd = piezas.map((p) => p.imgs && p.imgs[0]).filter(Boolean);
  const pool = [...imgsExtra, ...fotosProd.filter((f) => !imgsExtra.includes(f))];
  let galeria = Array.isArray(t.galeria) ? t.galeria : Array.isArray(t.procesos) ? t.procesos.map((g, i) => ({ ...g, img: g.img || pool[i] || t.img })) : [];
  if (!galeria.length) {
    const mats = (t.materiales || []).map((m) => (typeof m === 'string' ? { titulo: m } : m));
    const cant = Math.max(3, Math.min(mats.length, 3));
    galeria = Array.from({ length: cant }, (_, i) => {
      const m = mats[i] || {};
      return {
        img: m.img || pool[i % Math.max(pool.length, 1)] || t.img,
        titulo: m.titulo || m.nombre || ['El material', 'El oficio', 'El acabado'][i],
        texto: m.texto || m.desc || (i === 0 ? `Trabajado en ${t.ciudad}, a ${miles(t.altitud)} m.` : i === 1 ? t.oficio : `Cada pieza pasa por las manos de ${t.artesanos || 'varios'} artesanos del taller.`)
      };
    });
  }

  const datos = [
    ['Fundado', t.fundado ? `${t.fundado} · ${t.ciudad}` : t.ciudad],
    ['Equipo', t.equipo || (t.artesanos ? `${t.artesanos} ${t.artesanos === 1 ? 'persona' : 'personas'}` : '')],
    ['Altitud', `${miles(t.altitud)} m sobre el nivel del mar`],
    ['Materiales', materialesTexto(t)],
    ['Plazo habitual', t.plazo || '']
  ].filter(([, v]) => v);

  const msgVisita = `Hola, quiero agendar una visita al taller ${t.nombre} en ${t.ciudad}. ¿Qué días tienen disponibles?`;
  const msgPedido = `Hola, me interesa un pedido a medida con el taller ${t.nombre} (${t.ciudad}). Les cuento medidas, material y acabado:`;
  const prev = orden[(idx - 1 + orden.length) % orden.length];
  const next = orden[(idx + 1) % orden.length];

  root.innerHTML = `
    <div class="contenedor tt-migas">${breadcrumbs([{ label: 'Talleres', href: '/talleres' }, { label: t.nombre }])}</div>

    <section class="tt-hero">
      <img class="tt-hero__img" src="${esc(t.img)}" alt="${esc(t.nombre)}, ${esc(t.ciudad)}: ${esc(t.oficio)}" width="1440" height="600" fetchpriority="high">
      <span class="etiqueta-pieza tt-hero__pieza">Pieza N.º ${esc(etiquetaPieza)}</span>
      ${sello({ clase: 'tt-hero__sello' })}
      <div class="contenedor tt-hero__texto">
        <p class="tt-hero__eyebrow">Taller ${pad2(idx + 1)} / ${total} · ${esc(oficioCorto(t))}</p>
        <h1 class="titulo-serif tt-hero__titulo">${esc(t.nombre)}</h1>
        <p class="tt-hero__coords">${coords ? `${esc(coords)} · ` : ''}${miles(t.altitud)} m</p>
        ${t.intro ? `<p class="tt-hero__intro">${esc(t.intro)}</p>` : ''}
      </div>
    </section>

    <section class="contenedor seccion tt-sobre">
      <div class="tt-sobre__texto reveal">
        <p class="eyebrow">Sobre el taller</p>
        <h2 class="tt-h2">${esc(titulo)}</h2>
        ${historia.map((p) => `<p class="tt-parrafo">${esc(p)}</p>`).join('')}
        <dl class="tt-datos">
          ${datos.map(([k, v]) => `<div><dt>${k}</dt><dd>${esc(v)}</dd></div>`).join('')}
        </dl>
        ${t.cita ? `<blockquote class="tt-cita"><p class="titulo-serif">«${esc(String(t.cita).replace(/^[«"]|[»"]$/g, ''))}»</p>${t.autor ? `<footer>— ${esc(t.autor)}</footer>` : ''}</blockquote>` : ''}
      </div>
      <figure class="tt-sobre__foto reveal">
        <img src="${esc(retrato)}" alt="${esc(t.retratoAlt || (t.autor ? `${t.autor} en ${t.nombre}` : `Interior del taller ${t.nombre}`))}" width="596" height="760" loading="lazy" decoding="async">
        <figcaption>${esc(t.retratoPie || t.pie || (t.autor ? `${t.autor}, en el taller ${t.nombre}.` : `El taller ${t.nombre}, en ${t.ciudad}.`))}</figcaption>
      </figure>
    </section>

    <section class="banda tt-materiales" aria-labelledby="tt-mat-titulo">
      <div class="contenedor">
        <h2 class="titulo-serif tt-h2-serif" id="tt-mat-titulo">Materiales y oficio</h2>
        <p class="tt-sub">${esc(t.materialesIntro || INTRO_MAT[t.oficioCorto] || `Lo que pasa entre el taller y tu casa.`)}</p>
        <div class="tt-galeria">
          ${galeria.slice(0, 3).map((g) => `
            <figure class="tt-galeria__item reveal">
              <img src="${esc(g.img)}" alt="${esc(g.titulo)}" width="832" height="560" loading="lazy" decoding="async">
              <figcaption><strong>${esc(g.titulo)}</strong>${g.texto ? `<span>${esc(g.texto)}</span>` : ''}</figcaption>
            </figure>`).join('')}
        </div>
      </div>
    </section>

    <section class="contenedor seccion tt-piezas" aria-labelledby="tt-piezas-titulo">
      <div class="tt-cab">
        <div>
          <h2 class="tt-h2 tt-h2--sec" id="tt-piezas-titulo">Sus piezas</h2>
          <p class="tt-sub">En la tienda, con envío a todo Bolivia.</p>
        </div>
        <a class="enlace" href="${urlCat}">Ver las ${piezas.length} piezas</a>
      </div>
      <div class="grilla-productos">
        ${piezas.slice(0, 4).map((p) => productCard(p)).join('') || `<p class="tt-sub">Pronto sumaremos piezas de este taller. <a class="enlace" href="/catalogo">Ver toda la tienda</a></p>`}
      </div>
    </section>

    <section class="contenedor tt-contacto">
      <article class="tt-caja reveal">
        <p class="eyebrow">Visita el taller</p>
        <h2 class="titulo-serif tt-caja__titulo">De visita en ${esc(t.ciudad)}</h2>
        <p>${esc(t.visita || 'Abrimos el taller con cita, de martes a sábado. Ves los materiales, los procesos y las piezas en curso.')}</p>
        <div class="tt-caja__acciones">
          <a class="btn btn--contorno" href="${waLink(msgVisita)}" target="_blank" rel="noopener">Agendar una visita ${ICO.reloj}</a>
          <span class="tt-caja__lugar">${ICO.pin}${esc(t.direccion || t.barrio || t.ciudad)}</span>
        </div>
        <p class="tt-caja__nota">¿Estás en Santa Cruz? Mira y toca muestras de los seis talleres en el <a class="enlace" href="/showroom">showroom de Equipetrol</a>.</p>
      </article>
      <article class="tt-caja reveal">
        <p class="eyebrow">Pedidos a medida</p>
        <h2 class="titulo-serif tt-caja__titulo">Una pieza hecha para tu espacio</h2>
        <p>Cuéntanos medidas, material y acabado. En 5 días hábiles recibes un boceto y un presupuesto.</p>
        <div class="tt-caja__acciones">
          <a class="btn btn--primario" href="/asesoria?taller=${encodeURIComponent(t.slug)}">Solicitar pedido a medida ${ICO.flecha}</a>
          <a class="enlace" href="${waLink(msgPedido)}" target="_blank" rel="noopener">Escribir por WhatsApp</a>
        </div>
      </article>
    </section>

    <nav class="contenedor tt-vecinos" aria-label="Otros talleres">
      <a href="/taller?id=${esc(prev.slug)}" class="tt-vecinos__link">${ICO.flechaIzq}<span><small>Taller anterior</small>${esc(prev.nombre)} · ${esc(prev.ciudad)}</span></a>
      <a href="/talleres" class="enlace">Todos los talleres</a>
      <a href="/taller?id=${esc(next.slug)}" class="tt-vecinos__link tt-vecinos__link--next"><span><small>Siguiente taller</small>${esc(next.nombre)} · ${esc(next.ciudad)}</span>${ICO.flecha}</a>
    </nav>`;

  bindCardEvents(root);
  revealOnScroll(root);
}

