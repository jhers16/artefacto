import { esc, qs, breadcrumbs, productCard, bindCardEvents, revealOnScroll, toast, waLink } from '/js/app.js?v=20261216b';
import { ARTICULOS, articuloPorSlug } from '/js/data/diario.js?v=20261216b';
import { tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { porId } from '/js/data/productos.js?v=20261216b';
import { formatFecha, parseFecha, slugify, lectura, miles, copiar, tarjetaArticulo, urlArt, ICO } from '/js/pages/editorial-util.js?v=20261216b';

const root = document.getElementById('ar-root');
const slug = qs('id');
const a = slug ? articuloPorSlug(slug) : null;

if (!a) noEncontrado(); else pintar(a);

function noEncontrado() {
  document.title = 'Artículo no encontrado · Diario · artefacto';
  const recientes = [...ARTICULOS].sort((x, y) => (parseFecha(y.fecha) || 0) - (parseFecha(x.fecha) || 0)).slice(0, 3);
  root.innerHTML = `
    <div class="contenedor">${breadcrumbs([{ label: 'Diario', href: '/diario' }, { label: 'No encontrado' }])}</div>
    <section class="contenedor seccion vacio-editorial">
      <p class="eyebrow">Diario</p>
      <h1 class="titulo-serif vacio-editorial__titulo">No encontramos esa historia</h1>
      <p class="vacio-editorial__texto">Puede que el enlace esté incompleto o que el artículo ya no exista. Estas son las más recientes:</p>
      <div class="vacio-editorial__acciones"><a class="btn btn--primario" href="/diario">Ir al diario</a></div>
    </section>
    <section class="contenedor seccion--sm ar-relacionados"><div class="dr-grid">${recientes.map((x) => tarjetaArticulo(x)).join('')}</div></section>`;
  revealOnScroll(root);
}

/** Agrupa bloques de imagen consecutivos para mostrarlos en pareja. */
function agrupar(cuerpo) {
  const out = [];
  for (const b of cuerpo || []) {
    const prev = out[out.length - 1];
    if (b.t === 'img' && prev && prev.t === 'imgs' && prev.items.length < 2) prev.items.push(b);
    else if (b.t === 'img') out.push({ t: 'imgs', items: [b] });
    else out.push(b);
  }
  return out;
}

function bloque(b, a, t) {
  const txt = b.x ?? b.texto ?? '';
  switch (b.t) {
    case 'h2': return `<h2 class="ar-cuerpo__h2">${esc(txt)}</h2>`;
    case 'h3': return `<h3 class="ar-cuerpo__h3">${esc(txt)}</h3>`;
    case 'cita': {
      const autor = b.autor || b.de || b.pie || (t && t.cita && slugify(t.cita) === slugify(String(txt).replace(/[«»"]/g, '')) ? t.autor : '');
      const limpio = String(txt).replace(/^[«"]|[»"]$/g, '');
      return `<blockquote class="ar-cita"><p class="titulo-serif">«${esc(limpio)}»</p>${autor ? `<footer>— ${esc(autor)}</footer>` : ''}</blockquote>`;
    }
    case 'imgs': return `
      <div class="ar-imgs ar-imgs--${b.items.length}">
        ${b.items.map((i) => `<figure><img src="${esc(i.src || i.img)}" alt="${esc(i.alt || i.pie || '')}" width="856" height="${b.items.length > 1 ? 1080 : 600}" loading="lazy" decoding="async">${i.pie ? `<figcaption>${esc(i.pie)}</figcaption>` : ''}</figure>`).join('')}
      </div>`;
    case 'lista': return `<ul class="ar-cuerpo__lista">${(b.items || []).map((i) => `<li>${esc(i)}</li>`).join('')}</ul>`;
    default: return `<p>${esc(txt)}</p>`;
  }
}

function pintar(a) {
  const t = a.taller ? tallerPorSlug(a.taller) : null;
  const productos = (a.productos || []).map((id) => (typeof id === 'string' ? porId(id) : id)).filter(Boolean);
  // Si las piezas vienen de varios talleres, el bloque no se atribuye a uno solo.
  const talleresPiezas = [...new Set(productos.map((p) => p.taller).filter(Boolean))].map((s) => tallerPorSlug(s)).filter(Boolean);
  const tPiezas = t && talleresPiezas.every((x) => x.slug === t.slug) ? t : null;
  const listaY = (xs) => (xs.length > 1 ? `${xs.slice(0, -1).join(', ')} y ${xs[xs.length - 1]}` : xs[0] || '');
  const temas = a.temas && a.temas.length ? a.temas : [a.categoria, t && t.nombre, t && t.ciudad].filter(Boolean);
  const url = location.origin + urlArt(a);
  const catSlug = slugify(a.categoria || '');

  document.title = `${a.titulo} · Diario · artefacto`;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && a.resumen) meta.setAttribute('content', a.resumen);

  // Relacionados: mismo taller, luego misma categoría, luego el resto por fecha
  const otros = ARTICULOS.filter((x) => x.slug !== a.slug)
    .map((x) => ({ x, p: (x.taller && x.taller === a.taller ? 2 : 0) + (x.categoria === a.categoria ? 1 : 0), f: parseFecha(x.fecha) || 0 }))
    .sort((m, n) => n.p - m.p || n.f - m.f)
    .slice(0, 3).map((o) => o.x);

  const avatar = a.autorImg || (t && (t.imgSm || t.img)) || a.img;
  const fotoPie = a.imgPie || a.pie || '';

  root.innerHTML = `
    <div class="contenedor">${breadcrumbs([{ label: 'Diario', href: '/diario' }, { label: a.categoria || 'Artículo', href: catSlug ? `/diario?cat=${catSlug}` : '/diario' }])}</div>

    <header class="contenedor ar-cab">
      <p class="eyebrow">${esc(a.categoria || '')}</p>
      <h1 class="titulo-serif ar-titulo">${esc(a.titulo)}</h1>
      ${a.resumen ? `<p class="ar-bajada">${esc(a.resumen)}</p>` : ''}
      <div class="ar-autor">
        <img src="${esc(avatar)}" alt="" width="40" height="40" decoding="async">
        <div>
          <p class="ar-autor__nombre">Por ${esc(a.autor || 'Redacción artefacto')}</p>
          <p class="ar-autor__meta"><time datetime="${esc(a.fecha || '')}">${esc(formatFecha(a.fecha, true))}</time>${a.lectura ? ` · ${esc(lectura(a.lectura))}` : ''}</p>
        </div>
      </div>
    </header>

    <figure class="contenedor ar-hero">
      <img src="${esc(a.img)}" alt="${esc(a.imgAlt || a.titulo)}" width="1312" height="640" fetchpriority="high">
      ${fotoPie ? `<figcaption>${esc(fotoPie)}</figcaption>` : ''}
    </figure>

    <article class="contenedor ar-cuerpo">
      ${agrupar(a.cuerpo).map((b) => bloque(b, a, t)).join('')}
      <footer class="ar-pie">
        <div class="ar-pie__fila">
          <span class="ar-pie__label">Temas</span>
          ${temas.map((x) => `<a class="chip chip--sm" href="/buscar?q=${encodeURIComponent(x)}">${esc(x)}</a>`).join('')}
        </div>
        <div class="ar-pie__fila">
          <span class="ar-pie__label">Compartir</span>
          <a class="chip chip--sm" href="${waLink(`${a.titulo} — ${url}`)}" target="_blank" rel="noopener">${ICO.whatsapp} WhatsApp</a>
          <button type="button" class="chip chip--sm" id="ar-copiar">${ICO.compartir} Copiar enlace</button>
        </div>
      </footer>
    </article>

    ${productos.length ? `
    <section class="banda ar-piezas${tPiezas ? ' ar-piezas--un-taller' : ''}" aria-labelledby="ar-piezas-titulo">
      <div class="contenedor ar-piezas__grid">
        <div class="ar-piezas__intro reveal">
          <p class="eyebrow">Piezas de esta historia</p>
          <h2 class="titulo-serif ar-piezas__titulo" id="ar-piezas-titulo">${esc(a.piezasTitulo || (tPiezas ? `${tPiezas.verbo ? tPiezas.verbo.replace(/o$/, 'as') : 'Hechas'} por ${/^(Colectivo|Taller|Estudio)/.test(tPiezas.nombre) ? 'el ' : ''}${tPiezas.nombre}` : 'Para llevar a casa'))}</h2>
          ${tPiezas ? `<p class="ar-piezas__meta">${ICO.pin}${esc(tPiezas.ciudad)} · ${miles(tPiezas.altitud)} m</p>
          <p class="ar-piezas__texto">${esc(tPiezas.intro || tPiezas.oficio)}</p>
          <a class="enlace" href="/taller?id=${esc(tPiezas.slug)}">Conoce el taller</a>` : talleresPiezas.length ? `<p class="ar-piezas__texto">${esc(`De ${listaY(talleresPiezas.map((x) => (/^(Colectivo|Taller|Estudio)/.test(x.nombre) ? 'el ' : '') + x.nombre))}.`.replace(/^De el /, 'Del '))}</p>
          <a class="enlace" href="/talleres">Conoce los talleres</a>` : `<a class="enlace" href="/catalogo">Ver la tienda</a>`}
        </div>
        <div class="ar-piezas__cards ar-piezas__cards--${Math.min(productos.length, 3)}">
          ${productos.slice(0, 4).map((p) => productCard(p, { agregar: true })).join('')}
        </div>
      </div>
    </section>` : ''}

    <section class="contenedor seccion ar-relacionados" aria-labelledby="ar-rel-titulo">
      <div class="tt-cab">
        <h2 class="dr-h2" id="ar-rel-titulo">Sigue leyendo</h2>
        <a class="enlace" href="/diario">Ir al diario</a>
      </div>
      <div class="dr-grid">${otros.map((x) => tarjetaArticulo(x)).join('')}</div>
    </section>`;

  document.getElementById('ar-copiar').addEventListener('click', async () => {
    const ok = await copiar(url);
    toast(ok ? 'Enlace copiado. Ya puedes pegarlo donde quieras.' : 'No pudimos copiar el enlace; cópialo desde la barra de direcciones.');
  });

  bindCardEvents(root);
  revealOnScroll(root);
}
