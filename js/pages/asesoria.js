import { esc, qs, breadcrumbs, waLink, toast, revealOnScroll } from '/js/app.js?v=20261216b';
import { AMBIENTES } from '/js/data/ambientes.js?v=20261216b';
import { tallerPorSlug } from '/js/data/talleres.js?v=20261216b';
import { porId } from '/js/data/productos.js?v=20261216b';
import { abrirNueva } from '/js/pages/editorial-util.js?v=20261216b';

const $ = (id) => document.getElementById(id);
$('as-migas').innerHTML = breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Asesoría de diseño gratis' }]);
$('as-wa').href = waLink('Hola, quiero una asesoría de diseño gratis con artefacto.');

// Opciones de ambiente desde los datos (+ «Otro»)
const amb = $('as-ambiente');
const nombres = (Array.isArray(AMBIENTES) ? AMBIENTES : []).map((a) => a.nombre).filter(Boolean);
const lista = [...new Set([...nombres, 'Varios ambientes', 'Otro'])];
amb.innerHTML = `<option value="">Elige un ambiente</option>` + lista.map((n) => `<option value="${esc(n)}">${esc(n)}</option>`).join('');

// Contexto desde la URL: ?ambiente=comedor · ?taller=estudio-pirai · ?producto=silla-cotoca
const pAmb = qs('ambiente');
if (pAmb) {
  const a = (AMBIENTES || []).find((x) => x.slug === pAmb);
  if (a) amb.value = a.nombre;
}
const taller = qs('taller') ? tallerPorSlug(qs('taller')) : null;
const prod = qs('producto') ? porId(qs('producto')) : null;
const msg = $('as-mensaje');
if (taller) msg.value = `Me interesa un pedido a medida con ${taller.nombre} (${taller.ciudad}). `;
else if (prod) msg.value = `Me interesa la pieza ${prod.nombre} y quiero ver cómo queda en mi espacio. `;

$('as-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.currentTarget;
  const err = $('as-error');
  const req = [
    [f.nombre, 'tu nombre'],
    [f.ambiente, 'el ambiente'],
    [f.mensaje, 'un mensaje']
  ];
  req.forEach(([el]) => el.removeAttribute('aria-invalid'));
  const faltan = req.filter(([el]) => !el.value.trim());
  if (faltan.length) {
    faltan.forEach(([el]) => el.setAttribute('aria-invalid', 'true'));
    err.textContent = `Completa ${faltan.map(([, n]) => n).join(', ').replace(/, ([^,]*)$/, ' y $1')} para preparar tu WhatsApp.`;
    faltan[0][0].focus();
    return;
  }
  err.textContent = '';
  const texto = [
    `Hola, soy ${f.nombre.value.trim()} y quiero una asesoría de diseño gratis.`,
    `Ambiente: ${f.ambiente.value}`,
    f.medidas.value.trim() ? `Medidas: ${f.medidas.value.trim()}` : '',
    `Presupuesto: ${f.presupuesto.value}`,
    taller ? `Taller: ${taller.nombre}` : '',
    prod ? `Pieza: ${prod.nombre}` : '',
    '',
    f.mensaje.value.trim()
  ].filter((l, i, arr) => l !== '' || (i > 0 && arr[i - 1] !== '')).join('\n');
  abrirNueva(waLink(texto));
  toast('Abrimos WhatsApp con tu mensaje listo para enviar.');
});

revealOnScroll();
