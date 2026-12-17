import { esc, revealOnScroll } from '/js/app.js?v=20261216b';
import { TALLERES } from '/js/data/talleres.js?v=20261216b';
import { filtrar } from '/js/data/productos.js?v=20261216b';
import { miles, pad2, ICO } from '/js/pages/editorial-util.js?v=20261216b';

const talleres = [...TALLERES].sort((a, b) => a.altitud - b.altitud);
const n = talleres.length;
const total = pad2(n);
const piezas = (t) => filtrar({ taller: t.slug }).length;

// ---------- Resumen ----------
const altMin = Math.min(...talleres.map((t) => t.altitud));
const altMax = Math.max(...talleres.map((t) => t.altitud));
const ciudades = new Set(talleres.map((t) => t.ciudad)).size;
const NUM = ['cero', 'un', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'];
const palabra = (k) => NUM[k] || String(k);
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
document.getElementById('tl-resumen').textContent =
  `${cap(palabra(n))} talleres · ${palabra(ciudades)} ciudades · de ${miles(altMin)} a ${miles(altMax)} m`;

// ---------- Perfil de altitud ----------
// Escritorio: perfil horizontal (x = orden, y = altitud). Móvil: perfil vertical (y = orden, x = altitud).
function perfil() {
  const rango = altMax - altMin || 1;
  const yPct = (alt) => 12 + ((alt - altMin) / rango) * 60;      // % desde abajo
  const xPct = (i) => (n === 1 ? 50 : (i / (n - 1)) * 100);
  const puntosH = talleres.map((t, i) => `${xPct(i)},${100 - yPct(t.altitud)}`).join(' ');
  const guias = talleres.map((t, i) => `<line x1="${xPct(i)}" y1="${100 - yPct(t.altitud)}" x2="${xPct(i)}" y2="100" />`).join('');

  const horizontal = `
    <div class="perfil-h">
      <div class="perfil-h__area" role="list">
      <svg class="perfil-h__svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <g class="perfil__guias">${guias}<line x1="0" y1="100" x2="100" y2="100" /></g>
        <polyline class="perfil__linea" points="${puntosH}" />
      </svg>
      ${talleres.map((t, i) => {
        const pos = i === 0 ? 'ini' : i === n - 1 ? 'fin' : 'mid';
        return `<a role="listitem" class="perfil-h__punto perfil-h__punto--${pos}" href="/taller?id=${esc(t.slug)}"
            style="left:${xPct(i)}%;bottom:${yPct(t.altitud)}%" aria-label="${esc(t.nombre)}, ${esc(t.ciudad)}, ${miles(t.altitud)} metros">
            <span class="perfil-h__ciudad">${esc(t.ciudad)}</span>
            <span class="perfil-h__alt">${miles(t.altitud)} m</span>
            <span class="perfil__dot"></span>
          </a>`;
      }).join('')}
      </div>
      <div class="perfil-h__nombres" aria-hidden="true">
        ${talleres.map((t, i) => `<a tabindex="-1" class="perfil-h__nombre perfil-h__nombre--${i === 0 ? 'ini' : i === n - 1 ? 'fin' : 'mid'}" style="left:${xPct(i)}%" href="/taller?id=${esc(t.slug)}">${esc(t.nombre)}</a>`).join('')}
      </div>
    </div>`;

  // Vertical: x de 8 % a 92 % del área del gráfico; filas de 54 px
  const fila = 54;
  const xv = (alt) => 8 + ((alt - altMin) / rango) * 84;
  const puntosV = talleres.map((t, i) => `${xv(t.altitud)},${i * fila + 14}`).join(' ');
  const altoV = n * fila;
  const vertical = `
    <div class="perfil-v">
      <div class="perfil-v__graf" style="height:${altoV}px" aria-hidden="true">
        <svg class="perfil-v__svg" viewBox="0 0 100 ${altoV}" preserveAspectRatio="none" focusable="false">
          <g class="perfil__guias">
            <line x1="0" y1="0" x2="0" y2="${altoV}" />
            ${talleres.map((t, i) => `<line x1="0" y1="${i * fila + 14}" x2="${xv(t.altitud)}" y2="${i * fila + 14}" />`).join('')}
          </g>
          <polyline class="perfil__linea" points="${puntosV}" />
        </svg>
        ${talleres.map((t, i) => `<span class="perfil-v__dot perfil__dot" style="left:${xv(t.altitud)}%;top:${i * fila + 14}px"></span>`).join('')}
      </div>
      <ol class="perfil-v__lista">
        ${talleres.map((t) => `<li><a href="/taller?id=${esc(t.slug)}"><strong>${esc(t.ciudad)} · ${miles(t.altitud)} m</strong><span>${esc(t.nombre)}</span></a></li>`).join('')}
      </ol>
    </div>`;

  document.getElementById('tl-perfil').innerHTML = horizontal + vertical;
}

// ---------- Tarjetas ----------
function tarjetas() {
  document.getElementById('tl-grid').innerHTML = talleres.map((t, i) => {
    const np = piezas(t);
    const url = `/taller?id=${encodeURIComponent(t.slug)}`;
    return `
      <article class="tl-card reveal">
        <a class="tl-card__media" href="${url}" tabindex="-1" aria-hidden="true">
          <img src="${esc(t.img)}" alt="" width="832" height="600" ${i < 3 ? '' : 'loading="lazy"'} decoding="async">
        </a>
        <div class="tl-card__cab">
          <h3 class="tl-card__nombre"><a href="${url}">${esc(t.nombre)}</a></h3>
          <span class="tl-card__idx">${pad2(i + 1)} / ${total}</span>
        </div>
        <p class="tl-card__meta">${ICO.pin}<span>${esc(t.ciudad)} · ${miles(t.altitud)} m</span></p>
        <p class="tl-card__oficio">${esc(t.oficio)}</p>
        <p class="tl-card__acciones">
          <a class="enlace tl-card__piezas" href="/catalogo?taller=${encodeURIComponent(t.slug)}">Ver piezas (${np})</a>
          <a class="tl-card__perfil" href="${url}">Ver el taller</a>
        </p>
      </article>`;
  }).join('');
}

perfil();
tarjetas();
revealOnScroll();
