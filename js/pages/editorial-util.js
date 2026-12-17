import { esc } from '/js/app.js?v=20261216b';

// Utilidades compartidas por las páginas editoriales e informativas
// (talleres, taller, diario, articulo, showroom, asesoria, cuenta, favoritos, ayuda, 404).

const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const MESES_CORTOS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sept', 'oct', 'nov', 'dic'];

/** Interpreta '2026-11-12', un número (ms) o un ISO completo, sin desfases de zona horaria. */
export function parseFecha(f) {
  if (f == null || f === '') return null;
  if (typeof f === 'number') return new Date(f);
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(f));
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  const d = new Date(f);
  return isNaN(d) ? null : d;
}

/** '12 nov 2026' (corta) o '12 de noviembre de 2026' (larga). */
export function formatFecha(f, largo = false) {
  const d = parseFecha(f);
  if (!d) return typeof f === 'string' ? f : '';
  return largo
    ? `${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`
    : `${d.getDate()} ${MESES_CORTOS[d.getMonth()]} ${d.getFullYear()}`;
}

/** 'Materiales' -> 'materiales', 'Cuidado' -> 'cuidado' (sin tildes). */
export function slugify(s = '') {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

/** 3841 -> '3.841' */
export function miles(n) {
  return String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
}

export const pad2 = (n) => String(n).padStart(2, '0');

/** «5 min» -> «5 min de lectura» */
export function lectura(l) {
  if (!l) return '';
  const s = String(l);
  return /lectura/.test(s) ? s : `${s} de lectura`;
}

/** Coordenadas aproximadas de cada ciudad de taller (para la cabecera del perfil). */
export const COORDS = {
  'santa cruz': '17°47′ S · 63°11′ O',
  'tarija': '21°32′ S · 64°44′ O',
  'cochabamba': '17°23′ S · 66°09′ O',
  'sucre': '19°03′ S · 65°16′ O',
  'la paz': '16°30′ S · 68°09′ O',
  'copacabana': '16°10′ S · 69°05′ O'
};
export const coordsDe = (ciudad = '') => COORDS[slugify(ciudad).replace(/-/g, ' ')] || '';

/** Nombre corto del oficio para etiquetas («Madera», «Vidrio»…). */
export function oficioCorto(t) {
  if (!t) return '';
  if (t.oficioCorto) return t.oficioCorto;
  const o = slugify(t.oficio || '');
  const mapa = [['totora', 'Totora y lana'], ['vidrio', 'Vidrio'], ['ceram', 'Cerámica'], ['barro', 'Cerámica'],
    ['piedra', 'Piedra'], ['cuero', 'Madera y cuero'], ['ratan', 'Ratán'], ['madera', 'Madera'], ['lana', 'Textil'], ['text', 'Textil']];
  for (const [k, v] of mapa) if (o.includes(k)) return v;
  return (t.oficio || '').split(/[ ,]/)[0];
}

/** Lista de materiales a texto, admite strings u objetos {nombre}. */
export function materialesTexto(t) {
  const m = (t && t.materiales) || [];
  return m.map((x) => (typeof x === 'string' ? x : x.nombre || x.titulo || '')).filter(Boolean).join(', ');
}

/** Abre un enlace en pestaña nueva de forma segura. */
export function abrirNueva(url) {
  // Nota: con la opción 'noopener' window.open devuelve null siempre, por eso se anula opener a mano.
  const w = window.open(url, '_blank');
  if (w) { try { w.opener = null; } catch (_) { /* nada */ } } else location.href = url;
}

/** Copia texto al portapapeles con respaldo para contextos sin Clipboard API. */
export async function copiar(texto) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(texto);
      return true;
    }
  } catch (_) { /* se usa el respaldo */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = texto;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:-1000px;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch (_) {
    return false;
  }
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Iconos de línea (1.5 px), heredan currentColor
const svg = (d, w = 16) => `<svg class="ico" width="${w}" height="${w}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
export const ICO = {
  pin: svg('<path d="M12 21s-6.5-6.1-6.5-11A6.5 6.5 0 0 1 18.5 10c0 4.9-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.3"/>', 13),
  flecha: svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 16),
  flechaIzq: svg('<path d="M19 12H5M11 6l-6 6 6 6"/>', 16),
  reloj: svg('<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>', 16),
  compartir: svg('<path d="M12 15V4M8 8l4-4 4 4"/><path d="M5 13v6a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-6"/>', 14),
  whatsapp: '<svg class="ico" width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38a9.9 9.9 0 0 0 4.74 1.21c5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 18.15c-1.48 0-2.93-.4-4.2-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.23 8.23 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24 4.54 0 8.24 3.7 8.24 8.24 0 4.55-3.7 8.24-8.24 8.24zm4.52-6.16c-.25-.12-1.47-.72-1.7-.81-.23-.08-.39-.12-.56.13-.16.25-.64.81-.79.97-.14.17-.29.19-.54.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.24-1.47-1.38-1.72-.15-.25-.02-.38.11-.51.11-.11.25-.29.37-.43.13-.15.17-.25.25-.42.08-.16.04-.31-.02-.43-.06-.12-.56-1.34-.76-1.84-.2-.48-.41-.42-.56-.42h-.48c-.17 0-.43.06-.66.31-.22.25-.86.85-.86 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.23 3.74.59.26 1.05.41 1.41.52.59.19 1.13.16 1.56.1.48-.07 1.47-.6 1.67-1.18.21-.58.21-1.07.14-1.18-.06-.1-.22-.16-.47-.28z"/></svg>',
  instagram: svg('<rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.3" cy="6.7" r=".8" fill="currentColor"/>', 16),
  enlace: svg('<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>', 14),
  corazon: svg('<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.4 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', 20),
  bolsa: svg('<path d="M6 8h12l-1 12H7L6 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>', 20),
  ayuda: svg('<circle cx="12" cy="12" r="8.5"/><path d="M9.8 9.5a2.3 2.3 0 0 1 4.4.9c0 1.6-2.2 2-2.2 3.4"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>', 20),
  tienda: svg('<path d="M4 9.5 5.5 4h13L20 9.5"/><path d="M4 9.5h16v1a2.7 2.7 0 0 1-5.3 0 2.7 2.7 0 0 1-5.4 0 2.7 2.7 0 0 1-5.3 0z"/><path d="M5.5 12.5V20h13v-7.5"/><path d="M10 20v-4h4v4"/>', 20),
  check: svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 16)
};

export const urlArt = (a) => `/articulo?id=${encodeURIComponent(a.slug)}`;

/** Tarjeta de artículo del diario (grilla de 3 en escritorio, fila con miniatura en móvil). */
export function tarjetaArticulo(a, { lazy = true } = {}) {
  return `
    <article class="dr-card reveal">
      <a class="dr-card__media" href="${urlArt(a)}" tabindex="-1" aria-hidden="true">
        <img src="${esc(a.img)}" alt="" width="832" height="600" ${lazy ? 'loading="lazy"' : ''} decoding="async">
        <span class="dr-card__hover">Leer la historia</span>
      </a>
      <div class="dr-card__texto">
        <p class="dr-card__meta"><span class="eyebrow">${esc(a.categoria || '')}</span><span class="dr-card__sep" aria-hidden="true">·</span><span class="dr-card__lectura">${esc(lectura(a.lectura))}</span></p>
        <h3 class="titulo-serif dr-card__titulo"><a href="${urlArt(a)}">${esc(a.titulo)}</a></h3>
        <p class="dr-card__lectura dr-card__lectura--movil">${esc(lectura(a.lectura))}</p>
      </div>
    </article>`;
}

