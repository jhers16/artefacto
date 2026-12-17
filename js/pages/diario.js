import { esc, qs, toast, revealOnScroll } from '/js/app.js?v=20261216b';
import { ARTICULOS } from '/js/data/diario.js?v=20261216b';
import { tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { formatFecha, parseFecha, slugify, lectura, EMAIL_RE, tarjetaArticulo, urlArt } from '/js/pages/editorial-util.js?v=20261216b';

const POR_PAGINA = 6;
const ORDEN_CATS = ['Talleres', 'Materiales', 'Ambientes', 'Cuidado'];

const articulos = [...ARTICULOS].sort((a, b) => (parseFecha(b.fecha) || 0) - (parseFecha(a.fecha) || 0));
const destacado = articulos.find((a) => a.destacado) || articulos.find((a) => a.slug === 'totora-del-lago-a-tu-sala') || articulos[0];

// Categorías presentes en los datos, en el orden del Figma y luego el resto
const presentes = [...new Set(articulos.map((a) => a.categoria).filter(Boolean))];
const categorias = [...ORDEN_CATS.filter((c) => presentes.includes(c)), ...presentes.filter((c) => !ORDEN_CATS.includes(c))];

let filtro = null;           // slug de categoría o null (todos)
let visibles = POR_PAGINA;

const $ = (id) => document.getElementById(id);

// ---------- Cabecera ----------
$('dr-cuenta').textContent = `${articulos.length} ${articulos.length === 1 ? 'artículo' : 'artículos'} · uno nuevo cada semana`;

// ---------- Filtros ----------
function pintarFiltros() {
  const chips = [{ slug: null, nombre: 'Todos' }, ...categorias.map((c) => ({ slug: slugify(c), nombre: c }))];
  $('dr-filtros').innerHTML = chips.map((c) => {
    const activo = (c.slug || null) === filtro;
    const n = c.slug ? articulos.filter((a) => slugify(a.categoria) === c.slug).length : articulos.length;
    return `<button type="button" class="chip${activo ? ' is-activo' : ''}" data-cat="${c.slug || ''}" aria-pressed="${activo}" title="${n} ${n === 1 ? 'artículo' : 'artículos'}">${esc(c.nombre)}</button>`;
  }).join('');
}

$('dr-filtros').addEventListener('click', (e) => {
  const b = e.target.closest('button[data-cat]');
  if (!b) return;
  filtro = b.dataset.cat || null;
  visibles = POR_PAGINA;
  const url = new URL(location.href);
  if (filtro) url.searchParams.set('cat', filtro); else url.searchParams.delete('cat');
  history.replaceState(null, '', url.pathname + url.search);
  pintarFiltros();
  pintar();
});

// ---------- Destacado ----------
function autorHTML(a, corto = true) {
  const t = a.taller ? tallerPorSlug(a.taller) : null;
  const avatar = a.autorImg || (t && (t.imgSm || t.img)) || a.img;
  return `
    <div class="dr-autor">
      <img class="dr-autor__foto" src="${esc(avatar)}" alt="" width="36" height="36" loading="lazy" decoding="async">
      <div>
        <p class="dr-autor__nombre">${esc(a.autor || 'Redacción artefacto')}</p>
        <p class="dr-autor__meta">${esc(formatFecha(a.fecha, !corto))}${a.lectura ? ` · ${esc(lectura(a.lectura))}` : ''}</p>
      </div>
    </div>`;
}

function pintarDestacado(mostrar) {
  const el = $('dr-destacado');
  el.hidden = !mostrar || !destacado;
  if (el.hidden) return;
  const a = destacado;
  el.innerHTML = `
    <a class="dr-destacado__media" href="${urlArt(a)}" tabindex="-1" aria-hidden="true">
      <img src="${esc(a.img)}" alt="" width="1520" height="1180" fetchpriority="high">
      <span class="dr-etiqueta">Destacado</span>
    </a>
    <div class="dr-destacado__texto">
      <p class="eyebrow">${esc(a.categoria || '')}</p>
      <h2 class="titulo-serif dr-destacado__titulo"><a href="${urlArt(a)}">${esc(a.titulo)}</a></h2>
      <p class="dr-destacado__resumen">${esc(a.resumen || '')}</p>
      ${autorHTML(a)}
      <a class="enlace dr-destacado__leer" href="${urlArt(a)}">Leer el artículo</a>
    </div>`;
}

// ---------- Grilla ----------
function pintar() {
  const lista = filtro
    ? articulos.filter((a) => slugify(a.categoria) === filtro)
    : articulos.filter((a) => a !== destacado);
  pintarDestacado(!filtro);
  const grid = $('dr-grid');
  const titulo = $('dr-rec-titulo');
  const cat = categorias.find((c) => slugify(c) === filtro);
  titulo.textContent = filtro ? `${cat || 'Artículos'} · ${lista.length} ${lista.length === 1 ? 'artículo' : 'artículos'}` : 'Lo más reciente';
  if (!lista.length) {
    grid.innerHTML = `<p class="dr-vacio">Todavía no hay artículos en esta categoría. <button type="button" class="enlace" data-ver-todos>Ver todos los artículos</button></p>`;
  } else {
    grid.innerHTML = lista.slice(0, visibles).map((a, i) => tarjetaArticulo(a, { lazy: i > 2 })).join('');
  }
  const mas = $('dr-mas');
  const restantes = lista.length - visibles;
  mas.hidden = restantes <= 0;
  mas.textContent = 'Cargar más artículos';
  mas.setAttribute('aria-label', `Cargar más artículos (quedan ${Math.max(restantes, 0)})`);
  revealOnScroll(grid);
}

$('dr-mas').addEventListener('click', () => {
  const antes = visibles;
  visibles += POR_PAGINA;
  pintar();
  // lleva el foco al primer artículo nuevo
  const nuevo = $('dr-grid').querySelectorAll('.dr-card')[antes];
  const link = nuevo && nuevo.querySelector('.dr-card__titulo a');
  if (link) link.focus({ preventScroll: false });
});

$('dr-grid').addEventListener('click', (e) => {
  if (e.target.closest('[data-ver-todos]')) {
    $('dr-filtros').querySelector('[data-cat=""]').click();
  }
});

// ---------- Suscripción (solo valida; no envía datos) ----------
const form = $('dr-form');
const input = $('dr-email');
const error = $('dr-email-error');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const v = input.value.trim();
  if (!EMAIL_RE.test(v)) {
    error.textContent = v ? 'Revisa el correo: parece incompleto (ej.: nombre@correo.com).' : 'Escribe tu correo para suscribirte.';
    input.setAttribute('aria-invalid', 'true');
    input.focus();
    return;
  }
  error.textContent = '';
  input.removeAttribute('aria-invalid');
  form.reset();
  toast(`Listo: te escribiremos a ${v} una vez al mes. (Sitio académico: no se envían datos).`);
});
input.addEventListener('input', () => {
  if (input.getAttribute('aria-invalid') && EMAIL_RE.test(input.value.trim())) {
    input.removeAttribute('aria-invalid');
    error.textContent = '';
  }
});

// ---------- Inicio ----------
const catURL = qs('cat');
if (catURL && categorias.some((c) => slugify(c) === slugify(catURL))) filtro = slugify(catURL);
pintarFiltros();
pintar();
revealOnScroll();
