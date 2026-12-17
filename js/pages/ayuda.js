import { breadcrumbs, waLink } from '/js/app.js?v=20261216b';
import { ICO, slugify } from '/js/pages/editorial-util.js?v=20261216b';

const $ = (id) => document.getElementById(id);
$('ay-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Ayuda' }]);
$('ay-wa').href = waLink('Hola, tengo una consulta sobre artefacto.');
document.querySelectorAll('[data-ico]').forEach((el) => { el.innerHTML = ICO[el.dataset.ico] || ''; });

const secciones = [...document.querySelectorAll('.ay-seccion')];
const indice = [...document.querySelectorAll('.ay-indice a')];

// Al llegar con ancla (#envios, #cuidados…) abre la primera pregunta de la sección y marca el índice
function marcar(id) {
  indice.forEach((a) => a.setAttribute('aria-current', a.hash === `#${id}` ? 'true' : 'false'));
}
function abrirAncla() {
  const id = location.hash.slice(1);
  const sec = id && document.getElementById(id);
  if (!sec || !sec.classList.contains('ay-seccion')) return;
  const d = sec.querySelector('details');
  if (d && !sec.querySelector('details[open]')) d.open = true;
  marcar(id);
}
window.addEventListener('hashchange', abrirAncla);
abrirAncla();
// La cabecera se pinta con JS después de la carga: re-posiciona en el ancla cuando ya existe
if (location.hash) {
  const destino = document.getElementById(location.hash.slice(1));
  if (destino) {
    const ir = () => destino.scrollIntoView({ block: 'start', behavior: 'instant' });
    requestAnimationFrame(() => requestAnimationFrame(ir));
    window.addEventListener('load', () => setTimeout(ir, 50), { once: true });
  }
}

// Índice activo según la sección visible
const io = new IntersectionObserver((ents) => {
  ents.forEach((e) => { if (e.isIntersecting) marcar(e.target.id); });
}, { rootMargin: '-30% 0px -60% 0px' });
secciones.forEach((s) => io.observe(s));

// Buscador dentro de la ayuda: filtra preguntas sin tildes
const q = $('ay-q');
const estado = $('ay-estado');
const norm = (s) => slugify(s).replace(/-/g, ' ');
$('ay-buscar').addEventListener('submit', (e) => e.preventDefault());
q.addEventListener('input', () => {
  const t = norm(q.value);
  let total = 0;
  secciones.forEach((sec) => {
    let visibles = 0;
    sec.querySelectorAll('details').forEach((d) => {
      const ok = !t || norm(d.textContent).includes(t);
      d.hidden = !ok;
      if (t) d.open = ok;
      if (ok) visibles++;
    });
    const esContacto = sec.id === 'contacto';
    sec.hidden = !!t && !visibles && !esContacto;
    total += visibles;
  });
  if (!t) {
    secciones.forEach((sec) => sec.querySelectorAll('details').forEach((d) => { d.open = false; }));
    abrirAncla();
  }
  estado.textContent = t ? (total ? `${total} ${total === 1 ? 'respuesta' : 'respuestas'} para «${q.value.trim()}».` : `No encontramos «${q.value.trim()}». Escríbenos por WhatsApp y te respondemos.`) : '';
});
