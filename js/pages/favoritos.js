import { esc, breadcrumbs, favs, cart, addToCart, productCard, bindCardEvents, toast, waLink, formatBs } from '/js/app.js?v=20261216b';
import { porId, PRODUCTOS, MAS_VENDIDOS } from '/js/data/productos.js?v=20261216b';
import { ICO } from '/js/pages/editorial-util.js?v=20261216b';

const $ = (id) => document.getElementById(id);
$('fv-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Favoritos' }]);

const productos = () => (favs.list() || [])
  .map((x) => (typeof x === 'string' ? porId(x) : x && x.id ? porId(x.id) || x : null))
  .filter(Boolean);

function sugerencias() {
  return (MAS_VENDIDOS && MAS_VENDIDOS.length >= 4 ? MAS_VENDIDOS : PRODUCTOS).slice(0, 4);
}

function pintar() {
  const lista = productos();
  const n = lista.length;
  $('fv-cuenta').textContent = n
    ? `${n} ${n === 1 ? 'pieza guardada' : 'piezas guardadas'} · ${formatBs(lista.reduce((s, p) => s + (p.precio || 0), 0))} en total`
    : 'Guarda las piezas que te gustan con el corazón y vuelve a verlas aquí.';

  $('fv-acciones').innerHTML = n ? `
    <button type="button" class="btn btn--primario" data-accion="todo">${ICO.bolsa} Agregar todo al carrito</button>
    <a class="btn btn--contorno" href="${waLink(`Hola, estas son las piezas que me gustaron en artefacto:\n${lista.map((p) => `· ${p.nombre} (${formatBs(p.precio)}) ${location.origin}/producto?id=${p.id}`).join('\n')}`)}" target="_blank" rel="noopener">${ICO.whatsapp} Compartir lista</a>` : '';

  $('fv-lista').innerHTML = n
    ? `<div class="grilla-productos fv-grid">
        ${lista.map((p) => `
          <div class="fv-item" data-id="${esc(p.id)}">
            ${productCard(p)}
            <div class="fv-item__acciones">
              <button type="button" class="btn btn--primario btn--sm" data-accion="agregar" data-id="${esc(p.id)}">Agregar al carrito</button>
              <button type="button" class="fv-quitar" data-accion="quitar" data-id="${esc(p.id)}" aria-label="Quitar ${esc(p.nombre)} de favoritos">Quitar</button>
            </div>
          </div>`).join('')}
      </div>`
    : `<div class="info-vacio">
        <span class="info-vacio__ico">${ICO.corazon}</span>
        <h2>Aún no tienes favoritos</h2>
        <p>Toca el corazón de cualquier pieza para guardarla. Se quedan en este navegador, sin necesidad de cuenta.</p>
        <div class="info-vacio__acciones">
          <a class="btn btn--primario" href="/catalogo">Explorar la tienda</a>
          <a class="enlace" href="/catalogo?novedades=1">Ver novedades</a>
        </div>
      </div>
      <section class="fv-sugerencias" aria-labelledby="fv-sug-titulo">
        <h2 class="info-h2-sans" id="fv-sug-titulo">Las más elegidas</h2>
        <div class="grilla-productos">${sugerencias().map((p) => productCard(p)).join('')}</div>
      </section>`;
  bindCardEvents($('fv-lista'));
}

document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-accion]');
  if (!b || !b.closest('.fv')) return;
  const accion = b.dataset.accion;
  if (accion === 'agregar') {
    addToCart(b.dataset.id);
  } else if (accion === 'quitar') {
    const id = b.dataset.id;
    const p = porId(id);
    const items = [...document.querySelectorAll('.fv-item')];
    const i = items.findIndex((el) => el.dataset.id === id);
    favs.toggle(id);
    // El foco no se pierde al repintar: va al «Quitar» de la pieza siguiente o al título
    const resto = [...document.querySelectorAll('.fv-item [data-accion="quitar"]')];
    const sig = resto[Math.min(i, resto.length - 1)];
    const h1 = document.querySelector('.fv h1');
    if (sig) sig.focus();
    else if (h1) { h1.setAttribute('tabindex', '-1'); h1.focus(); }
    toast(`${p ? p.nombre : 'La pieza'} salió de tus favoritos.`, { accion: 'Deshacer', onAccion: () => { if (!favs.has(id)) favs.toggle(id); } });
  } else if (accion === 'todo') {
    // agrega todas y abre el mini carrito una sola vez (con la última)
    const lista = productos();
    lista.slice(0, -1).forEach((p) => cart.add(p.id));
    if (lista.length) addToCart(lista[lista.length - 1].id);
  }
});

pintar();
favs.onChange(pintar);
window.addEventListener('storage', pintar);
