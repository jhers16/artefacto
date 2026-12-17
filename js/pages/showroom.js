import { esc, breadcrumbs, waLink, toast, revealOnScroll } from '/js/app.js?v=20261216b';
import { AMBIENTES } from '/js/data/ambientes.js?v=20261216b';
import { abrirNueva, formatFecha } from '/js/pages/editorial-util.js?v=20261216b';

const $ = (id) => document.getElementById(id);

$('sh-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Showroom' }]);
$('sh-wa-directo').href = waLink('Hola, tengo una consulta sobre el showroom de artefacto en Equipetrol.');

// Foto principal y ambientes
const ambientes = Array.isArray(AMBIENTES) ? AMBIENTES : [];
if (ambientes[0]) {
  $('sh-foto-principal').innerHTML = `<img src="${esc(ambientes[0].img)}" alt="Ambiente ${esc(ambientes[0].nombre)} armado con piezas de los talleres" width="760" height="560" fetchpriority="high"><figcaption>${esc(ambientes[0].titulo || ambientes[0].nombre)}</figcaption>`;
} else {
  $('sh-foto-principal').remove();
}
$('sh-ambientes').innerHTML = ambientes.slice(0, 6).map((a) => `
  <a class="sh-amb reveal" href="/catalogo?ambiente=${encodeURIComponent(a.slug)}">
    <span class="sh-amb__media"><img src="${esc(a.img)}" alt="" width="640" height="480" loading="lazy" decoding="async"></span>
    <span class="sh-amb__nombre">${esc(a.nombre)}</span>
    <span class="sh-amb__titulo">${esc(a.titulo || '')}</span>
    <span class="sh-amb__cta">Ver piezas del ambiente</span>
  </a>`).join('');

// Estado «abierto ahora» (hora local del visitante, referencial)
(function estado() {
  const ahora = new Date();
  const d = ahora.getDay();
  const m = ahora.getHours() * 60 + ahora.getMinutes();
  const horario = { 0: null, 6: [600, 840] };
  const h = d in horario ? horario[d] : [600, 1170];
  let txt;
  if (h && m >= h[0] && m < h[1]) {
    const c = h[1];
    txt = `Abierto ahora · cierra a las ${String(Math.floor(c / 60)).padStart(2, '0')}:${String(c % 60).padStart(2, '0')}`;
  } else {
    txt = d === 0 ? 'Hoy domingo atendemos solo con cita.' : 'Cerrado ahora · puedes agendar tu visita abajo.';
  }
  $('sh-estado').textContent = txt;
  document.querySelectorAll('.sh-horario tr').forEach((tr) => {
    if (tr.dataset.dias.split(',').map(Number).includes(d)) tr.classList.add('is-hoy');
  });
})();

// Formulario: arma el mensaje y abre WhatsApp
const fecha = $('sh-fecha');
const hoy = new Date();
const iso = (x) => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
fecha.min = iso(hoy);
const max = new Date(hoy); max.setMonth(max.getMonth() + 3);
fecha.max = iso(max);

$('sh-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const nombre = f.nombre.value.trim();
  const err = $('sh-error');
  const faltan = [];
  if (!nombre) faltan.push(f.nombre);
  if (!f.fecha.value || f.fecha.value < f.fecha.min) faltan.push(f.fecha);
  [f.nombre, f.fecha].forEach((el) => el.removeAttribute('aria-invalid'));
  if (faltan.length) {
    faltan.forEach((el) => el.setAttribute('aria-invalid', 'true'));
    err.textContent = !nombre ? 'Escribe tu nombre para agendar.' : 'Elige un día a partir de hoy.';
    faltan[0].focus();
    return;
  }
  err.textContent = '';
  const dia = new Date(f.fecha.value + 'T12:00:00');
  const diaSem = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'][dia.getDay()];
  const texto = [
    `Hola, soy ${nombre}. Quiero agendar una visita al showroom de artefacto (Av. San Martín, Equipetrol).`,
    `Día: ${diaSem} ${formatFecha(f.fecha.value, true)}`,
    `Horario: ${f.hora.value}`,
    f.interes.value.trim() ? `Me gustaría ver: ${f.interes.value.trim()}` : ''
  ].filter(Boolean).join('\n');
  abrirNueva(waLink(texto));
  toast('Abrimos WhatsApp con tu mensaje listo para enviar.');
});

revealOnScroll();
