// Ficha de producto (/producto?id=)
import { productCard, addToCart, favs, formatBs, qs, esc, breadcrumbs, toast, bindCardEvents, revealOnScroll, waLink, sello, cantidadHTML } from '/js/app.js';
import { CATEGORIAS, PRODUCTOS, porId, RESENAS, relacionados as relacionadosDe } from '/js/data/productos.js';
import { TALLERES } from '/js/data/talleres.js';
import { AMBIENTES } from '/js/data/ambientes.js';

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
const VERBO = { 'estudio-pirai': 'Tallad', 'oficio-sur': 'Hech', 'casa-barro': 'Modelad', 'colectivo-totora': 'Tejid', 'luz-de-valle': 'Soplad', 'taller-andesita': 'Forjad' };
const COORDS = {
  'Santa Cruz': ['SANTA CRUZ DE LA SIERRA', '17°47′ S · 63°11′ O'],
  Copacabana: ['COPACABANA', '16°10′ S · 69°05′ O'],
  Cochabamba: ['COCHABAMBA', '17°23′ S · 66°09′ O'],
  Sucre: ['SUCRE', '19°03′ S · 65°16′ O'],
  Tarija: ['TARIJA', '21°32′ S · 64°44′ O'],
  'La Paz': ['LA PAZ', '16°30′ S · 68°09′ O'],
};
const ETQ_VARIANTE = { mobiliario: 'Acabado', iluminacion: 'Tono', decoracion: 'Acabado', textiles: 'Color' };
const BENEFICIOS = {
  mobiliario: [[ico.check, 'Madera certificada', 'Maderas de bosques manejados del oriente boliviano'], [ico.tienda, 'Uniones sin tornillos', 'Espiga y cola tradicional, más firme con los años'], [ico.info, '2 años de garantía', 'Cubre estructura y uniones; el tapizado, 1 año']],
  iluminacion: [[ico.check, 'Hecha a mano', 'Tejida, soplada o forjada pieza por pieza en el taller'], [ico.tienda, 'Luz cálida y tamizada', 'Incluye foco LED cálido de 2.700 K y kit de montaje'], [ico.info, '2 años de garantía', 'Cubre la pantalla, el cableado y el florón']],
  decoracion: [[ico.check, 'Pieza única', 'La cocción o el tejido a mano hacen que ninguna sea igual'], [ico.tienda, 'Materiales del lugar', 'Arcilla, vidrio y totora de cada región del taller'], [ico.info, 'Embalaje antigolpes', 'Si llega dañada, la reponemos sin costo']],
  textiles: [[ico.check, 'Fibras naturales', 'Lana de llama, alpaca, lino y totora hiladas a mano'], [ico.tienda, 'Tintes vegetales', 'Colores de plantas del altiplano, sin químicos agresivos'], [ico.info, '1 año de garantía', 'Cubre costuras, flecos y tejido']],
};
const PASOS = {
  mobiliario: [['Fabricación', 'Semanas 1 a 3', 'Se corta y talla la madera; se tejen el lino o el cuero.'], ['Acabado', 'Semana 4', 'Aceite natural y cera de abeja, a mano.'], ['Control de calidad', 'Semana 4 a 5', 'Revisamos uniones, nivel y acabado. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje protegido; armada y lista para usar.']],
  iluminacion: [['Fabricación', 'Semanas 1 a 2', 'Se teje, sopla o forja la pantalla a mano.'], ['Montaje', 'Semana 2', 'Tinte vegetal opcional y montaje del cableado.'], ['Control de calidad', 'Semana 3', 'Probamos la luz y la terminación. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje protegido, con kit de instalación.']],
  decoracion: [['Fabricación', 'Días 1 a 3', 'Se modela la arcilla, se sopla el vidrio o se teje la fibra.'], ['Acabado', 'Días 4 a 6', 'Secado lento, engobe y cocción a leña.'], ['Control de calidad', 'Día 7', 'Revisamos cada pieza a contraluz. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Embalaje antigolpes con papel reciclado.']],
  textiles: [['Fabricación', 'Días 1 a 2', 'Se hila y se tiñe la lana con plantas del altiplano.'], ['Tejido', 'Días 3 a 7', 'Se teje en telar de pedal y se anudan los flecos.'], ['Control de calidad', 'Día 8', 'Revisamos tejido, medidas y flecos. Te enviamos fotos.'], ['Entrega', '3 a 5 días hábiles', 'Doblada en bolsa de algodón reutilizable.']],
};
const FAQ1 = {
  mobiliario: ['¿Puedo cambiar el acabado después de pedirla?', 'Sí, durante los primeros 3 días, antes de que empiece el tallado. Después el cambio tiene costo.'],
  iluminacion: ['¿Puedo cambiar el tono después de pedirlo?', 'Sí, durante los primeros 3 días, antes de que empiece el tejido. Después el cambio tiene costo.'],
  decoracion: ['¿Cada pieza es igual a la de la foto?', 'Cada pieza es única: el tono y la forma varían un poco por la cocción a leña o el soplado a mano.'],
  textiles: ['¿Puedo pedirla en otra medida?', 'Sí, tejemos a medida desde 100 × 150 cm. El pedido especial tarda unas 3 semanas.'],
};
const CIUDADES = [['Santa Cruz de la Sierra', 2], ['La Paz', 3], ['Cochabamba', 3], ['Sucre', 4], ['Tarija', 4], ['Oruro', 4], ['Potosí', 5], ['Trinidad', 5], ['Cobija', 7]];

/* ---------- helpers ---------- */
const femenino = (nombre) => /a$|ón de|^(silla|mesa|l[aá]mpara|manta|estanter[ií]a|vasija|cesta|banca|funda|repisa|alfombra)/i.test(nombre.split(' ')[0]) && !/^(jarr[oó]n|cojín|tapiz|banco|colgante|aparador|camino|cesto|florero|vaso|individuales|juego|aplique|farol)/i.test(nombre);
function origen(p, t) {
  if (p.origen) return p.origen;
  const base = VERBO[p.taller] || 'Hech';
  const plural = /^(individuales|cestas|juego|set)/i.test(p.nombre);
  const fin = plural ? (/^juego|^set/i.test(p.nombre) ? 'o' : (femenino(p.nombre) ? 'as' : 'os')) : (femenino(p.nombre) ? 'a' : 'o');
  return `${base}${fin} en ${t?.ciudad || 'Bolivia'}`;
}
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

/* ---------- dibujo de medidas ---------- */
function dibujo(p) {
  let m = p.medidas || {};
  const num = (s) => parseFloat(String(s || '').replace(',', '.'));
  const plano = !m.alto && m.largo; // textiles: ancho × largo
  const alto = num(plano ? m.largo : m.alto), ancho = num(m.ancho || m.diametro), fondo = num(m.fondo);
  m = { ...m, alto: plano ? m.largo : m.alto, ancho: m.ancho || m.diametro };
  if (!alto && !ancho) return '';
  const W = 520, H = 340;
  const esc_ = Math.min(220 / (ancho || alto), 230 / (alto || ancho));
  const w = Math.max(40, (ancho || alto) * esc_), h = Math.max(30, (alto || ancho) * esc_);
  const x0 = 90, y0 = 40 + (230 - h);
  const fw = fondo ? Math.max(30, fondo * esc_) : 0;
  const lado = fondo ? `<g transform="translate(${x0 + w + 70},0)">
      <text x="${fw / 2}" y="24" class="dib-tit">Lateral</text>
      <rect x="0" y="${y0}" width="${fw}" height="${h}" class="dib-pieza"/>
      <line x1="0" x2="${fw}" y1="${y0 + h + 30}" y2="${y0 + h + 30}" class="dib-cota"/><line x1="0" x2="0" y1="${y0 + h + 24}" y2="${y0 + h + 36}" class="dib-cota"/><line x1="${fw}" x2="${fw}" y1="${y0 + h + 24}" y2="${y0 + h + 36}" class="dib-cota"/>
      <text x="${fw / 2}" y="${y0 + h + 52}" class="dib-txt">${esc(m.fondo)}</text></g>` : '';
  const total = x0 + w + (fondo ? 70 + fw : 0) + 30;
  return `<figure class="ficha-dibujo">
    <svg viewBox="0 0 ${Math.max(W, total)} ${H}" role="img" aria-label="Dibujo de medidas: ${esc([m.ancho && 'ancho ' + m.ancho, m.fondo && 'fondo ' + m.fondo, m.alto && 'alto ' + m.alto].filter(Boolean).join(', '))}">
      <text x="${x0 + w / 2}" y="24" class="dib-tit">${plano ? 'Vista superior' : 'Frente'}</text>
      <rect x="${x0}" y="${y0}" width="${w}" height="${h}" class="dib-pieza"/>
      ${alto ? `<line x1="${x0 - 40}" x2="${x0 - 40}" y1="${y0}" y2="${y0 + h}" class="dib-cota"/><line x1="${x0 - 46}" x2="${x0 - 34}" y1="${y0}" y2="${y0}" class="dib-cota"/><line x1="${x0 - 46}" x2="${x0 - 34}" y1="${y0 + h}" y2="${y0 + h}" class="dib-cota"/>
      <text x="${x0 - 52}" y="${y0 + h / 2 + 4}" class="dib-txt" text-anchor="end">${esc(m.alto)}</text>` : ''}
      ${ancho ? `<line x1="${x0}" x2="${x0 + w}" y1="${y0 + h + 30}" y2="${y0 + h + 30}" class="dib-cota"/><line x1="${x0}" x2="${x0}" y1="${y0 + h + 24}" y2="${y0 + h + 36}" class="dib-cota"/><line x1="${x0 + w}" x2="${x0 + w}" y1="${y0 + h + 24}" y2="${y0 + h + 36}" class="dib-cota"/>
      <text x="${x0 + w / 2}" y="${y0 + h + 52}" class="dib-txt">${p.medidas?.diametro ? 'Ø ' : ''}${esc(m.ancho)}</text>` : ''}
      ${lado}
    </svg>
    <figcaption>Dibujo simplificado. Medidas en centímetros, tolerancia ±1 cm por ser hecha a mano.</figcaption></figure>`;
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

/* ---------- página ---------- */
function iniciar() {
  const p = porId(qs('id'));
  if (!p) return noEncontrado();
  const cat = CATEGORIAS.find((c) => c.slug === p.cat);
  const sub = cat?.subs?.find((s) => s.slug === p.sub);
  const t = TALLERES.find((x) => x.slug === p.taller);
  document.title = `${p.nombre} · artefacto`;
  document.querySelector('meta[name=description]')?.setAttribute('content', `${p.nombre}, hecha a mano por ${t?.nombre || 'un taller boliviano'}${t ? ' en ' + t.ciudad : ''}. ${formatBs(p.precio)}. ${String(p.descripcion || '').slice(0, 110)}`);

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
  let opEtq0 = null;
  const nrm = (x) => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (opVals.length > 2 && nrm(opVals[0].nombre).startsWith(nrm(opVals[1].nombre))) { opEtq0 = opVals[0].nombre; opVals = opVals.slice(1); }
  let oSel = 0;
  const opNombre = (i) => (i === 0 && opEtq0 ? opEtq0 : opVals[i]?.nombre || '');
  // El recargo de la opción elegida se suma al precio y el carrito lo cobra (cart.add acepta {extra}).
  const extraActual = () => Number(opVals[oSel]?.extra) || 0;
  const precioActual = () => p.precio + extraActual();
  const varianteTxt = () => [variantes[vSel]?.nombre, opc ? `${opc.nombre}: ${opVals[oSel]?.nombre}` : null].filter(Boolean).join(' · ') || null;
  const enStock = p.estado === 'en-stock';
  const rating = Number(p.rating) || 0;
  const nRes = Number(p.resenas) || 0;
  const pasos = PASOS[p.cat] || PASOS.mobiliario;
  const beneficios = p.beneficios?.length ? p.beneficios.map((b, i) => [[ico.check, ico.tienda, ico.info][i % 3], b.titulo || b[0] || b, b.texto || b[1] || '']) : (BENEFICIOS[p.cat] || BENEFICIOS.mobiliario);
  const coords = t?.coordenadas ? [String(t.ciudadLarga || t.ciudad).toUpperCase(), t.coordenadas] : COORDS[t?.ciudad];
  const art = femenino(p.nombre) ? 'la' : 'el';
  const verboQuien = femenino(p.nombre) ? 'Quién la hace' : 'Quién lo hace';

  const ETQ_MED = { ancho: 'Ancho', fondo: 'Fondo', alto: 'Alto', largo: 'Largo', diametro: 'Diámetro', peso: 'Peso' };
  const medidasFilas = [p.medidasTexto ? ['Medidas', p.medidasTexto] : null, ...Object.entries(p.medidas || {}).map(([k, v]) => [ETQ_MED[k] || k.charAt(0).toUpperCase() + k.slice(1), v])].filter(Boolean);
  const medidasTxt = p.medidasTexto ? String(p.medidasTexto).replace(/\s*\(.*\)\s*$/, '') : (() => { const t = ['diametro', 'ancho', 'largo', 'fondo', 'alto'].map((k) => p.medidas?.[k]).filter(Boolean).map((s) => String(s).replace(/\s*cm/, '')).join(' × '); return t ? t + ' cm' : ''; })();
  const parDet = (p.detalles || []).map((d) => { const i = String(d).indexOf(': '); return i > 0 && i < 28 ? [d.slice(0, i), d.slice(i + 2)] : null; });
  const filasDatos = parDet.filter(Boolean);
  const claves = new Set(filasDatos.map(([k]) => k.toLowerCase()));
  const detallesFilas = [
    ...filasDatos,
    claves.has('madera') || claves.has('material') ? null : ['Material', [].concat(p.material || []).join(', ')],
    variantes.length ? [etqVar, variantes.map((v) => v.nombre).join(' · ')] : null,
    ['Taller', t ? `${t.nombre} · ${t.ciudad}` : ''],
    p.pieza ? ['Pieza', `N.º ${p.pieza}, firmada y numerada`] : null,
  ].filter((x) => x && x[1]);
  const listaDetalles = (p.detalles || []).filter((d, i) => !parDet[i]).map((d) => `<li>${esc(d)}</li>`).join('');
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
  const faq1 = FAQ1[p.cat] || FAQ1.mobiliario;
  const faqs = [
    faq1,
    ['¿Cómo se calcula el plazo de entrega?', `${enStock ? 'Esta pieza está en stock: sale del taller en 48 horas.' : `Esta pieza se hace a pedido: ${String(p.plazo || 'unas semanas').toLowerCase()}.`} A eso se suman de 2 a 7 días de envío según tu ciudad. Usa «Calcula tu entrega» para ver la fecha estimada.`],
    ['¿Hacen envíos fuera de Santa Cruz?', 'Sí, enviamos a todo Bolivia con transporte asegurado. En Santa Cruz el envío es gratis desde Bs 1.000; en el resto del país cuesta Bs 120 por pedido.'],
    [`¿Cómo cuido ${art === 'la' ? 'esta' : 'este'} ${String(sub?.nombre || 'pieza').toLowerCase().replace(/s$/, '')}?`, p.cuidados || 'Límpiala con un paño seco y evita el sol directo y la humedad.'],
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
        <div class="galeria__miniaturas" role="list"></div>
      </section>

      <section class="ficha-info" aria-label="Datos de la pieza">
        <a class="ficha-info__origen" href="${t ? `/taller?id=${encodeURIComponent(t.slug)}` : '/talleres'}">${ico.pin} ${esc(origen(p, t))}${t ? ` · ${miles(t.altitud)} m` : ''}</a>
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
            <p class="ficha-plazo__txt">${enStock ? 'Cada pieza es única: el tono y la veta pueden variar un poco respecto a la foto.' : `Cada pieza se hace al confirmar tu pedido. Te avisamos por WhatsApp al salir del taller.`}</p></div></div>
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
        <p class="ficha-wa">${ico.wa} <span>¿Dudas con medidas o acabados?</span> <a class="enlace" href="${waLink(`Hola, quiero consultar por la ${p.nombre} (${formatBs(p.precio)}).`)}" target="_blank" rel="noopener">Consultar por WhatsApp ${ico.flecha}</a></p>
      </section>
    </div>
  </div>

  <section class="banda ficha-beneficios" aria-label="Por qué esta pieza">
    <ul class="contenedor">${beneficios.map(([i, a, b]) => `<li>${i}<div><p class="ficha-beneficios__tit">${esc(a)}</p><p>${esc(b)}</p></div></li>`).join('')}</ul>
  </section>

  <section class="contenedor seccion ficha-detalles reveal" aria-labelledby="tit-detalles">
    <h2 class="h2" id="tit-detalles">Detalles y medidas</h2>
    <div class="ficha-detalles__grid">
      <div class="ficha-acordeones">
        <details class="acordeon" open>
          <summary>Detalles</summary>
          <div class="acordeon__cuerpo">
            ${p.descripcion ? `<p class="ficha-desc">${esc(p.descripcion)}</p>` : ''}
            <dl class="ficha-tabla">${detallesFilas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
            ${listaDetalles ? `<ul class="ficha-lista">${listaDetalles}</ul>` : ''}
          </div>
        </details>
        <details class="acordeon">
          <summary>Medidas${medidasTxt ? ` · ${esc(medidasTxt)}` : ''}</summary>
          <div class="acordeon__cuerpo">
            <dl class="ficha-tabla">${medidasFilas.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('') || '<div><dt>Medidas</dt><dd>Consúltanos por WhatsApp</dd></div>'}</dl>
          </div>
        </details>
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
      ${dibujo(p)}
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
    const th = (src) => { const c = String(src).replace(/\.jpg$/, '-sm.jpg'); return (p.thumbs || []).includes(c) ? c : src; };
    minis.innerHTML = imgs.map((src, i) => `<button type="button" role="listitem" class="galeria__mini${i === iImg ? ' is-activa' : ''}" data-img="${i}" aria-label="Ver foto ${i + 1}" aria-current="${i === iImg}"><img src="${esc(th(src))}" alt="" loading="lazy" decoding="async"></button>`).join('');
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
    ${r.variante || r.fecha ? `<p class="ficha-resena__meta">${r.variante ? esc(etqVar) + ': ' + esc(r.variante) : ''}${r.variante && r.fecha ? ' · ' : ''}${r.fecha ? esc(fechaRes(r.fecha)) : ''}</p>` : ''}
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
