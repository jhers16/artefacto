// Ficha de producto (/producto?id=)
import { productCard, addToCart, favs, formatBs, qs, esc, breadcrumbs, toast, bindCardEvents, revealOnScroll, waLink, sello, cantidadHTML } from '/js/app.js?v=20261216b';
import { CATEGORIAS, PRODUCTOS, porId, RESENAS, relacionados as relacionadosDe } from '/js/data/productos.js?v=20261216b';
import { TALLERES } from '/js/data/talleres.js?v=20261216b';
import { AMBIENTES } from '/js/data/ambientes.js?v=20261216b';

const main = document.getElementById('main');
const miles = (n) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
const dec = (n) => Number(n).toFixed(1).replace('.', ',');
const USD = 6.96;
const ico = {
  pin: '<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>',
  reloj: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
  check: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  camion: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M3 7h11v8H3zM14 10h4l3 3v2h-7"/><circle cx="7" cy="17" r="1.8"/><circle cx="17" cy="17" r="1.8"/></svg>',
  vuelta: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/></svg>',
  qr: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2v2h-2zM18 18h2v2h-2zM14 18h2M18 14h2"/></svg>',
  tienda: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 9h16l-1-4H5zM5 9v11h14V9M10 20v-5h4v5"/></svg>',
  info: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>',
  wa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M20 11.5a8 8 0 0 1-11.8 7L4 20l1.5-4A8 8 0 1 1 20 11.5Z"/></svg>',
  bolsa: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 8h12l-1 12H7zM9 8a3 3 0 0 1 6 0"/></svg>',
  corazon: '<svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>',
  lupa: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  izq: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>',
  der: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>',
  x: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  flecha: '',
};

/* ---------- textos por categoría (del Figma) ---------- */
const COORDS = {
  'Santa Cruz': ['SANTA CRUZ DE LA SIERRA', '17°47′ S · 63°11′ O'],
  Copacabana: ['COPACABANA', '16°10′ S · 69°05′ O'],
  Cochabamba: ['COCHABAMBA', '17°23′ S · 66°09′ O'],
  Sucre: ['SUCRE', '19°03′ S · 65°16′ O'],
  Tarija: ['TARIJA', '21°32′ S · 64°44′ O'],
  'La Paz': ['LA PAZ', '16°30′ S · 68°09′ O'],
};
const ETQ_VARIANTE = { mobiliario: 'Acabado', iluminacion: 'Tono', decoracion: 'Acabado', textiles: 'Color' };
/* Cada texto depende del oficio real de la pieza (p.oficio: tallado, tejido, soplado, modelado, labrado, forjado, cosido, moldeado). */
const CAUSA = { tallado: 'la veta de la madera', tejido: 'el tejido a mano', soplado: 'el soplado a boca', modelado: 'la cocción a leña', labrado: 'el labrado a cincel', forjado: 'el forjado a mano', cosido: 'el curtido natural del cuero', moldeado: 'la cera natural' };
const mayus = (t) => String(t || '').charAt(0).toUpperCase() + String(t || '').slice(1);
function beneficiosDe(p) {
  const o = p.oficio;
  if (p.cat === 'mobiliario') return o === 'labrado'
    ? [[ico.check, 'Andesita de Comanche', 'Piedra volcánica de una cantera familiar del altiplano'], [ico.tienda, 'Labrada a cincel', 'Cada pieza tiene poros y vetas únicos'], [ico.info, '2 años de garantía', 'Cubre la piedra y la base de latón']]
    : [[ico.check, 'Madera certificada', 'Maderas de bosques manejados del oriente boliviano'], [ico.tienda, 'Uniones sin tornillos', 'Espiga y cola tradicional, más firme con los años'], [ico.info, '2 años de garantía', 'Cubre estructura y uniones; el tapizado, 1 año']];
  if (p.cat === 'iluminacion') {
    const luz = p.sub === 'pantallas' ? [ico.tienda, 'Se adapta a tu lámpara', 'Aro de ajuste para portalámparas E27 estándar']
      : p.sub === 'faroles' ? [ico.tienda, 'Luz de vela', 'Para vela o luz LED a pilas, dentro o fuera de casa']
      : [ico.tienda, 'Luz cálida y tamizada', 'Incluye foco LED cálido de 2.700 K'];
    const gar = p.sub === 'colgantes' ? 'Cubre la pantalla, el cableado y el florón' : ['pantallas', 'faroles'].includes(p.sub) ? 'Cubre la estructura y las terminaciones' : 'Cubre la pieza y el cableado';
    return [[ico.check, 'Hecha a mano', mayus(`${CAUSA[o] || 'el trabajo a mano'} hace que cada una sea distinta`)], luz, [ico.info, '2 años de garantía', gar]];
  }
  if (p.cat === 'decoracion') return [[ico.check, 'Pieza única', mayus(`${CAUSA[o] || 'el trabajo a mano'} hace que ninguna sea igual`)], [ico.tienda, 'Materiales del lugar', 'Arcilla, vidrio, piedra y fibras de la región de cada taller'], [ico.info, 'Embalaje antigolpes', 'Si llega dañada, la reponemos sin costo']];
  return [[ico.check, 'Fibras naturales', 'Lana de llama, alpaca, lino y totora trabajadas a mano'], [ico.tienda, 'Tintes vegetales', 'Colores de plantas del altiplano, sin químicos agresivos'], [ico.info, '1 año de garantía', 'Cubre costuras, flecos y tejido']];
}
const FAB = {
  tallado: ['Se corta y talla la madera; se tejen los asientos si los lleva.', 'Aceite natural y cera de abeja, a mano.'],
  tejido: ['Se arma la estructura o se prepara la fibra, y se teje a mano.', 'Remate de bordes y secado al aire.'],
  labrado: ['Se corta el bloque y se labra la piedra a cincel.', 'Pulido a mano y montaje de las partes de latón.'],
  forjado: ['Se forja el latón y se labra la piedra de la base.', 'Patinado del latón y montaje.'],
  soplado: ['Se sopla el vidrio a boca, con caña.', 'Recocido lento para que el vidrio no guarde tensiones.'],
  modelado: ['Se modela la arcilla en torno.', 'Secado lento, engobe y cocción a leña.'],
  cosido: ['Se curte el cuero con taninos vegetales y se corta a mano.', 'Costura a mano con hilo encerado.'],
  moldeado: ['Se funde la cera de abeja y se forman las velas.', 'Curado de la cera y faja de totora tejida.']
};
function pasosDe(p) {
  const [fab, acab] = FAB[p.oficio] || FAB.tallado;
  if (p.cat === 'mobiliario') return [['Fabricación', 'Semanas 1 a 3', fab], ['Acabado', 'Semana 4', acab], ['Control de calidad', 'Semana 4 a 5', 'Revisamos uniones, nivel y acabado. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje protegido; lista para usar.']];
  if (p.cat === 'iluminacion') return [['Fabricación', 'Semanas 1 a 2', fab], ['Montaje', 'Semana 2', p.sub === 'faroles' || p.sub === 'pantallas' ? acab : 'Montaje del cableado y del portalámparas.'], ['Control de calidad', 'Semana 3', 'Probamos la luz y la terminación. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje protegido, con lo necesario para instalarla.']];
  if (p.cat === 'decoracion') return [['Fabricación', 'Días 1 a 3', fab], ['Acabado', 'Días 4 a 6', acab], ['Control de calidad', 'Día 7', 'Revisamos cada pieza una por una. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje antigolpes con papel reciclado.']];
  const m = sinT(p.material);
  const prep = /totora/.test(m) ? 'Se cosecha y se seca la totora del lago.' : /lino/.test(m) ? 'Se prepara el hilo de lino crudo.' : /cuero/.test(m) ? 'Se curte el cuero con taninos vegetales.' : 'Se hila y se tiñe la lana con plantas del altiplano.';
  const hacer = /cuero/.test(m) ? ['Costura', 'Días 3 a 7', 'Se corta y se cose a mano con hilo encerado.'] : ['Tejido', 'Días 3 a 7', /totora/.test(m) ? 'Se trenza o se teje a mano en el taller.' : 'Se teje en telar y se rematan los bordes.'];
  return [['Preparación', 'Días 1 a 2', prep], hacer, ['Control de calidad', 'Día 8', 'Revisamos tejido, medidas y terminaciones. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Doblada en bolsa de algodón reutilizable.']];
}
function faq1De(p) {
  if (p.cat === 'mobiliario') return ['¿Puedo cambiar el acabado después de hacer el pedido?', 'Sí, durante los primeros 3 días, antes de que empiece la fabricación. Después el cambio tiene costo.'];
  if (p.cat === 'iluminacion') return ['¿Puedo cambiar el tono después de hacer el pedido?', 'Sí, durante los primeros 3 días, antes de que empiece la fabricación. Después el cambio tiene costo.'];
  if (p.cat === 'decoracion') return ['¿Cada pieza es igual a la de la foto?', `Cada pieza es única: el tono y la forma varían un poco por ${CAUSA[p.oficio] || 'el trabajo a mano'}.`];
  return ['¿Se puede pedir en otra medida?', 'Sí, tejemos a medida. El pedido especial tarda unas 3 semanas.'];
}
const CIUDADES = [['Santa Cruz de la Sierra', 2], ['La Paz', 3], ['Cochabamba', 3], ['Sucre', 4], ['Tarija', 4], ['Oruro', 4], ['Potosí', 5], ['Trinidad', 5], ['Cobija', 7]];

/* ---------- helpers ---------- */
const ART = { m: 'el', f: 'la', mp: 'los', fp: 'las' };
const PRON = { m: 'lo', f: 'la', mp: 'los', fp: 'las' };
const HECHO = { m: 'hecho', f: 'hecha', mp: 'hechos', fp: 'hechas' };
const pluralize = (n, s, pl) => `${n} ${n === 1 ? s : pl}`;
function semanas(plazo, estado) {
  const nums = String(plazo || '').match(/\d+/g)?.map(Number) || [];
  if (estado === 'en-stock' || !nums.length) return [2, 2];
  const dias = /semana/i.test(plazo) ? 7 : 1;
  return [nums[0] * dias, (nums[1] || nums[0]) * dias];
}
function fechaCorta(d) { return d.toLocaleDateString('es-BO', { day: 'numeric', month: 'long' }); }

function noEncontrado() {
  document.title = 'Pieza no encontrada · artefacto';
  const sugeridas = PRODUCTOS.filter((p) => p.masVendido).slice(0, 4);
  main.innerHTML = `<div class="contenedor ficha-vacia">
    ${breadcrumbs([{ label: 'Inicio', href: '/' }, { label: 'Catálogo', href: '/catalogo' }, { label: 'Pieza no encontrada' }])}
    <p class="eyebrow">Pieza no encontrada</p>
    <h1 class="ficha-vacia__tit">Esta pieza ya no está en el taller</h1>
    <p class="ficha-vacia__txt">El enlace puede estar incompleto o la pieza se retiró del catálogo. Te dejamos algunos caminos:</p>
    <div class="ficha-vacia__acciones">
      <a class="btn btn--primario" href="/catalogo">Ver todo el catálogo</a>
      ${CATEGORIAS.map((c) => `<a class="btn btn--contorno" href="/catalogo?cat=${c.slug}">${esc(c.nombre)}</a>`).join('')}
    </div>
    ${sugeridas.length ? `<h2 class="h3 ficha-vacia__sub">Las más pedidas</h2><div class="grilla-productos grilla-productos--4">${sugeridas.map((p) => productCard(p)).join('')}</div>` : ''}
  </div>`;
  bindCardEvents(main.querySelector('.ficha-vacia'));
}

/* ---------- medidas: tabla y dibujo técnico ---------- */
const cifra = (n) => String(Math.round(Number(n) * 10) / 10).replace('.', ',');
const LARGO_PRIMERO = new Set(['mesa', 'escritorio', 'banco', 'aparador', 'aparador-cajones', 'mesa-centro', 'fuente', 'bandeja']);

/** Filas de la tabla de medidas: alto, ancho/largo, fondo o diámetro, extras y peso. */
function filasMedidas(p) {
  const m = p.medidas || {};
  const f = [];
  if (m.piezas) m.piezas.forEach((x) => f.push([x.nombre, `Ø ${cifra(x.diametro)} × ${cifra(x.alto)} cm`]));
  else {
    const largoPrimero = LARGO_PRIMERO.has(p.forma);
    const plana = ['fuente', 'bandeja'].includes(p.forma);
    if (m.alto != null && m.largo == null) f.push(['Alto', `${cifra(m.alto)} cm`]);
    if (m.ancho != null) f.push([largoPrimero ? 'Largo' : 'Ancho', `${cifra(m.ancho)} cm`]);
    if (m.largo != null) f.push(['Largo', `${cifra(m.largo)} cm`]);
    if (m.fondo != null) f.push([plana ? 'Ancho' : 'Fondo', `${cifra(m.fondo)} cm`]);
    if (m.diametro != null) f.push(['Diámetro', `Ø ${cifra(m.diametro)} cm`]);
    if (m.asiento != null) f.push(['Asiento', `${cifra(m.asiento)} cm`]);
    if (m.boca != null) f.push(['Boca', `Ø ${cifra(m.boca)} cm`]);
    if (m.mano != null) f.push(['Mano', `${cifra(m.mano)} cm`]);
  }
  if (m.peso != null) f.push(['Peso', `${cifra(m.peso)} kg`]);
  return f;
}

/* Primitivas SVG (px). «dib-pieza»: contorno principal; «dib-fino»: líneas interiores; «dib-oculta»: aristas ocultas. */
const r1 = (n) => Math.round(n * 10) / 10;
const pth = (d, c = 'dib-pieza') => `<path class="${c}" d="${d}"/>`;
const rect = (x, y, w, h, rx = 0, c = 'dib-pieza') => `<rect class="${c}" x="${r1(x)}" y="${r1(y)}" width="${r1(Math.max(w, 1))}" height="${r1(Math.max(h, 1))}"${rx ? ` rx="${r1(rx)}"` : ''}/>`;
const lin = (x1, y1, x2, y2, c = 'dib-pieza') => `<line class="${c}" x1="${r1(x1)}" y1="${r1(y1)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`;
const ell = (cx, cy, rx, ry, c = 'dib-pieza') => `<ellipse class="${c}" cx="${r1(cx)}" cy="${r1(cy)}" rx="${r1(Math.max(rx, 0.5))}" ry="${r1(Math.max(ry, 0.5))}"/>`;
const poli = (pts, c = 'dib-pieza') => pth('M' + pts.map(([a, b]) => `${r1(a)} ${r1(b)}`).join(' L') + ' Z', c);
/** Curva suave (Catmull-Rom) que pasa por los puntos; devuelve solo los segmentos «C». */
function curva(P) {
  let d = '';
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[i - 1] || P[i], p1 = P[i], p2 = P[i + 1], p3 = P[i + 2] || P[i + 1];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r1(c1[0])} ${r1(c1[1])} ${r1(c2[0])} ${r1(c2[1])} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d;
}
/** Silueta de revolución (jarrones, cuencos, pantallas): pts = [[radio 0–1, altura 0–1 desde la base]]. */
function perfil(x, y, w, h, pts, { boca = true, c = 'dib-pieza' } = {}) {
  const cx = x + w / 2, base = y + h;
  const D = pts.map(([r, t]) => [cx + (r * w) / 2, base - t * h]);
  const I = D.map(([a, b]) => [2 * cx - a, b]).reverse();
  let s = pth(`M${r1(I[I.length - 1][0])} ${r1(D[0][1])} L${r1(D[0][0])} ${r1(D[0][1])}${curva(D)} L${r1(I[0][0])} ${r1(I[0][1])}${curva(I)} Z`, c);
  const top = pts[pts.length - 1];
  if (boca && top[0] > 0.05) s += ell(cx, base - top[1] * h, (top[0] * w) / 2, Math.max(1.5, Math.min(5, top[0] * w * 0.08)), 'dib-fino');
  return s;
}
/** Ancho de una silueta de revolución a la altura t (interpolación lineal). */
const radioEn = (pts, t) => { for (let i = 0; i < pts.length - 1; i++) { const [r0, t0] = pts[i], [r2, t2] = pts[i + 1]; if (t >= t0 && t <= t2) return r0 + ((r2 - r0) * (t - t0)) / ((t2 - t0) || 1); } return pts[pts.length - 1][0]; };
/** Líneas de tejido o trenza dentro de una silueta. */
const bandas = (x, y, w, h, pts, ts) => ts.map((t) => { const r = radioEn(pts, t) * w / 2 - 1.5; return lin(x + w / 2 - r, y + h - t * h, x + w / 2 + r, y + h - t * h, 'dib-fino'); }).join('');
const tMax = (pts) => pts.reduce((a, b) => (b[0] > a[0] ? b : a))[1];

/* Siluetas por tipo. Cada función recibe la caja (x, y, w, h) en px y la escala s (px por cm). */
const PERFILES = {
  jarron: (b = 0.44) => [[0.55, 0], [0.88, 0.18], [1, 0.42], [0.86, 0.66], [b, 0.88], [b * 1.04, 0.95], [b * 1.18, 1]],
  'jarron-alto': (b = 0.31) => [[0.6, 0], [0.95, 0.14], [1, 0.27], [0.62, 0.5], [b, 0.72], [b * 0.95, 0.9], [b * 1.3, 1]],
  vasija: (b = 0.58) => [[0.5, 0], [0.86, 0.2], [1, 0.48], [0.9, 0.76], [b, 0.94], [b * 1.04, 1]],
  florero: () => [[0.6, 0], [0.95, 0.18], [1, 0.38], [0.7, 0.6], [0.38, 0.77], [0.42, 0.9], [0.6, 1]],
  botella: () => [[0.8, 0], [1, 0.14], [1, 0.55], [0.34, 0.78], [0.27, 0.9], [0.31, 1]],
  cuenco: () => [[0.5, 0], [0.54, 0.07], [0.86, 0.42], [1, 1]],
  vaso: () => [[0.84, 0], [1, 1]],
  mortero: () => [[0.62, 0], [0.68, 0.06], [0.95, 0.45], [1, 1]],
  cesto: () => [[0.84, 0], [0.9, 0.3], [0.97, 0.7], [1, 1]],
  'cesta-baja': () => [[0.64, 0], [0.86, 0.36], [1, 1]],
  funda: () => [[0.82, 0], [0.92, 0.6], [1, 0.9], [1, 1]],
  domo: () => [[1, 0], [0.97, 0.32], [0.8, 0.68], [0.46, 0.92], [0.12, 1]],
  campana: () => [[1, 0], [0.9, 0.1], [0.62, 0.42], [0.46, 0.78], [0.32, 0.95], [0.2, 1]],
  farol: () => [[0.84, 0], [1, 0.4], [0.96, 0.8], [0.74, 1]],
  baseLampara: () => [[0.55, 0], [0.92, 0.28], [0.88, 0.72], [0.34, 0.97], [0.3, 1]],
  baseCeramica: () => [[0.6, 0], [0.95, 0.3], [0.8, 0.7], [0.36, 0.94], [0.34, 1]]
};

function silueta(f, x, y, w, h, s, m) {
  const cx = x + w / 2, B = y + h, F = (cm, min = 2) => Math.max(min, cm * s);
  switch (f) {
    /* ---- asientos ---- */
    case 'silla': case 'sillon': {
      const as = m.asiento || m.alto * 0.56, ys = B - (as / m.alto) * h, lw = F(3.5, 3), st = F(4, 3);
      let o = '';
      if (f === 'sillon') {
        const ya = ys - h * 0.22;
        o += rect(x + w * 0.12, y + h * 0.02, w * 0.76, ys - y - h * 0.02, 4);
        o += [0.3, 0.42, 0.54, 0.66].map((k) => lin(x + w * k + w * 0.02, y + h * 0.08, x + w * k + w * 0.02, ys - 4, 'dib-fino')).join('');
        o += rect(x, ya, w * 0.16, F(4, 3), 2) + rect(x + w * 0.84, ya, w * 0.16, F(4, 3), 2);
        o += rect(x + w * 0.04, ya, lw, B - ya) + rect(x + w * 0.96 - lw, ya, lw, B - ya);
      } else {
        const y1 = y + h * 0.05, rh = h * 0.09;
        o += rect(x + w * 0.06, y + h * 0.04, lw * 0.9, ys - y - h * 0.04) + rect(x + w * 0.94 - lw * 0.9, y + h * 0.04, lw * 0.9, ys - y - h * 0.04);
        o += pth(`M${r1(x + w * 0.03)} ${r1(y1)} Q${r1(cx)} ${r1(y - h * 0.05)} ${r1(x + w * 0.97)} ${r1(y1)} L${r1(x + w * 0.97)} ${r1(y1 + rh)} Q${r1(cx)} ${r1(y - h * 0.05 + rh)} ${r1(x + w * 0.03)} ${r1(y1 + rh)} Z`);
        o += lin(x + w * 0.06 + lw, y + h * 0.27, x + w * 0.94 - lw, y + h * 0.27, 'dib-fino');
      }
      o += rect(x + w * 0.04, ys, lw, B - ys) + rect(x + w * 0.96 - lw, ys, lw, B - ys);
      o += rect(x, ys - st / 2, w, st, 1.5);
      o += lin(x + w * 0.04 + lw, ys + (B - ys) * 0.6, x + w * 0.96 - lw, ys + (B - ys) * 0.6, 'dib-fino');
      return o;
    }
    case 'silla-lado': case 'sillon-lado': {
      const as = m.asiento || m.alto * 0.56, ys = B - (as / m.alto) * h, lw = F(3.5, 3), st = F(4, 3);
      let o = rect(x + w * 0.04, ys, lw, B - ys);
      o += poli([[x + w - lw * 1.1, B], [x + w, B], [x + w - lw * 0.9, y], [x + w - lw * 2, y]]);
      o += rect(x, ys - st / 2, w - lw * 0.9, st, 1.5);
      if (f === 'sillon-lado') o += rect(x, ys - h * 0.22, w - lw * 1.4, F(4, 3), 2);
      o += lin(x + w * 0.04 + lw, ys + (B - ys) * 0.6, x + w - lw * 1.1, ys + (B - ys) * 0.6, 'dib-fino');
      return o;
    }
    case 'banco': case 'banco-lado': {
      const st = Math.max(3, h * 0.12), lado = f === 'banco-lado', i = lado ? 0.18 : 0.08, lw = F(5, 3);
      let o = rect(x, y, w, st, 2);
      [[x + w * i, -1], [x + w * (1 - i), 1]].forEach(([px, d]) => { o += poli([[px - lw / 2, y + st], [px + lw / 2, y + st], [px + lw / 2 + d * w * 0.05, B], [px - lw / 2 + d * w * 0.05, B]]); });
      o += lin(x + w * i + lw, y + st + (h - st) * 0.62, x + w * (1 - i) - lw, y + st + (h - st) * 0.62, 'dib-fino');
      if (m.tejido) for (let k = x + 6; k < x + w - 4; k += 6) o += lin(k, y + 1.5, k, y + st - 1.5, 'dib-fino');
      return o;
    }
    case 'taburete': {
      const st = Math.max(4, h * 0.11), lw = F(3.5, 3);
      let o = lin(cx, y + st, cx, B, 'dib-fino') + lin(cx + lw, y + st, cx + lw * 0.6, B, 'dib-fino');
      o += poli([[x + w * 0.16, y + st], [x + w * 0.16 + lw, y + st], [x + w * 0.06 + lw, B], [x + w * 0.06, B]]);
      o += poli([[x + w * 0.84 - lw, y + st], [x + w * 0.84, y + st], [x + w * 0.94, B], [x + w * 0.94 - lw, B]]);
      return o + rect(x, y, w, st, st / 2);
    }
    /* ---- mesas ---- */
    case 'mesa': case 'mesa-lado': case 'escritorio': case 'escritorio-lado': {
      const tt = F(4, 3), lw = F(7, 4), lado = f.endsWith('lado');
      let o = rect(x, y, w, tt, 1.5);
      if (f === 'mesa') {
        [x + w * 0.05, x + w * 0.95 - lw].forEach((px) => { o += poli([[px, y + tt], [px + lw, y + tt], [px + lw * 0.85, B], [px + lw * 0.15, B]]); });
        o += lin(x + w * 0.05 + lw, y + tt + F(8, 5), x + w * 0.95 - lw, y + tt + F(8, 5), 'dib-fino');
      } else if (f === 'mesa-lado') {
        o += poli([[x + w * 0.16, y + tt], [x + w * 0.16 + lw, y + tt], [x + w * 0.05 + lw, B], [x + w * 0.05, B]]);
        o += poli([[x + w * 0.84 - lw, y + tt], [x + w * 0.84, y + tt], [x + w * 0.95, B], [x + w * 0.95 - lw, B]]);
        o += lin(x + w * 0.12 + lw, y + tt + (h - tt) * 0.66, x + w * 0.88 - lw, y + tt + (h - tt) * 0.66, 'dib-fino');
      } else {
        const lw2 = F(4, 3);
        [x + w * 0.03, x + w * 0.97 - lw2].forEach((px) => { o += rect(px, y + tt, lw2, h - tt); });
        if (!lado) { o += rect(x + w * 0.36, y + tt, w * 0.3, h * 0.13, 1, 'dib-fino') + lin(cx + w * 0.01 - 6, y + tt + h * 0.065, cx + w * 0.01 + 6, y + tt + h * 0.065); }
        o += lin(x + w * 0.03 + lw2, y + tt + F(6, 4), x + w * 0.97 - lw2, y + tt + F(6, 4), 'dib-fino');
      }
      return o;
    }
    case 'mesa-centro': case 'mesa-auxiliar': case 'mesa-nido': {
      const caja = (bx, bw, bh, c) => {
        const tt = Math.max(3, f === 'mesa-centro' ? bh * 0.13 : F(3, 3)), lw = F(4, 3), by = B - bh;
        let o = rect(bx, by, bw, tt, 1.5, c) + rect(bx + bw * 0.03, by + tt, lw, bh - tt, 0, c) + rect(bx + bw * 0.97 - lw, by + tt, lw, bh - tt, 0, c);
        if (f !== 'mesa-nido') o += rect(bx + bw * 0.03 + lw, B - bh * (f === 'mesa-centro' ? 0.26 : 0.36), bw * 0.94 - lw * 2, Math.max(2, F(2.5)), 0, c);
        return o;
      };
      if (f !== 'mesa-nido') return caja(x, w, h, 'dib-pieza');
      return caja(x + w * 0.125, w * 0.75, h * 0.8, 'dib-fino') + caja(x + w * 0.065, w * 0.87, h * 0.9, 'dib-fino') + caja(x, w, h, 'dib-pieza');
    }
    case 'mesa-redonda': {
      const tt = F(3, 3);
      return rect(cx - w * 0.06, y + tt, w * 0.12, h - tt - F(2.5, 3)) + rect(x + w * 0.3, B - F(2.5, 3), w * 0.4, F(2.5, 3), 2) + rect(x, y, w, tt, 1.5);
    }
    case 'planta-redonda': return ell(cx, y + h / 2, w / 2, h / 2) + (m.base ? ell(cx, y + h / 2, w * 0.2, h * 0.2, 'dib-oculta') : '');
    case 'cilindro': return rect(x, y, w, h, 2) + rect(x - 1, y, w + 2, F(1.2, 2), 1) + [0.3, 0.55, 0.8].map((k) => lin(x + 3, y + h * k, x + w - 3, y + h * k, 'dib-fino')).join('');
    /* ---- guardado ---- */
    case 'estanteria': {
      const pw = F(2.5, 3), tb = F(2.5, 2);
      let o = rect(x, y, pw, h) + rect(x + w - pw, y, pw, h) + rect(x + pw, y, w - pw * 2, tb);
      [0.03, 0.22, 0.42, 0.6, 0.8].forEach((k) => { o += rect(x + pw, B - h * k - tb, w - pw * 2, tb); });
      return o;
    }
    case 'estanteria-modulos': {
      const pl = h * 0.06, bh = h - pl, by = y;
      let o = rect(x, by, w, bh) + rect(x + w * 0.04, B - pl, F(4, 3), pl) + rect(x + w * 0.96 - F(4, 3), B - pl, F(4, 3), pl);
      o += lin(x + w / 3, by, x + w / 3, by + bh) + lin(x + (2 * w) / 3, by, x + (2 * w) / 3, by + bh) + lin(x, by + bh / 2, x + w, by + bh / 2);
      [[0, 0], [2, 1]].forEach(([c, r]) => { for (let k = 1; k < 6; k++) { const lx = x + (c * w) / 3 + (k * w) / 18; o += lin(lx, by + (r * bh) / 2 + 3, lx, by + ((r + 1) * bh) / 2 - 3, 'dib-fino'); } });
      return o;
    }
    case 'repisa': {
      const tb = F(3, 3), sw = F(2.5, 3);
      let o = '';
      [x + w * 0.1, x + w * 0.9 - sw].forEach((px) => { o += rect(px, y + 4, sw, h - 4 - tb / 2) + `<circle class="dib-pieza" cx="${r1(px + sw / 2)}" cy="${r1(y + 3)}" r="3"/>`; });
      return o + rect(x, B - tb, w, tb, 1);
    }
    case 'repisa-lado': {
      const tb = F(3, 3);
      return lin(x, y - 6, x, B + 6, 'dib-oculta') + lin(x + 1, y + 3, x + w - 2, B - tb) + lin(x + 3, y + 3, x + 3, B - tb, 'dib-fino') + rect(x + 1, B - tb, w - 1, tb, 1);
    }
    case 'aparador': case 'aparador-cajones': case 'comoda': case 'mueble-lado': {
      const pl = h * (f === 'aparador-cajones' ? 0.22 : f === 'comoda' ? 0.07 : 0.13), bh = h - pl, lw = F(4, 3);
      let o = rect(x + w * 0.04, y + bh, lw, pl) + rect(x + w * 0.96 - lw, y + bh, lw, pl);
      o += rect(x, y, w, bh, 1.5);
      if (f === 'aparador') {
        for (let k = 1; k < 4; k++) o += lin(x + (k * w) / 4, y + 3, x + (k * w) / 4, y + bh - 3);
        const paso = Math.max(5, F(6));
        for (let lx = x + paso; lx < x + w - 2; lx += paso) if (Math.abs(((lx - x) % (w / 4))) > 3) o += lin(lx, y + bh * 0.08, lx, y + bh * 0.92, 'dib-fino');
      } else if (f === 'aparador-cajones') {
        const fy = y + bh * 0.3;
        o += lin(x, fy, x + w, fy) + lin(x + w / 3, y, x + w / 3, fy) + lin(x + (2 * w) / 3, y, x + (2 * w) / 3, fy) + lin(cx, fy, cx, y + bh);
        [1, 3, 5].forEach((k) => { o += lin(x + (k * w) / 6 - 5, y + bh * 0.15, x + (k * w) / 6 + 5, y + bh * 0.15, 'dib-fino'); });
        o += lin(cx - 6, y + bh * 0.62, cx - 6, y + bh * 0.72, 'dib-fino') + lin(cx + 6, y + bh * 0.62, cx + 6, y + bh * 0.72, 'dib-fino');
      } else if (f === 'comoda') {
        o += lin(cx, y, cx, y + bh) + lin(x, y + bh / 3, x + w, y + bh / 3) + lin(x, y + (2 * bh) / 3, x + w, y + (2 * bh) / 3);
        [0, 1, 2].forEach((r) => [0.25, 0.75].forEach((c) => { o += rect(x + w * c - 6, y + (r * bh) / 3 + bh / 6 - 2, 12, 4, 2, 'dib-fino'); }));
      }
      return o;
    }
    /* ---- iluminación ---- */
    case 'colgante': case 'colgante-doble': case 'campana': case 'pantalla': case 'pantalla-campana': {
      let o = '';
      if (['colgante', 'colgante-doble', 'campana'].includes(f)) o += lin(cx, y - 34, cx, y + 2) + rect(cx - 9, y - 38, 18, 4, 1);
      if (f === 'colgante-doble') {
        const pi = PERFILES.domo();
        return o + perfil(x + w * 0.24, y + h * 0.22, w * 0.52, h * 0.78, PERFILES.domo(), { boca: false }) + ell(cx, B, w * 0.26 - 1, Math.max(2, w * 0.03), 'dib-fino') + perfil(x, y, w, h * 0.62, pi, { boca: false }) + bandas(x, y, w, h * 0.62, pi, [0.3, 0.6]);
      }
      const pts = f.includes('campana') ? PERFILES.campana() : PERFILES.domo();
      o += perfil(x, y, w, h, pts, { boca: false });
      if (!f.includes('campana')) o += bandas(x, y, w, h, pts, [0.25, 0.5, 0.75]);
      o += ell(cx, B, w / 2 - 1, Math.max(2, w * 0.05), 'dib-fino');
      return o;
    }
    case 'lampara-mesa': case 'lampara-ceramica': {
      const bh = h * 0.56, sh = h * 0.38;
      const base = perfil(x + w * 0.2, B - bh, w * 0.6, bh, f === 'lampara-mesa' ? PERFILES.baseLampara() : PERFILES.baseCeramica(), { boca: false });
      return base + rect(cx - 3, y + sh, 6, h - sh - bh + 1) + poli([[x + w * 0.17, y], [x + w * 0.83, y], [x + w, y + sh], [x, y + sh]]);
    }
    case 'lampara-hongo': {
      const ch = h * 0.42;
      return rect(x + w * 0.2, B - h * 0.06, w * 0.6, h * 0.06, 2) + rect(cx - w * 0.14, y + ch - 1, w * 0.28, h - ch - h * 0.06 + 1) +
        pth(`M${r1(x)} ${r1(y + ch)} A${r1(w / 2)} ${r1(ch)} 0 0 1 ${r1(x + w)} ${r1(y + ch)} Z`) + ell(cx, y + ch, w / 2, Math.max(2, w * 0.05), 'dib-fino');
    }
    case 'lampara-brazo': {
      const bh = h * 0.1, rx0 = x + w * 0.3;
      return rect(x, B - bh, w, bh, 2) + lin(rx0, B - bh, rx0, y + h * 0.36) + lin(rx0, y + h * 0.36, x + w * 0.7, y + h * 0.01) +
        poli([[x + w * 0.6, y], [x + w * 0.8, y], [x + w * 1.0, y + h * 0.2], [x + w * 0.4, y + h * 0.2]]) + lin(x + w * 0.62, y + h * 0.04, x + w * 0.78, y + h * 0.04, 'dib-fino');
    }
    case 'lampara-tripode': {
      const sh = h * 0.2, ap = y + sh + 4;
      return lin(cx, ap, cx, B, 'dib-fino') + lin(cx, ap, x + w * 0.08, B) + lin(cx, ap, x + w * 0.92, B) +
        poli([[x + w * 0.12, y], [x + w * 0.88, y], [x + w, y + sh], [x, y + sh]]) + [0.33, 0.66].map((k) => lin(x + w * 0.06, y + sh * k, x + w * 0.94, y + sh * k, 'dib-fino')).join('');
    }
    case 'lampara-lectura': {
      const bh = F(2.5, 3), px = x + w * 0.35;
      return rect(x, B - bh, w, bh, 2) + lin(px, B - bh, px, y + h * 0.14) + lin(px, y + h * 0.14, x + w * 0.88, y + h * 0.04) +
        poli([[x + w * 0.74, y], [x + w * 1.02, y], [x + w * 1.14, y + h * 0.12], [x + w * 0.62, y + h * 0.12]]);
    }
    case 'lampara-globo': {
      const bh = F(3, 3);
      return rect(x + w * 0.1, B - bh, w * 0.8, bh, 2) + rect(cx - w * 0.07, y + w - 2, w * 0.14, h - w - bh + 2) + `<circle class="dib-pieza" cx="${r1(cx)}" cy="${r1(y + w / 2)}" r="${r1(w / 2)}"/>`;
    }
    case 'aplique': case 'aplique-lado': {
      if (f === 'aplique-lado') return rect(x, y + h * 0.25, w * 0.14, h * 0.75, 1) + lin(x + w * 0.14, y + h * 0.5, x + w * 0.62, y + h * 0.5) + perfil(x + w * 0.38, y, w * 0.62, h * 0.48, PERFILES.cuenco());
      return rect(x + w * 0.18, y + h * 0.25, w * 0.64, h * 0.75, 2) + lin(cx, y + h * 0.48, cx, y + h * 0.58) + perfil(x, y, w, h * 0.48, PERFILES.cuenco());
    }
    case 'aplique-abanico': return pth(`M${r1(x)} ${r1(y)} L${r1(x + w)} ${r1(y)} Q${r1(x + w)} ${r1(B)} ${r1(cx)} ${r1(B)} Q${r1(x)} ${r1(B)} ${r1(x)} ${r1(y)} Z`) + [0.25, 0.5, 0.75].map((k) => lin(x + w * k, y + 2, cx, B - 4, 'dib-fino')).join('');
    case 'aplique-abanico-lado': return lin(x, y - 4, x, B + 4, 'dib-oculta') + pth(`M${r1(x)} ${r1(y)} L${r1(x + w)} ${r1(y)} Q${r1(x + w)} ${r1(B)} ${r1(x)} ${r1(B)} Z`);
    case 'farol': {
      const rt = h * 0.18, pb = h * 0.07;
      return poli([[x, y + rt], [cx, y + h * 0.07], [x + w, y + rt]]) + `<circle class="dib-pieza" cx="${r1(cx)}" cy="${r1(y + h * 0.035)}" r="${r1(Math.max(3, h * 0.035))}"/>` +
        rect(x + w * 0.06, y + rt, w * 0.88, h - rt - pb) + rect(x, B - pb, w, pb, 1) + rect(x + w * 0.18, y + rt + 4, w * 0.64, h - rt - pb - 8, 0, 'dib-fino');
    }
    case 'farol-cilindro': {
      const ah = h * 0.18;
      return pth(`M${r1(x + w * 0.18)} ${r1(y + ah)} Q${r1(cx)} ${r1(y - ah * 0.9)} ${r1(x + w * 0.82)} ${r1(y + ah)}`) + rect(x, y + ah, w, h - ah, 3) + ell(cx, y + ah, w / 2, Math.max(2, w * 0.07), 'dib-fino') + rect(cx - w * 0.16, B - h * 0.38, w * 0.32, h * 0.34, 1, 'dib-fino');
    }
    case 'farol-tejido': {
      const pts = PERFILES.farol(), lh = h * 0.12;
      return pth(`M${r1(cx - w * 0.12)} ${r1(y + lh)} Q${r1(cx)} ${r1(y - lh * 0.6)} ${r1(cx + w * 0.12)} ${r1(y + lh)}`) + perfil(x, y + lh, w, h - lh, pts) + bandas(x, y + lh, w, h - lh, pts, [0.2, 0.4, 0.6, 0.8]);
    }
    /* ---- objetos de revolución ---- */
    case 'jarron': case 'jarron-alto': case 'vasija': case 'florero': case 'botella': case 'cuenco': case 'vaso': case 'cesto': case 'cesta-baja': case 'funda': {
      const pts = PERFILES[f](m.boca && m.diametro ? m.boca / m.diametro : undefined);
      let o = perfil(x, y, w, h, pts);
      if (['cesto', 'cesta-baja', 'funda'].includes(f)) o += bandas(x, y, w, h, pts, f === 'cesta-baja' ? [0.33, 0.66] : [0.2, 0.4, 0.6, 0.8]);
      if (m.asas) [-1, 1].forEach((d) => { o += rect(cx + d * w * 0.3 - w * 0.08, y + h * 0.08, w * 0.16, h * 0.06, h * 0.03, 'dib-fino'); });
      if (f === 'vaso') o += lin(x + w * 0.1, B - h * 0.1, x + w * 0.9, B - h * 0.1, 'dib-fino');
      return o;
    }
    case 'jarra': {
      const bw = w * 0.76;
      return pth(`M${r1(x + bw - 1)} ${r1(y + h * 0.18)} C${r1(x + w + 2)} ${r1(y + h * 0.16)} ${r1(x + w + 2)} ${r1(y + h * 0.62)} ${r1(x + bw - 2)} ${r1(y + h * 0.7)}`) +
        pth(`M${r1(x + bw - 1)} ${r1(y + h * 0.26)} C${r1(x + w - 6)} ${r1(y + h * 0.26)} ${r1(x + w - 6)} ${r1(y + h * 0.56)} ${r1(x + bw - 2)} ${r1(y + h * 0.61)}`) +
        perfil(x, y, bw, h, [[0.86, 0], [0.92, 0.4], [0.88, 0.86], [1, 1]]);
    }
    case 'mortero': {
      const pts = PERFILES.mortero();
      return perfil(x, y, w, h, pts) + pth(`M${r1(x + w * 0.1)} ${r1(y + 2)} Q${r1(cx)} ${r1(y + h * 1.15)} ${r1(x + w * 0.9)} ${r1(y + 2)}`, 'dib-oculta');
    }
    case 'mano': return pth(`M${r1(x + h / 2)} ${r1(y + h * 0.18)} L${r1(x + w - h * 0.6)} ${r1(y)} A${r1(h / 2)} ${r1(h / 2)} 0 0 1 ${r1(x + w - h * 0.6)} ${r1(B)} L${r1(x + h / 2)} ${r1(B - h * 0.18)} A${r1(h * 0.32)} ${r1(h * 0.32)} 0 0 1 ${r1(x + h / 2)} ${r1(y + h * 0.18)} Z`);
    case 'portavelas': return rect(x, B - h * 0.26, w, h * 0.26, Math.min(3, h * 0.12)) + rect(x + w * 0.32, y, w * 0.36, h * 0.76, 1.5) + lin(x + w * 0.32, y + h * 0.12, x + w * 0.68, y + h * 0.12, 'dib-fino');
    case 'candelabro': return rect(x, B - h * 0.1, w, h * 0.1, 2) + rect(cx - w * 0.07, y + h * 0.15, w * 0.14, h * 0.76) + rect(cx - w * 0.22, y, w * 0.44, h * 0.15, 1.5);
    case 'velas': {
      const d = m.diametro * s, g = d * 0.6, mh = Math.max(4, h * 0.05);
      let o = '';
      for (let k = 0; k < 3; k++) { const vx = x + k * (d + g); o += lin(vx + d / 2, y, vx + d / 2, y + mh, 'dib-fino') + pth(`M${r1(vx)} ${r1(B)} L${r1(vx)} ${r1(y + mh + d * 0.6)} Q${r1(vx + d / 2)} ${r1(y + mh - d * 0.2)} ${r1(vx + d)} ${r1(y + mh + d * 0.6)} L${r1(vx + d)} ${r1(B)} Z`); }
      return o + rect(x - 2, y + h * 0.48, w + 4, h * 0.1, 1, 'dib-fino');
    }
    /* ---- piezas planas ---- */
    case 'fuente': return pth(`M${r1(x)} ${r1(y)} Q${r1(x + w * 0.02)} ${r1(B)} ${r1(x + w * 0.15)} ${r1(B)} L${r1(x + w * 0.85)} ${r1(B)} Q${r1(x + w * 0.98)} ${r1(B)} ${r1(x + w)} ${r1(y)} Z`);
    case 'fuente-planta': return ell(cx, y + h / 2, w / 2, h / 2) + ell(cx, y + h / 2, w / 2 - F(2.5, 4), h / 2 - F(2.5, 4), 'dib-fino');
    case 'bandeja': return rect(x, y, w, h, 1) + lin(x + F(2, 4), y + Math.max(1, h * 0.4), x + w - F(2, 4), y + Math.max(1, h * 0.4), 'dib-oculta');
    case 'bandeja-planta': return rect(x, y, w, h, 3) + rect(x + F(2, 4), y + F(2, 4), w - F(2, 4) * 2, h - F(2, 4) * 2, 2, 'dib-fino');
    case 'sujetalibros': return poli([[x, B], [x, y + h * 0.55], [x + w * 0.32, y + h * 0.14], [x + w * 0.48, y], [x + w * 0.62, y + h * 0.18], [x + w, y + h * 0.46], [x + w, B]]) + lin(x + 2, B - 3, x + w - 2, B - 3, 'dib-fino');
    /* ---- textiles (vista superior) ---- */
    case 'manta': case 'alfombra': case 'camino': case 'tapiz': case 'individual': {
      const horiz = w > h, fl = m.flecos ? Math.min(10, Math.max(4, F(6))) : 0;
      let o = '';
      if (fl) {
        const paso = 5;
        if (horiz) for (let k = y + 3; k < B - 2; k += paso) o += lin(x, k, x + fl, k, 'dib-fino') + lin(x + w - fl, k, x + w, k, 'dib-fino');
        else for (let k = x + 3; k < x + w - 2; k += paso) o += lin(k, B - fl, k, B, 'dib-fino') + (f === 'tapiz' ? '' : lin(k, y, k, y + fl, 'dib-fino'));
      }
      const bx = horiz ? x + fl : x, by = horiz ? y : (f === 'tapiz' ? y : y + fl), bw = horiz ? w - fl * 2 : w, bh = horiz ? h : h - fl * (f === 'tapiz' ? 1 : 2);
      o += rect(bx, by, bw, bh, 1.5);
      if (f === 'alfombra' || f === 'camino') { const i = Math.min(bw, bh) * 0.1; o += rect(bx + i, by + i, bw - i * 2, bh - i * 2, 0, 'dib-fino'); }
      if (f === 'manta') [0.12, 0.16, 0.84, 0.88].forEach((k) => { o += horiz ? lin(bx + bw * k, by + 2, bx + bw * k, by + bh - 2, 'dib-fino') : lin(bx + 2, by + bh * k, bx + bw - 2, by + bh * k, 'dib-fino'); });
      if (f === 'tapiz') { [0.3, 0.5, 0.7].forEach((k) => { o += lin(bx + 2, by + bh * k, bx + bw - 2, by + bh * k, 'dib-fino'); }); o += rect(x - w * 0.05, y - F(3, 4), w * 1.1, F(3, 4), 1) + pth(`M${r1(x - w * 0.02)} ${r1(y - F(3, 4))} L${r1(cx)} ${r1(y - 26)} L${r1(x + w * 1.02)} ${r1(y - F(3, 4))}`, 'dib-fino'); }
      if (f === 'individual') o += rect(bx + F(1.5, 4), by + F(1.5, 4), bw - F(1.5, 4) * 2, bh - F(1.5, 4) * 2, 1, 'dib-oculta');
      return o;
    }
    case 'individual-redondo': return [1, 0.75, 0.5, 0.25].map((k, i) => ell(cx, y + h / 2, (w / 2) * k, (h / 2) * k, i ? 'dib-fino' : 'dib-pieza')).join('');
    case 'cojin': {
      const k = 0.05;
      const almohada = (ix, iy, iw, ih, c) => pth(`M${r1(ix)} ${r1(iy)} Q${r1(ix + iw / 2)} ${r1(iy + ih * k)} ${r1(ix + iw)} ${r1(iy)} Q${r1(ix + iw - iw * k)} ${r1(iy + ih / 2)} ${r1(ix + iw)} ${r1(iy + ih)} Q${r1(ix + iw / 2)} ${r1(iy + ih - ih * k)} ${r1(ix)} ${r1(iy + ih)} Q${r1(ix + iw * k)} ${r1(iy + ih / 2)} ${r1(ix)} ${r1(iy)} Z`, c);
      let o = almohada(x, y, w, h, 'dib-pieza') + almohada(x + w * 0.07, y + h * 0.07, w * 0.86, h * 0.86, 'dib-oculta');
      if (m.franja) o += lin(x + w * 0.04, y + h * 0.42, x + w * 0.96, y + h * 0.42, 'dib-fino') + lin(x + w * 0.04, y + h * 0.58, x + w * 0.96, y + h * 0.58, 'dib-fino');
      return o;
    }
    default: return rect(x, y, w, h, 2);
  }
}

/** Vistas de cada tipo de pieza: medidas en cm de la caja y cotas a mostrar. */
function vistasDe(p) {
  const m = p.medidas || {}, f = p.forma;
  const c = (n) => cifra(n), dia = (n) => 'Ø ' + cifra(n);
  const V = (tit, forma, w, h, cw, ch, extra = {}) => ({ tit, forma, w, h, cw, ch, ...extra });
  if (m.piezas) {
    const fp = f === 'juego' ? ['jarron', 'cuenco', 'botella'] : ['cesto', 'cesto'];
    return m.piezas.map((x, i) => V(x.nombre, fp[i] || 'jarron', x.diametro, x.alto, dia(x.diametro), c(x.alto)));
  }
  const ext = { flecos: /manta|alfombra|camino/.test(f) && !/totora/i.test(p.material), tejido: p.id === 'banco-yotala', franja: p.id === 'cojin-tarabuco', base: f === 'mesa-redonda', asas: p.id === 'cesto-totora' };
  Object.assign(m, ext);
  const lado = (forma) => (m.fondo != null ? [V('Lateral', forma, m.fondo, m.alto, c(m.fondo), null)] : []);
  switch (f) {
    case 'silla': case 'sillon': return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado(f + '-lado')];
    case 'banco': return [V('Frente', 'banco', m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado('banco-lado')];
    case 'mesa': case 'escritorio': return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado(f + '-lado')];
    case 'mesa-centro': case 'mesa-auxiliar': case 'mesa-nido': return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado(f)];
    case 'estanteria': case 'estanteria-modulos': case 'aparador': case 'aparador-cajones': case 'comoda':
      return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado(f === 'estanteria' ? 'estanteria-lado' : 'mueble-lado')];
    case 'repisa': return [V('Frente', 'repisa', m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado('repisa-lado')];
    case 'mesa-redonda': return [V('Frente', f, m.diametro, m.alto, dia(m.diametro), c(m.alto)), V('Planta', 'planta-redonda', m.diametro, m.diametro, null, null)];
    case 'aplique': case 'aplique-abanico': return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado(f + '-lado')];
    case 'farol': return [V('Frente', f, m.ancho, m.alto, `${c(m.ancho)} × ${c(m.fondo)}`, c(m.alto))];
    case 'fuente': case 'bandeja': return [V('Planta', f + '-planta', m.ancho, m.fondo, c(m.ancho), c(m.fondo)), V('Perfil', f, m.ancho, m.alto, null, c(m.alto))];
    case 'sujetalibros': return [V('Frente', f, m.ancho, m.alto, c(m.ancho), c(m.alto)), V('Lateral', 'caja', m.fondo, m.alto, c(m.fondo), null)];
    case 'mortero': return [V('Frente', f, m.diametro, m.alto, dia(m.diametro), c(m.alto)), ...(m.mano ? [V('Mano', 'mano', m.mano, Math.max(3.5, m.mano * 0.26), c(m.mano), null)] : [])];
    case 'velas': return [V('Frente', f, m.diametro * 4.2, m.alto, dia(m.diametro), c(m.alto), { cwSpan: [0, m.diametro] })];
    case 'jarra': return [V('Frente', f, m.diametro / 0.76, m.alto, dia(m.diametro), c(m.alto), { cwSpan: [0, m.diametro] })];
    case 'manta': case 'alfombra': case 'tapiz': case 'camino': case 'individual': case 'cojin': {
      const horiz = f === 'camino' || (f === 'cojin' && m.largo > m.ancho);
      const [w, h] = horiz ? [m.largo, m.ancho] : [m.ancho, m.largo];
      return [V('Vista superior', f === 'cojin' ? 'cojin' : f, w, h, c(w), c(h), f === 'tapiz' ? { tit: 'Frente', arriba: 30 } : {})];
    }
    case 'individual-redondo': return [V('Vista superior', f, m.diametro, m.diametro, dia(m.diametro), null)];
    default: {
      if (m.diametro != null) {
        const arriba = ['colgante', 'colgante-doble', 'campana'].includes(f) ? 40 : 0;
        const forma = f === 'lampara-mesa' && /ceramica/i.test(sinT(p.material)) ? 'lampara-ceramica' : f;
        const tw = PERFILES[forma] ? tMax(PERFILES[forma]()) : null;
        return [V('Frente', forma, m.diametro, m.alto, dia(m.diametro), c(m.alto), { arriba, anchoEn: tw })];
      }
      if (m.ancho != null && m.alto != null) return [V('Frente', 'caja', m.ancho, m.alto, c(m.ancho), c(m.alto)), ...lado('caja')];
      return [];
    }
  }
}
const sinT = (x) => String(x || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** Dibuja las vistas a la medida real del contenedor, para que textos y trazos tengan siempre el mismo tamaño en pantalla. */
function pintarDibujo(lienzo, p) {
  const vistas = vistasDe(p).filter((v) => v.w > 0 && v.h > 0);
  if (!vistas.length) { lienzo.closest('.ficha-dibujo')?.setAttribute('hidden', ''); return; }
  const CW = Math.max(260, Math.floor(lienzo.clientWidth || 320));
  const movil = CW < 480;
  const IZQ = 46, IZQ0 = 10, DER = 14, GAP = 28, TIT = 34, ABAJO = 48;
  const izq = (v) => (v.ch ? IZQ : IZQ0);
  const altoMax = Math.max(...vistas.map((v) => v.h));
  const hTope = (movil ? 210 : 270) * (altoMax < 40 ? 0.82 : 1);
  // escala única para todas las vistas (las proporciones entre vistas se mantienen)
  const sumW = vistas.reduce((a, v) => a + v.w, 0);
  const margenH = vistas.reduce((a, v) => a + izq(v) + DER, 0) + GAP * (vistas.length - 1);
  const sH = Math.min((CW - margenH) / sumW, hTope / altoMax);
  const sV = Math.min(Math.min(...vistas.map((v) => (CW - izq(v) - DER) / v.w)), hTope / altoMax);
  const apilar = movil && vistas.length > 1 && sH < sV * 0.72;
  const s = apilar ? sV : sH;
  const arriba = Math.max(0, ...vistas.map((v) => v.arriba || 0));
  let out = '', H = 0;
  const cota = (v, x, y, w, h) => {
    let o = '';
    if (v.cw) {
      const [a, b] = v.cwSpan ? [x + v.cwSpan[0] * s, x + v.cwSpan[1] * s] : [x, x + w];
      const yc = y + h + 18, yr = v.anchoEn != null ? y + h - v.anchoEn * h : y + h + 4;
      o += lin(a, yr, a, yc + 5, 'dib-ext') + lin(b, yr, b, yc + 5, 'dib-ext') + lin(a, yc, b, yc, 'dib-cota') + lin(a - 4, yc + 4, a + 4, yc - 4, 'dib-cota') + lin(b - 4, yc + 4, b + 4, yc - 4, 'dib-cota');
      o += `<text class="dib-txt" x="${r1((a + b) / 2)}" y="${r1(yc + 19)}" text-anchor="middle">${esc(v.cw)}</text>`;
    }
    if (v.ch) {
      const xc = x - 20;
      o += lin(x - 3, y, xc - 5, y, 'dib-ext') + lin(x - 3, y + h, xc - 5, y + h, 'dib-ext') + lin(xc, y, xc, y + h, 'dib-cota') + lin(xc - 4, y + 4, xc + 4, y - 4, 'dib-cota') + lin(xc - 4, y + h + 4, xc + 4, y + h - 4, 'dib-cota');
      o += `<text class="dib-txt" transform="translate(${r1(xc - 8)} ${r1(y + h / 2)}) rotate(-90)" text-anchor="middle">${esc(v.ch)}</text>`;
    }
    return o;
  };
  const vista = (v, x, y, w, h) => `<g><text class="dib-tit" x="${r1(x + w / 2)}" y="${r1(y - (v.arriba ? v.arriba + 8 : 0) - 18)}" text-anchor="middle">${esc(v.tit)}</text>${silueta(v.forma, x, y, w, h, s, p.medidas || {})}${cota(v, x, y, w, h)}</g>`;
  if (!apilar) {
    const total = vistas.reduce((a, v) => a + izq(v) + v.w * s + DER, 0) + GAP * (vistas.length - 1);
    let x = Math.max(0, (CW - total) / 2);
    const suelo = TIT + arriba + altoMax * s;
    vistas.forEach((v) => { x += izq(v); const w = v.w * s, h = v.h * s; out += vista(v, x, suelo - h, w, h); x += w + DER + GAP; });
    H = suelo + ABAJO;
  } else {
    let y = 0;
    vistas.forEach((v) => {
      const w = v.w * s, h = v.h * s, x = Math.max(izq(v), (CW - w) / 2 + (v.ch ? 14 : 0));
      const top = y + TIT + (v.arriba || 0);
      out += vista(v, x, top, w, h);
      y = top + h + (v.cw ? ABAJO : 18) + 6;
    });
    H = y;
  }
  const etiqueta = filasMedidas(p).map(([k, val]) => `${k} ${val}`).join(', ');
  lienzo.innerHTML = `<svg width="${CW}" height="${Math.ceil(H)}" viewBox="0 0 ${CW} ${Math.ceil(H)}" role="img" aria-label="Dibujo técnico de ${esc(p.nombre)}: ${esc(etiqueta)}">${out}</svg>`;
}

/* ---------- reseñas ---------- */
const CLAVE_RES = 'artefacto.resenas';
const propias = () => { try { return JSON.parse(localStorage.getItem(CLAVE_RES) || '{}'); } catch { return {}; } };
function distribucion(rating, n) {
  const n5 = Math.min(n, Math.floor(n * Math.max(0, Math.min(1, rating - 4))));
  const rest = n - n5;
  const n4 = rating >= 4 ? Math.round(rest * 0.75) : Math.round(rest * 0.4);
  const n3 = rest - n4;
  return [n5, n4, n3, 0, 0];
}
const estrellasTxt = (r) => '★★★★★'.slice(0, Math.round(r)) + '☆☆☆☆☆'.slice(0, 5 - Math.round(r));

/* ---------- SEO: URL canónica, Open Graph y datos estructurados (schema.org/Product) ---------- */
function seoFicha(p, t) {
  const BASE = 'https://artefacto-delta.vercel.app';
  const url = `${BASE}/producto?id=${encodeURIComponent(p.id)}`;
  const head = document.head;
  const meta = (attr, clave, valor) => {
    let m = head.querySelector(`meta[${attr}="${clave}"]`);
    if (!m) { m = document.createElement('meta'); m.setAttribute(attr, clave); head.appendChild(m); }
    m.setAttribute('content', valor);
  };
  let canon = head.querySelector('link[rel=canonical]');
  if (!canon) { canon = document.createElement('link'); canon.rel = 'canonical'; head.appendChild(canon); }
  canon.href = url;
  meta('property', 'og:title', document.title);
  meta('property', 'og:url', url);
  meta('property', 'og:type', 'product');
  meta('property', 'og:image', BASE + (p.imgs?.[0] || ''));
  const ld = {
    '@context': 'https://schema.org', '@type': 'Product',
    name: p.nombre, sku: `ART-${p.pieza || p.id}`, url,
    image: (p.imgs || []).map((u) => BASE + u),
    description: p.descripcion,
    material: (p.materiales || []).join(', '),
    category: [p.cat, p.sub].filter(Boolean).join(' / '),
    brand: { '@type': 'Brand', name: 'artefacto' },
    manufacturer: t ? { '@type': 'Organization', name: t.nombre, address: { '@type': 'PostalAddress', addressLocality: t.ciudad, addressCountry: 'BO' } } : undefined,
    offers: { '@type': 'Offer', url, priceCurrency: 'BOB', price: p.precio, itemCondition: 'https://schema.org/NewCondition',
      availability: p.estado === 'bajo-pedido' ? 'https://schema.org/PreOrder' : 'https://schema.org/InStock' },
    aggregateRating: p.resenas ? { '@type': 'AggregateRating', ratingValue: p.rating, reviewCount: p.resenas } : undefined
  };
  let s = head.querySelector('script[data-ld="producto"]');
  if (!s) { s = document.createElement('script'); s.type = 'application/ld+json'; s.dataset.ld = 'producto'; head.appendChild(s); }
  s.textContent = JSON.stringify(ld);
}

/* ---------- página ---------- */
function iniciar() {
  const p = porId(qs('id'));
  if (!p) return noEncontrado();
  const cat = CATEGORIAS.find((c) => c.slug === p.cat);
  const sub = cat?.subs?.find((s) => s.slug === p.sub);
  const t = TALLERES.find((x) => x.slug === p.taller);
  document.title = `${p.nombre} · artefacto`;
  document.querySelector('meta[name=description]')?.setAttribute('content', `${p.nombre}, ${HECHO[p.genero || 'f']} a mano por ${t?.nombre || 'un taller boliviano'}${t ? ' en ' + t.ciudad : ''}. ${formatBs(p.precio)}. ${String(p.descripcion || '').slice(0, 110)}`);
  seoFicha(p, t);

  const variantes = (p.variantes || []).filter((v) => v && v.nombre);
  let vSel = 0;
  const imgsDe = (i) => {
    const v = variantes[i];
    const propiasV = v?.imgs?.length ? v.imgs : [];
    const todas = [...propiasV, ...(p.imgs || [])];
    return [...new Set(todas)].slice(0, 6);
  };
  let imgs = imgsDe(0);
  let iImg = 0;
  const etqVar = p.etiquetaVariante || ETQ_VARIANTE[p.cat] || 'Acabado';
  const opc = p.opciones?.valores?.length ? p.opciones : null;
  let opVals = opc ? opc.valores.slice() : [];
  let oSel = 0;
  const opNombre = (i) => opVals[i]?.nombre || '';
  // El recargo de la opción elegida se suma al precio y el carrito lo cobra (cart.add acepta {extra}).
  const extraActual = () => Number(opVals[oSel]?.extra) || 0;
  const precioActual = () => p.precio + extraActual();
  const varianteTxt = () => [variantes[vSel]?.nombre, opc ? `${opc.nombre}: ${opVals[oSel]?.nombre}` : null].filter(Boolean).join(' · ') || null;
  const enStock = p.estado === 'en-stock';
  const rating = Number(p.rating) || 0;
  const nRes = Number(p.resenas) || 0;
  const pasos = pasosDe(p);
  const beneficios = p.beneficios?.length ? p.beneficios.map((b, i) => [[ico.check, ico.tienda, ico.info][i % 3], b.titulo || b[0] || b, b.texto || b[1] || '']) : beneficiosDe(p);
  const coords = t?.coordenadas ? [String(t.ciudadLarga || t.ciudad).toUpperCase(), t.coordenadas] : COORDS[t?.ciudad];
  const g = p.genero || 'f';
  const art = ART[g];
  const verboQuien = `Quién ${PRON[g]} hace`;

  // Detalles: una sola tabla ordenada. Las características «Clave: valor» de los datos son filas; las sueltas van en una fila «Características».
  const pares = (p.detalles || []).map((d) => { const i = String(d).indexOf(': '); return i > 0 && i < 32 ? [d.slice(0, i), mayus(d.slice(i + 2))] : null; });
  const sueltas = (p.detalles || []).filter((d, i) => !pares[i]);
  const filas = pares.filter(Boolean);
  const tiene = (k) => filas.some(([x]) => sinT(x) === k);
  const iMat = filas.findIndex(([k]) => sinT(k) === 'material');
  const material = iMat >= 0 ? filas.splice(iMat, 1)[0] : ['Material', mayus([...new Set(p.materiales || [p.material])].filter((x) => !/^(madera|piedra)$/i.test(x) || (p.materiales || []).length === 1).join(', ').toLowerCase())];
  const acabado = !tiene('acabado') && p.acabado && p.acabado !== 'Natural' && !variantes.length ? ['Acabado', p.acabado] : null;
  const detallesFilas = [
    material,
    acabado,
    variantes.length ? ['Disponible en', variantes.map((v) => v.nombre).join(' · ')] : null,
    ...filas,
    t ? ['Taller', `${t.nombre} · ${t.ciudad}`] : null,
    p.pieza ? ['Pieza', `N.º ${p.pieza}, firmada y numerada`] : null,
  ].filter((x) => x && x[1]);
  const medidasFilas = filasMedidas(p);
  const ambiente = AMBIENTES.find((a) => [].concat(p.ambientes || []).includes(a.slug));

  // Relacionados: mismo ambiente, preferentemente de otras categorías
  const amb = [].concat(p.ambientes || []);
  const candidatos = PRODUCTOS.filter((x) => x.id !== p.id);
  const puntuar = (x) => ([].concat(x.ambientes || []).some((a) => amb.includes(a)) ? 4 : 0) + (x.cat !== p.cat ? 2 : 0) + (x.taller === p.taller ? 1 : 0) + (x.masVendido ? 0.5 : 0);
  let relacionados = [];
  try { relacionados = (relacionadosDe(p.id, 4) || []).filter(Boolean); } catch { relacionados = []; }
  if (relacionados.length < 4) relacionados = [...new Set([...relacionados, ...candidatos.map((x, i) => [x, puntuar(x) - i / 1000]).sort((a, b) => b[1] - a[1]).map((x) => x[0])])].slice(0, 4);
  const verTodo = ambiente ? `/catalogo?ambiente=${encodeURIComponent(ambiente.slug)}` : `/catalogo?cat=${encodeURIComponent(p.cat)}`;

  const resenasBase = [...(propias()[p.id] || []), ...((RESENAS && RESENAS[p.id]) || [])];
  const dist = distribucion(rating, nRes);
  const faq1 = faq1De(p);
  const faqs = [
    faq1,
    ['¿Cómo se calcula el plazo de entrega?', `${enStock ? 'Esta pieza está en stock: sale del taller en 48 horas.' : `Esta pieza se hace a pedido: ${String(p.plazo || 'unas semanas').toLowerCase()}.`} A eso se suman de 2 a 7 días de envío según tu ciudad. Usa «Calcula tu entrega» para ver la fecha estimada.`],
    ['¿Hacen envíos fuera de Santa Cruz?', 'Sí, enviamos a todo Bolivia con transporte asegurado. En Santa Cruz el envío es gratis desde Bs 1.000; en el resto del país cuesta Bs 120 por pedido.'],
    ['¿Cómo se cuida esta pieza?', p.cuidados || 'Límpiala con un paño seco y evita el sol directo y la humedad.'],
    ['¿Puedo verla en el showroom antes de comprar?', 'Sí. En el showroom de Equipetrol (Av. San Martín, Santa Cruz) tenemos piezas de los seis talleres. Escríbenos y te confirmamos si esta pieza está en exhibición.'],
  ];

  main.innerHTML = `
  <div class="contenedor ficha">
    ${breadcrumbs([{ label: 'Inicio', href: '/' }, cat && { label: cat.nombre, href: `/catalogo?cat=${cat.slug}` }, sub && { label: sub.nombre, href: `/catalogo?cat=${cat.slug}&sub=${sub.slug}` }, { label: p.nombre }].filter(Boolean))}
    <a class="ficha-volver" href="${sub ? `/catalogo?cat=${cat.slug}&sub=${sub.slug}` : '/catalogo'}">${ico.izq} ${esc(cat?.nombre || 'Catálogo')}${sub ? ' / ' + esc(sub.nombre) : ''}</a>
    <div class="ficha-top">
      <section class="galeria" aria-label="Fotos de ${esc(p.nombre)}">
        <div class="galeria__principal foto-sellada" tabindex="0" aria-roledescription="carrusel" aria-label="Galería: usa las flechas del teclado para cambiar de foto">
          <div class="galeria__zoom"><img class="galeria__img" src="${esc(imgs[0])}" alt="${esc(p.nombre)}${variantes[0] ? ' · ' + esc(variantes[0].nombre) : ''}" width="768" height="640" fetchpriority="high" decoding="async"></div>
          ${p.pieza ? `<span class="etiqueta-pieza">PIEZA N.º ${esc(p.pieza)}</span>` : ''}
          ${sello({ clase: 'galeria__sello' })}
          <button type="button" class="galeria__acercar" data-lightbox>${ico.lupa} Acercar</button>
          <span class="galeria__contador" aria-live="polite"><span data-i>1</span> / <span data-n>${imgs.length}</span></span>
          <button type="button" class="galeria__flecha galeria__flecha--izq" data-paso="-1" aria-label="Foto anterior">${ico.izq}</button>
          <button type="button" class="galeria__flecha galeria__flecha--der" data-paso="1" aria-label="Foto siguiente">${ico.der}</button>
        </div>
        <div class="galeria__puntos" aria-hidden="true"></div>
        <div class="galeria__miniaturas" role="group" aria-label="Miniaturas"></div>
      </section>

      <section class="ficha-info" aria-label="Datos de la pieza">
        <a class="ficha-info__origen" href="${t ? `/taller?id=${encodeURIComponent(t.slug)}` : '/talleres'}">${ico.pin} ${esc(p.origen)}${t ? ` · ${miles(t.altitud)} m` : ''}</a>
        <h1 class="ficha-info__nombre">${esc(p.nombre)}</h1>
        ${t ? `<p class="ficha-info__por titulo-serif">por <a href="/taller?id=${encodeURIComponent(t.slug)}">${esc(t.nombre)}</a></p>` : ''}
        ${nRes ? `<a class="ficha-info__rating" href="#resenas" aria-label="${dec(rating)} de 5 estrellas, ${nRes} reseñas. Ir a las reseñas"><span class="ficha-estrellas" aria-hidden="true">${estrellasTxt(rating)}</span> <span class="ficha-info__rating-txt">${dec(rating)} · ${nRes} reseñas</span></a>` : ''}
        <div class="ficha-info__precio">
          <span class="ficha-precio" data-precio>${formatBs(p.precio)}</span>
          ${p.precioAntes ? `<s class="ficha-precio-antes">${formatBs(p.precioAntes)}</s>` : ''}
          <span class="ficha-usd" data-usd>≈ USD ${miles(p.precio / USD)}</span>
        </div>
        <p class="ficha-cuotas" data-cuotas>o 3 cuotas sin interés de ${formatBs(Math.ceil(p.precio / 3))} con tarjeta</p>
        <hr class="ficha-sep">
        ${variantes.length ? `
        <fieldset class="ficha-variantes">
          <legend><b>${esc(etqVar)}:</b> <span data-var-nombre>${esc(variantes[0].nombre)}</span></legend>
          <div class="ficha-swatches">
            ${variantes.map((v, i) => `<label class="ficha-swatch">
              <input type="radio" name="variante" value="${i}" ${i === 0 ? 'checked' : ''}>
              <span class="ficha-swatch__c" style="background:${esc(v.hex || '#E3E9E2')}${v.imgs?.[0] && !v.hex ? `;background-image:url('${esc(v.imgs[0])}')` : ''}"></span>
              <span class="ficha-swatch__l">${esc(v.nombre)}</span></label>`).join('')}
          </div></fieldset>` : ''}
        ${opc ? `
        <fieldset class="ficha-opciones">
          <legend><b>${esc(opc.nombre)}:</b> <span data-op-nombre>${esc(opNombre(0))}</span></legend>
          <div class="ficha-opciones__lista">
            ${opVals.map((o, i) => `<label class="ficha-opcion"><input type="radio" name="opcion" value="${i}" ${i === 0 ? 'checked' : ''}><span>${esc(o.nombre)}${o.extra ? ` (+${formatBs(o.extra)})` : ''}</span></label>`).join('')}
          </div>
          <p class="ficha-opciones__nota" data-op-nota hidden></p></fieldset>` : ''}
        <div class="ficha-compra" id="compra">
          ${cantidadHTML(1, { min: 1, max: 20, attrs: 'data-cantidad' })}
          <button type="button" class="btn btn--primario ficha-agregar" data-agregar>Añadir al carrito ${ico.bolsa}</button>
          <button type="button" class="ficha-fav corazon-ficha" data-fav="${esc(p.id)}" aria-pressed="${favs.has(p.id)}" aria-label="${favs.has(p.id) ? 'Quitar de favoritos' : 'Guardar en favoritos'}">${ico.corazon}</button>
        </div>
        <div class="ficha-plazo">
          <div class="ficha-plazo__fila">${ico.reloj}<div>
            <p class="ficha-plazo__tit">${esc(/^(en stock|bajo pedido)/i.test(p.plazo || '') ? p.plazo : (enStock ? 'En stock · sale del taller en 48 horas' : `Bajo pedido · ${String(p.plazo || 'hecha a pedido').replace(/^./, (c) => c.toLowerCase())}`))}</p>
            <p class="ficha-plazo__txt">${enStock ? 'Cada pieza es única: el tono y la textura pueden variar un poco respecto a la foto.' : `Cada pieza se hace al confirmar tu pedido. Te avisamos por WhatsApp al salir del taller.`}</p></div></div>
          <form class="ficha-envio" data-envio>
            <p class="ficha-envio__tit">Calcula tu entrega</p>
            <label for="ciudad-envio" class="ficha-envio__lab">Ciudad de entrega</label>
            <div class="ficha-envio__fila">
              <select id="ciudad-envio" name="ciudad">${CIUDADES.map(([c]) => `<option>${c}</option>`).join('')}</select>
              <button type="submit" class="btn btn--contorno">Calcular</button>
            </div>
            <p class="ficha-envio__res" data-envio-res aria-live="polite"></p>
          </form>
        </div>
        <ul class="ficha-garantias">
          <li><a href="/ayuda#envios">${ico.camion}<span>Envío a todo Bolivia</span></a></li>
          <li><a href="/ayuda#devoluciones">${ico.vuelta}<span>Devolución en 14 días</span></a></li>
          <li><a href="/ayuda#pagos">${ico.qr}<span>Paga con QR</span></a></li>
        </ul>
        <p class="ficha-wa">${ico.wa} <span>¿Dudas con medidas o acabados?</span> <a class="enlace" href="${waLink(`Hola, quiero consultar por ${ART[p.genero || 'f']} ${p.nombre} (${formatBs(p.precio)}).`)}" target="_blank" rel="noopener">Consultar por WhatsApp ${ico.flecha}</a></p>
      </section>
    </div>
  </div>

  <section class="banda ficha-beneficios" aria-label="Por qué esta pieza">
    <ul class="contenedor">${beneficios.map(([i, a, b]) => `<li>${i}<div><p class="ficha-beneficios__tit">${esc(a)}</p><p>${esc(b)}</p></div></li>`).join('')}</ul>
  </section>

  <section class="contenedor seccion ficha-detalles reveal" aria-labelledby="tit-detalles">
    <h2 class="h2" id="tit-detalles">Detalles y medidas</h2>
    <div class="ficha-detalles__grid">
      <div class="ficha-detalles__col">
        <h3 class="ficha-detalles__sub">Detalles</h3>
        ${p.descripcion ? `<p class="ficha-desc">${esc(p.descripcion)}</p>` : ''}
        <dl class="ficha-specs">${detallesFilas.map(([k, v]) => `<div class="ficha-specs__fila"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}${sueltas.length ? `<div class="ficha-specs__fila"><dt>Características</dt><dd><ul class="ficha-specs__lista">${sueltas.map((d) => `<li>${esc(mayus(d))}</li>`).join('')}</ul></dd></div>` : ''}</dl>
        <div class="ficha-acordeones">
          <details class="acordeon">
            <summary>Cuidados</summary>
            <div class="acordeon__cuerpo"><p>${esc(p.cuidados || 'Límpiala con un paño seco y evita el sol directo y la humedad.')}</p>
            <p><a class="enlace" href="/ayuda#cuidados">Guía completa de cuidados ${ico.flecha}</a></p></div>
          </details>
          <details class="acordeon">
            <summary>Envío, entrega y garantía</summary>
            <div class="acordeon__cuerpo"><p>Enviamos a todo Bolivia con seguimiento por WhatsApp. Envío gratis en Santa Cruz desde Bs 1.000; en el resto del país, Bs 120 por pedido. Tienes 14 días para devolver piezas en stock.</p>
            <p><a class="enlace" href="/ayuda#envios">Envíos y plazos ${ico.flecha}</a> · <a class="enlace" href="/ayuda#devoluciones">Devoluciones ${ico.flecha}</a></p></div>
          </details>
          <button type="button" class="ficha-imprimir enlace" data-imprimir>Imprimir ficha técnica</button>
        </div>
      </div>
      <div class="ficha-medidas">
        <h3 class="ficha-detalles__sub">Medidas</h3>
        ${medidasFilas.length ? `<dl class="ficha-medidas__tabla">${medidasFilas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>` : '<p class="ficha-medidas__nota">Consúltanos las medidas por WhatsApp.</p>'}
        ${p.medidasNota ? `<p class="ficha-medidas__nota">${esc(p.medidasNota)}</p>` : ''}
        ${medidasFilas.length ? `<figure class="ficha-dibujo"><div class="ficha-dibujo__lienzo" data-dibujo></div><figcaption>Medidas en cm. Tolerancia ±1 cm por ser hecha a mano.</figcaption></figure>` : ''}
      </div>
    </div>
  </section>

  ${t ? `
  <section class="contenedor seccion ficha-quien reveal" aria-labelledby="tit-quien">
    <div class="ficha-quien__img"><img src="${esc(t.imgs?.[1] || t.img || t.imgs?.[0] || '')}" alt="${esc(t.nombre)} en el taller" loading="lazy" decoding="async"></div>
    <div class="ficha-quien__txt">
      <p class="eyebrow">${verboQuien}</p>
      <h2 class="h2" id="tit-quien">${esc(t.nombre)}</h2>
      ${t.cita ? `<blockquote class="ficha-quien__cita titulo-serif">«${esc(String(t.cita).replace(/^[«"“]|[»"”]$/g, ''))}»</blockquote>
      <p class="ficha-quien__autor">— ${esc(t.autor || 'Taller')}</p>` : ''}
      <div class="ficha-quien__datos">
        <p class="ficha-quien__coord">${esc(coords ? coords[0] : String(t.ciudad).toUpperCase())}${coords ? ' · ' + coords[1] : ''} · ${miles(t.altitud)} m</p>
        <p>${esc(t.oficio || '')}${t.artesanos ? ` · ${t.artesanos} artesanos` : ''} · piezas firmadas y numeradas</p>
      </div>
      <a class="enlace" href="/taller?id=${encodeURIComponent(t.slug)}">Conoce el taller ${ico.flecha}</a>
    </div>
  </section>` : ''}

  <section class="banda ficha-pasos reveal" aria-labelledby="tit-pasos">
    <div class="contenedor">
      <h2 class="h2" id="tit-pasos">Del taller a tu casa</h2>
      <p class="ficha-pasos__sub">Seguimiento por WhatsApp en cada paso.</p>
      <ol class="ficha-pasos__lista">${pasos.map(([a, b, c], i) => `<li class="${i === 0 ? 'is-actual' : ''}"><span class="ficha-pasos__n">${i + 1}</span><p class="ficha-pasos__tit">${esc(a)}</p><p class="ficha-pasos__cuando">${esc(i === 0 && enStock && p.cat === 'mobiliario' ? 'Ya está lista' : b)}</p><p class="ficha-pasos__txt">${esc(c)}</p></li>`).join('')}</ol>
    </div>
  </section>

  <section class="contenedor seccion ficha-resenas" id="resenas" aria-labelledby="tit-resenas">
    <h2 class="h2" id="tit-resenas">Reseñas</h2>
    <div class="ficha-resenas__grid">
      <div class="ficha-resenas__resumen">
        <div class="ficha-resenas__nota"><span class="ficha-resenas__num" data-res-num>${dec(rating)}</span><div><span class="ficha-estrellas" aria-hidden="true">${estrellasTxt(rating)}</span><p data-res-total>${nRes} reseñas</p></div></div>
        <ul class="ficha-resenas__dist" aria-label="Distribución de calificaciones">
          ${dist.map((n, i) => `<li><span>${5 - i} ★</span><span class="ficha-resenas__barra"><span style="width:${nRes ? (n / nRes) * 100 : 0}%"></span></span><span>${n}</span></li>`).join('')}
        </ul>
        <p class="ficha-resenas__sub">Calidad ${dec(Math.min(5, rating + 0.1))} · Fidelidad a la foto ${dec(Math.max(1, rating - 0.1))}</p>
        <button type="button" class="btn btn--contorno" data-escribir aria-expanded="false" aria-controls="form-resena">Escribir una reseña</button>
      </div>
      <div class="ficha-resenas__lista-wrap">
        <div class="ficha-resenas__filtros" role="group" aria-label="Filtrar reseñas">
          <button type="button" class="chip is-activo" data-rf="todas" aria-pressed="true">Todas</button>
          <button type="button" class="chip" data-rf="5" aria-pressed="false">5 estrellas</button>
          <button type="button" class="chip" data-rf="4" aria-pressed="false">4 estrellas o menos</button>
        </div>
        <form class="ficha-resena-form" id="form-resena" hidden novalidate>
          <h3 class="h3">Tu reseña de ${esc(p.nombre)}</h3>
          <fieldset class="ficha-resena-form__estrellas"><legend>Calificación</legend>
            ${[5, 4, 3, 2, 1].map((n) => `<label><input type="radio" name="rating" value="${n}" ${n === 5 ? 'checked' : ''}><span>${'★'.repeat(n)}${'☆'.repeat(5 - n)}</span> <span class="visualmente-oculto">${n} estrellas</span></label>`).join('')}
          </fieldset>
          <div class="ficha-resena-form__fila">
            <div class="campo"><label for="r-nombre">Nombre</label><input id="r-nombre" name="nombre" required maxlength="40" autocomplete="given-name"></div>
            <div class="campo"><label for="r-ciudad">Ciudad</label><input id="r-ciudad" name="ciudad" maxlength="40" placeholder="Santa Cruz"></div>
          </div>
          <div class="campo"><label for="r-titulo">Título</label><input id="r-titulo" name="titulo" maxlength="60" placeholder="Resume tu experiencia"></div>
          <div class="campo"><label for="r-texto">Tu reseña</label><textarea id="r-texto" name="texto" rows="4" required minlength="10" maxlength="600"></textarea></div>
          <p class="ficha-resena-form__error" data-res-error role="alert"></p>
          <div class="ficha-resena-form__acciones"><button type="submit" class="btn btn--primario">Publicar reseña</button><button type="button" class="btn btn--contorno" data-cancelar>Cancelar</button></div>
        </form>
        <ul class="ficha-resenas__lista" data-res-lista></ul>
        <button type="button" class="enlace ficha-resenas__mas" data-res-mas>Ver más reseñas ${ico.flecha}</button>
      </div>
    </div>
  </section>

  ${relacionados.length ? `
  <section class="contenedor seccion ficha-ambiente reveal" aria-labelledby="tit-ambiente">
    <div class="ficha-ambiente__cab">
      <div><h2 class="h2" id="tit-ambiente">Completa el ambiente</h2><p>Piezas que combinan con ${art} ${esc(p.nombre)}.</p></div>
      <a class="enlace" href="${verTodo}">Ver todo ${ico.flecha}</a>
    </div>
    <div class="grilla-productos grilla-productos--4 ficha-ambiente__grid">${relacionados.map((x) => productCard(x)).join('')}</div>
  </section>` : ''}

  <section class="contenedor seccion ficha-faq reveal" aria-labelledby="tit-faq">
    <div class="ficha-faq__intro">
      <h2 class="h2" id="tit-faq">Preguntas frecuentes</h2>
      <p>¿No encuentras tu respuesta? Escríbenos por WhatsApp o visita el showroom en Equipetrol.</p>
      <a class="enlace" href="${waLink(`Hola, tengo una pregunta sobre la pieza ${p.nombre}.`)}" target="_blank" rel="noopener">Hablar con un asesor ${ico.flecha}</a>
    </div>
    <div class="ficha-faq__lista">${faqs.map(([q, a], i) => `<details class="acordeon"${i === 0 ? ' open' : ''}><summary>${esc(q)}</summary><div class="acordeon__cuerpo"><p>${esc(a)}</p></div></details>`).join('')}</div>
  </section>

  <div class="ficha-barra" aria-hidden="true" data-barra>
    <div><p class="ficha-barra__precio" data-barra-precio>${formatBs(p.precio)}</p><p class="ficha-barra__var" data-barra-var>${esc(varianteTxt() || (enStock ? 'En stock' : 'Bajo pedido'))}</p></div>
    <button type="button" class="btn btn--primario" data-agregar tabindex="-1">Añadir al carrito</button>
  </div>

  <dialog class="lightbox" aria-label="Fotos ampliadas de ${esc(p.nombre)}">
    <button type="button" class="lightbox__cerrar" data-cerrar-lb aria-label="Cerrar">${ico.x}</button>
    <button type="button" class="lightbox__flecha lightbox__flecha--izq" data-lb-paso="-1" aria-label="Foto anterior">${ico.izq}</button>
    <img class="lightbox__img" src="" alt="">
    <button type="button" class="lightbox__flecha lightbox__flecha--der" data-lb-paso="1" aria-label="Foto siguiente">${ico.der}</button>
    <p class="lightbox__cont"></p>
  </dialog>`;

  /* ---- galería ---- */
  const gal = main.querySelector('.galeria');
  const principal = gal.querySelector('.galeria__principal');
  const imgEl = gal.querySelector('.galeria__img');
  const zoom = gal.querySelector('.galeria__zoom');
  const minis = gal.querySelector('.galeria__miniaturas');
  const puntos = gal.querySelector('.galeria__puntos');
  const altDe = (i) => `${p.nombre}${variantes[vSel] ? ' · ' + variantes[vSel].nombre : ''} — foto ${i + 1} de ${imgs.length}`;
  function pintarMinis() {
    const th = (src) => String(src).replace('/img/p/', '/img/p/sm/');
    minis.innerHTML = imgs.map((src, i) => `<button type="button" class="galeria__mini${i === iImg ? ' is-activa' : ''}" data-img="${i}" aria-label="Ver foto ${i + 1}" aria-current="${i === iImg}"><img src="${esc(th(src))}" alt="" loading="lazy" decoding="async"></button>`).join('');
    puntos.innerHTML = imgs.map((_, i) => `<span class="${i === iImg ? 'is-activo' : ''}"></span>`).join('');
    gal.querySelector('[data-n]').textContent = imgs.length;
    gal.classList.toggle('galeria--una', imgs.length < 2);
  }
  function mostrar(i) {
    iImg = (i + imgs.length) % imgs.length;
    imgEl.src = imgs[iImg];
    imgEl.alt = altDe(iImg);
    gal.querySelector('[data-i]').textContent = iImg + 1;
    minis.querySelectorAll('.galeria__mini').forEach((b, k) => { b.classList.toggle('is-activa', k === iImg); b.setAttribute('aria-current', k === iImg); });
    puntos.querySelectorAll('span').forEach((s, k) => s.classList.toggle('is-activo', k === iImg));
  }
  pintarMinis();
  imgs.slice(1).forEach((src) => { const im = new Image(); im.src = src; });
  minis.addEventListener('click', (e) => { const b = e.target.closest('[data-img]'); if (b) mostrar(+b.dataset.img); });
  gal.querySelectorAll('[data-paso]').forEach((b) => b.addEventListener('click', () => mostrar(iImg + +b.dataset.paso)));
  principal.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') mostrar(iImg - 1);
    if (e.key === 'ArrowRight') mostrar(iImg + 1);
  });
  // zoom al pasar el mouse (solo punteros finos)
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  zoom.addEventListener('mousemove', (e) => {
    if (!fino.matches) return;
    const r = zoom.getBoundingClientRect();
    imgEl.style.transformOrigin = `${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`;
    zoom.classList.add('is-zoom');
  });
  zoom.addEventListener('mouseleave', () => zoom.classList.remove('is-zoom'));
  // deslizar en móvil
  let x0 = null;
  principal.addEventListener('touchstart', (e) => (x0 = e.touches[0].clientX), { passive: true });
  principal.addEventListener('touchend', (e) => {
    if (x0 == null) return;
    const dx = e.changedTouches[0].clientX - x0;
    if (Math.abs(dx) > 40) mostrar(iImg + (dx < 0 ? 1 : -1));
    x0 = null;
  });
  // lightbox
  const lb = main.querySelector('.lightbox');
  const lbImg = lb.querySelector('.lightbox__img');
  const lbPintar = () => { lbImg.src = imgs[iImg]; lbImg.alt = altDe(iImg); lb.querySelector('.lightbox__cont').textContent = `${iImg + 1} / ${imgs.length}`; };
  gal.querySelector('[data-lightbox]').addEventListener('click', () => { lbPintar(); lb.showModal(); });
  lb.querySelectorAll('[data-lb-paso]').forEach((b) => b.addEventListener('click', () => { mostrar(iImg + +b.dataset.lbPaso); lbPintar(); }));
  lb.querySelector('[data-cerrar-lb]').addEventListener('click', () => lb.close());
  lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
  lb.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { mostrar(iImg - 1); lbPintar(); }
    if (e.key === 'ArrowRight') { mostrar(iImg + 1); lbPintar(); }
  });

  /* ---- variantes ---- */
  main.querySelectorAll('input[name=variante]').forEach((r) => r.addEventListener('change', () => {
    vSel = +r.value;
    main.querySelector('[data-var-nombre]').textContent = variantes[vSel].nombre;
    main.querySelector('[data-barra-var]').textContent = varianteTxt();
    imgs = imgsDe(vSel);
    iImg = 0;
    pintarMinis();
    mostrar(0);
  }));

  main.querySelectorAll('input[name=opcion]').forEach((r) => r.addEventListener('change', () => {
    oSel = +r.value;
    main.querySelector('[data-op-nombre]').textContent = opNombre(oSel);
    const extra = Number(opVals[oSel]?.extra) || 0;
    const nota = main.querySelector('[data-op-nota]');
    nota.hidden = !extra;
    nota.textContent = extra ? `${opVals[oSel].nombre}: +${formatBs(extra)} sobre el precio base (${formatBs(p.precio)}). Ya está incluido en el total.` : '';
    main.querySelectorAll('[data-precio], [data-barra-precio]').forEach((el) => { el.textContent = formatBs(precioActual()); });
    main.querySelector('[data-barra-var]').textContent = varianteTxt();
    calcular();
  }));

  /* ---- cantidad + carrito + favorito ---- */
  const cant = main.querySelector('[data-cantidad]');
  const leerCant = () => Math.max(1, Math.min(20, parseInt(cant.value, 10) || 1));
  main.querySelectorAll('[data-agregar]').forEach((b) => b.addEventListener('click', () => {
    addToCart(p.id, { qty: leerCant(), variante: varianteTxt(), extra: extraActual() });
  }));
  // El corazón lo alterna la delegación global de app.js ([data-fav]); aquí solo se refleja el estado.
  const favBtn = main.querySelector('.ficha-fav');
  const pintarFav = () => {
    const on = favs.has(p.id);
    favBtn.setAttribute('aria-pressed', on);
    favBtn.setAttribute('aria-label', on ? 'Quitar de favoritos' : 'Guardar en favoritos');
  };
  favs.onChange(pintarFav);
  bindCardEvents(main.querySelector('.ficha-info'));

  /* ---- envío ---- */
  const formEnvio = main.querySelector('[data-envio]');
  const resEnvio = main.querySelector('[data-envio-res]');
  const calcular = () => {
    const ciudad = formEnvio.ciudad.value;
    const transito = CIUDADES.find(([c]) => c === ciudad)?.[1] || 5;
    const [a, b] = semanas(p.plazo, p.estado);
    const hoy = new Date();
    const d1 = new Date(hoy.getTime() + (a + transito) * 864e5);
    const d2 = new Date(hoy.getTime() + (b + transito + 3) * 864e5);
    const gratis = ciudad.startsWith('Santa Cruz') && precioActual() * leerCant() >= 1000;
    resEnvio.innerHTML = `${ico.camion} Llega entre el ${fechaCorta(d1)} y el ${fechaCorta(d2)} · ${gratis ? 'envío gratis en Santa Cruz' : `envío ${formatBs(120)}`}`;
  };
  formEnvio.addEventListener('submit', (e) => { e.preventDefault(); calcular(); });
  calcular();

  /* ---- dibujo técnico (se redibuja al cambiar el ancho) ---- */
  const lienzo = main.querySelector('[data-dibujo]');
  if (lienzo) {
    let anchoPrevio = 0;
    const redibujar = () => { const w = Math.round(lienzo.clientWidth); if (w && Math.abs(w - anchoPrevio) > 2) { anchoPrevio = w; pintarDibujo(lienzo, p); } };
    redibujar();
    if ('ResizeObserver' in window) new ResizeObserver(redibujar).observe(lienzo); else addEventListener('resize', redibujar);
  }

  /* ---- imprimir ---- */
  main.querySelector('[data-imprimir]').addEventListener('click', () => {
    main.querySelectorAll('.ficha-acordeones details').forEach((d) => (d.open = true));
    window.print();
  });

  /* ---- reseñas ---- */
  const lista = main.querySelector('[data-res-lista]');
  const masBtn = main.querySelector('[data-res-mas]');
  let filtroRes = 'todas', mostrarN = 3, resenas = resenasBase.slice();
  const htmlRes = (r) => `<li class="ficha-resena">
    <p class="ficha-resena__cab"><span class="ficha-estrellas" aria-label="${r.rating} de 5 estrellas">${estrellasTxt(r.rating)}</span> <b>${esc(r.titulo || (r.rating >= 5 ? 'Muy recomendable' : r.rating >= 4 ? 'Muy buena pieza' : 'Buena, con detalles'))}</b></p>
    <p class="ficha-resena__txt">${esc(r.texto)}</p>
    <p class="ficha-resena__autor">${esc(r.nombre)}${r.ciudad ? ' · ' + esc(r.ciudad) : ''} · ${r.propia ? 'Publicada ahora' : 'Compra verificada'}</p>
    ${r.variante || r.fecha ? `<p class="ficha-resena__meta">${r.variante ? (String(r.variante).includes(':') ? '' : esc(etqVar) + ': ') + esc(r.variante) : ''}${r.variante && r.fecha ? ' · ' : ''}${r.fecha ? esc(fechaRes(r.fecha)) : ''}</p>` : ''}
  </li>`;
  function fechaRes(f) { const d = new Date(String(f).length <= 10 ? f + 'T12:00:00' : f); return isNaN(d) ? String(f) : d.toLocaleDateString('es-BO', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function pintarRes() {
    const fil = resenas.filter((r) => filtroRes === 'todas' || (filtroRes === '5' ? r.rating >= 5 : r.rating < 5));
    lista.innerHTML = fil.slice(0, mostrarN).map(htmlRes).join('') || '<li class="ficha-resena ficha-resena--vacia">Todavía no hay reseñas con este filtro. <button type="button" class="enlace" data-rf="todas">Ver todas</button></li>';
    masBtn.hidden = fil.length <= mostrarN;
    masBtn.innerHTML = `Ver más reseñas (${fil.length - mostrarN}) ${ico.flecha}`;
  }
  pintarRes();
  masBtn.addEventListener('click', () => { mostrarN += 5; pintarRes(); });
  main.querySelector('.ficha-resenas').addEventListener('click', (e) => {
    const b = e.target.closest('[data-rf]');
    if (!b) return;
    filtroRes = b.dataset.rf; mostrarN = 3;
    main.querySelectorAll('.ficha-resenas__filtros [data-rf]').forEach((x) => { const on = x.dataset.rf === filtroRes; x.classList.toggle('is-activo', on); x.setAttribute('aria-pressed', on); });
    pintarRes();
  });
  const form = main.querySelector('#form-resena');
  const escribir = main.querySelector('[data-escribir]');
  const abrirForm = (abrir) => {
    form.hidden = !abrir; escribir.setAttribute('aria-expanded', abrir);
    if (abrir) { form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' }); setTimeout(() => form.nombre.focus({ preventScroll: true }), 300); }
  };
  escribir.addEventListener('click', () => abrirForm(form.hidden));
  form.querySelector('[data-cancelar]').addEventListener('click', () => { abrirForm(false); escribir.focus(); });
  let totalRes = nRes;
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const err = form.querySelector('[data-res-error]');
    const nombre = form.nombre.value.trim(), texto = form.texto.value.trim();
    if (!nombre || texto.length < 10) {
      err.textContent = !nombre ? 'Escribe tu nombre.' : 'Cuéntanos un poco más (al menos 10 caracteres).';
      (!nombre ? form.nombre : form.texto).focus();
      return;
    }
    err.textContent = '';
    const r = { nombre, ciudad: form.ciudad.value.trim(), rating: +form.rating.value, titulo: form.titulo.value.trim(), texto, fecha: new Date().toISOString().slice(0, 10), variante: variantes[vSel]?.nombre || '', propia: true };
    resenas.unshift(r);
    try { const todas = propias(); (todas[p.id] = todas[p.id] || []).unshift(r); localStorage.setItem(CLAVE_RES, JSON.stringify(todas)); } catch {}
    totalRes += 1;
    main.querySelector('[data-res-total]').textContent = `${totalRes} reseñas`;
    filtroRes = 'todas'; mostrarN = Math.max(mostrarN, 3);
    main.querySelectorAll('.ficha-resenas__filtros [data-rf]').forEach((x) => { const on = x.dataset.rf === 'todas'; x.classList.toggle('is-activo', on); x.setAttribute('aria-pressed', on); });
    pintarRes();
    form.reset(); abrirForm(false);
    lista.querySelector('li')?.classList.add('is-nueva');
    toast('Gracias: tu reseña ya se ve en la ficha');
  });

  /* ---- relacionados ---- */
  const amb2 = main.querySelector('.ficha-ambiente__grid');
  if (amb2) bindCardEvents(amb2);

  /* ---- barra fija móvil ---- */
  const barra = main.querySelector('[data-barra]');
  const compra = main.querySelector('#compra');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([en]) => {
      const ver = !en.isIntersecting && en.boundingClientRect.top < 0;
      barra.classList.toggle('is-visible', ver);
      document.body.classList.toggle('con-barra-ficha', ver);
      barra.setAttribute('aria-hidden', !ver);
      barra.querySelector('button').tabIndex = ver ? 0 : -1;
    }).observe(compra);
  }

  revealOnScroll(main);
}

iniciar();
