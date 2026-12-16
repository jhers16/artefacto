// artefacto · catálogo de productos (Agente 2)
// Nombres, precios y talleres de las piezas que aparecen en el Figma se respetan tal cual.
// El resto completa el catálogo para que ninguna categoría, subcategoría, ambiente o taller quede vacío.

/* ------------------------------------------------------------------ talleres (resumen) */
const T = {
  'estudio-pirai':    { nombre: 'Estudio Piraí',    ciudad: 'Santa Cruz', altitud: 416,  verbo: 'Tallad' },
  'luz-de-valle':     { nombre: 'Luz de Valle',     ciudad: 'Tarija',     altitud: 1854, verbo: 'Soplad' },
  'casa-barro':       { nombre: 'Casa Barro',       ciudad: 'Cochabamba', altitud: 2558, verbo: 'Modelad' },
  'oficio-sur':       { nombre: 'Oficio Sur',       ciudad: 'Sucre',      altitud: 2810, verbo: 'Hech' },
  'taller-andesita':  { nombre: 'Taller Andesita',  ciudad: 'La Paz',     altitud: 3640, verbo: 'Labrad' },
  'colectivo-totora': { nombre: 'Colectivo Totora', ciudad: 'Copacabana', altitud: 3841, verbo: 'Tejid' }
};

/* ------------------------------------------------------------------ categorías */
export const CATEGORIAS = [
  {
    slug: 'mobiliario', nombre: 'Mobiliario',
    desc: 'Sillas, mesas, bancos y guardado hechos a mano en Santa Cruz y Sucre, en maderas nativas del oriente.',
    lema: 'Piezas para quedarse por generaciones.',
    img: '/img/p/silla-cotoca-1.jpg', banner: '/img/tex/madera-veta-clara.jpg', destacado: 'aparador-yotau',
    subs: [
      { slug: 'sillas', nombre: 'Sillas' },
      { slug: 'mesas', nombre: 'Mesas' },
      { slug: 'bancos', nombre: 'Bancos' },
      { slug: 'estanterias', nombre: 'Estanterías' },
      { slug: 'aparadores', nombre: 'Aparadores' },
      { slug: 'mesas-auxiliares', nombre: 'Mesas auxiliares' }
    ]
  },
  {
    slug: 'iluminacion', nombre: 'Iluminación',
    desc: 'Colgantes, lámparas y apliques tejidos, soplados y forjados a mano en Copacabana, Tarija y La Paz.',
    lema: 'Luz cálida con oficio.',
    img: '/img/p/colgante-tunari-1.jpg', banner: '/img/p/colgante-tunari-2.jpg', destacado: 'colgante-tunari',
    subs: [
      { slug: 'colgantes', nombre: 'Colgantes' },
      { slug: 'lamparas-de-mesa', nombre: 'Lámparas de mesa' },
      { slug: 'lamparas-de-pie', nombre: 'Lámparas de pie' },
      { slug: 'apliques', nombre: 'Apliques' },
      { slug: 'faroles', nombre: 'Faroles' },
      { slug: 'pantallas', nombre: 'Pantallas' }
    ]
  },
  {
    slug: 'decoracion', nombre: 'Decoración',
    desc: 'Jarrones, cerámica y cestería modelados y tejidos a mano en Cochabamba, Tarija y Copacabana.',
    lema: 'Objetos con la huella de quien los hizo.',
    img: '/img/p/jarron-tiquipaya-1.jpg', banner: '/img/p/juego-casa-barro-3-1.jpg', destacado: 'jarron-tiquipaya',
    subs: [
      { slug: 'jarrones', nombre: 'Jarrones' },
      { slug: 'ceramica-de-mesa', nombre: 'Cerámica de mesa' },
      { slug: 'cesteria', nombre: 'Cestería' },
      { slug: 'vidrio-soplado', nombre: 'Vidrio soplado' },
      { slug: 'piedra', nombre: 'Piedra' },
      { slug: 'velas', nombre: 'Velas' }
    ]
  },
  {
    slug: 'textiles', nombre: 'Textiles',
    desc: 'Mantas, cojines y caminos de mesa tejidos a mano con lana de llama, alpaca y totora del altiplano.',
    lema: 'Abrigo tejido en el altiplano.',
    img: '/img/p/manta-titicaca-1.jpg', banner: '/img/p/manta-mostaza-1.jpg', destacado: 'manta-titicaca',
    subs: [
      { slug: 'mantas', nombre: 'Mantas' },
      { slug: 'cojines', nombre: 'Cojines' },
      { slug: 'caminos-de-mesa', nombre: 'Caminos de mesa' },
      { slug: 'individuales', nombre: 'Individuales' },
      { slug: 'tapices', nombre: 'Tapices' },
      { slug: 'alfombras', nombre: 'Alfombras' }
    ]
  }
];

/* ------------------------------------------------------------------ ayudantes de construcción */
const M = (s, peso) => { const [an, fo, al] = s.split('×'); return { ancho: an + ' cm', fondo: fo + ' cm', alto: al + ' cm', peso: peso + ' kg' }; };
const D = (s, peso) => { const [di, al] = s.split('×'); return { diametro: di + ' cm', alto: al + ' cm', peso: peso + ' kg' }; };
const L = (s, peso) => { const [an, la] = s.split('×'); return { ancho: an + ' cm', largo: la + ' cm', peso: peso + ' kg' }; };

const CUIDADOS = {
  madera: 'Limpia con un paño seco o apenas húmedo. Evita el sol directo y las fuentes de calor. Cada seis meses, una capa fina de aceite natural o cera de abeja la mantiene viva.',
  ratan: 'Aspira el tejido con cepillo suave. Si se mancha, un paño húmedo con jabón neutro. Mantén la pieza lejos de la humedad y del sol fuerte.',
  cuero: 'Limpia con un paño seco. Dos veces al año, hidrata el cuero con una crema neutra. Evita el sol directo para que no se reseque.',
  totora: 'Lejos de la humedad directa. Un paño seco o un pincel para el polvo y, cada tanto, un poco de sol para que conserve su color.',
  vidrio: 'Lava a mano con agua tibia y jabón suave. No uses lavavajillas ni cambios bruscos de temperatura. Seca con un paño de algodón.',
  ceramica: 'Lava a mano con agua tibia. Evita golpes y cambios bruscos de temperatura. Las piezas esmaltadas por dentro admiten agua para flores frescas.',
  piedra: 'Limpia con un paño húmedo y seca enseguida. Evita ácidos (limón, vinagre) y productos abrasivos. Apóyala sobre superficies firmes.',
  laton: 'El latón se patina con el tiempo; si prefieres el brillo, frótalo con un paño suave y un poco de pasta para metales. No uses agua en las partes eléctricas.',
  lana: 'Ventila al aire libre. Lava a mano en agua fría con jabón neutro y seca a la sombra, extendida. No la retuerzas ni la metas a la secadora.',
  lino: 'Funda lavable a mano o en ciclo delicado, en agua fría. Seca a la sombra. El lino se ablanda y mejora con cada lavado.',
  cera: 'Enciende las velas siempre a la vista, sobre una superficie firme y lejos de cortinas. Corta la mecha a 5 mm antes de cada uso.'
};

const GARANTIA = { mobiliario: '2 años de garantía en estructura y uniones', iluminacion: '2 años de garantía en tejido, cableado y florón', decoracion: 'Embalaje antigolpes: si llega dañado, lo reponemos sin costo', textiles: '1 año de garantía en costuras, flecos y tejido' };

let piezaN = 1;

function plazoDe(p) {
  if (p.estado === 'en-stock') return 'En stock · sale del taller en 48 horas';
  const semanas = { mobiliario: '4 a 5 semanas', iluminacion: '2 a 3 semanas', decoracion: '2 a 3 semanas', textiles: '2 a 3 semanas' }[p.cat];
  return 'Bajo pedido · se fabrica en ' + (p.semanas || semanas);
}

function P(o) {
  const t = T[o.taller];
  const g = o.g || 'm'; // m, f, mp, fp
  const fin = { m: 'o', f: 'a', mp: 'os', fp: 'as' }[g];
  const verbo = o.verbo ? o.verbo : (t.verbo + fin);
  let pieza = String(piezaN++).padStart(3, '0');
  if (pieza === '024') pieza = String(piezaN++).padStart(3, '0');
  const n = o.n || 2;
  const imgs = [];
  for (let i = 1; i <= n; i++) imgs.push(`/img/p/${o.id}-${i}.jpg`);
  const thumbs = imgs; // las fotos de producto ya están optimizadas a 800 × 1000 px
  const p = {
    id: o.id, nombre: o.nombre, cat: o.cat, sub: o.sub, ambientes: o.amb || [], taller: o.taller,
    tallerNombre: t.nombre, ciudad: t.ciudad, altitud: t.altitud,
    origen: `${verbo} en ${t.ciudad}`,
    precio: o.precio, precioAntes: o.antes || null,
    estado: o.estado || 'en-stock',
    material: o.material, materiales: o.materiales || [o.material], acabado: o.acabado || 'Natural',
    variantes: o.variantes || null, opciones: o.opciones || null,
    imgs, thumbs,
    descripcion: o.desc,
    detalles: o.detalles || [],
    medidas: o.medidas || null,
    medidasTexto: o.medidasTexto || null,
    cuidados: CUIDADOS[o.cuidado || 'madera'],
    garantia: GARANTIA[o.cat],
    rating: o.rating || null, resenas: o.resenas || null,
    nuevo: !!o.nuevo, masVendido: !!o.mv, edicionLimitada: !!o.limitada, set: !!o.set,
    etiqueta: o.etiqueta || (o.limitada ? 'Edición limitada' : (o.estado === 'bajo-pedido' ? 'Bajo pedido' : (o.nuevo ? 'Nuevo' : (o.set ? 'Set' : null)))),
    pieza: o.pieza || pieza,
    fecha: o.fecha || '2026-06-01'
  };
  p.plazo = plazoDe({ ...p, semanas: o.semanas });
  return p;
}

/* ------------------------------------------------------------------ catálogo */
export const PRODUCTOS = [
  /* ============================== MOBILIARIO · Sillas */
  P({ id: 'silla-cotoca', nombre: 'Silla Cotoca', g: 'f', cat: 'mobiliario', sub: 'sillas', taller: 'estudio-pirai', amb: ['comedor', 'estudio'],
    precio: 2450, estado: 'bajo-pedido', semanas: '4 a 5 semanas', material: 'Roble', materiales: ['Madera', 'Roble', 'Lino', 'Cuero'], acabado: 'Roble natural',
    rating: 4.9, resenas: 32, mv: true, pieza: '024', n: 4, fecha: '2026-03-10',
    variantes: [
      { nombre: 'Roble natural', hex: '#C9A27C', imgs: ['/img/p/silla-cotoca-1.jpg'] },
      { nombre: 'Morado aceitado', hex: '#6B4A3A', imgs: ['/img/p/silla-cotoca-2.jpg'] },
      { nombre: 'Ebonizado', hex: '#2B2522', imgs: ['/img/p/silla-cotoca-4.jpg'] }
    ],
    opciones: { nombre: 'Asiento', valores: [{ nombre: 'Lino crudo', extra: 0 }, { nombre: 'Lino', extra: 0 }, { nombre: 'Cuero', extra: 260 }] },
    desc: 'Silla de comedor en roble boliviano macizo, con respaldo curvo y asiento de lino crudo tejido a mano. Cada silla se talla al confirmar tu pedido y se une con espiga y cola, sin tornillos: se vuelve más firme con los años.',
    detalles: ['Madera: roble boliviano macizo, certificado', 'Asiento: lino crudo tejido a mano o cuero curtido vegetal', 'Acabado: aceite natural y cera de abeja', 'Uniones: espiga y cola, sin tornillos', 'Altura del asiento: 46 cm', 'Carga máxima: 120 kg'],
    medidas: M('48×52×80', '6,2'), medidasTexto: '48 × 52 × 80 cm (ancho × fondo × alto)' }),
  P({ id: 'silla-charcas', nombre: 'Silla Charcas', g: 'f', verbo: 'Tejida', cat: 'mobiliario', sub: 'sillas', taller: 'oficio-sur', amb: ['comedor', 'sala'],
    precio: 2100, material: 'Ratán', materiales: ['Madera', 'Ratán', 'Nogal'], acabado: 'Natural', cuidado: 'ratan', mv: true, n: 3, rating: 4.8, resenas: 19, fecha: '2026-04-02',
    desc: 'Estructura de nogal con asiento y respaldo de ratán tejido a mano en Sucre. Liviana, fresca y con la trama abierta que deja pasar la luz; funciona igual en el comedor que junto a una ventana.',
    detalles: ['Estructura de nogal macizo', 'Asiento y respaldo de ratán natural tejido a mano', 'Altura del asiento: 45 cm', 'Acabado: cera de abeja'],
    medidas: M('50×54×82', '4,8') }),
  P({ id: 'sillon-charcas', nombre: 'Sillón Charcas', g: 'm', verbo: 'Tejido', cat: 'mobiliario', sub: 'sillas', taller: 'oficio-sur', amb: ['sala', 'dormitorio'],
    precio: 3200, estado: 'bajo-pedido', material: 'Ratán', materiales: ['Madera', 'Ratán', 'Nogal'], cuidado: 'ratan', rating: 4.7, resenas: 11, fecha: '2026-05-18',
    desc: 'La versión de lectura de la Silla Charcas: más baja, más ancha y con brazos de nogal torneado. El respaldo de ratán acompaña la espalda sin necesidad de cojines.',
    detalles: ['Nogal macizo con brazos torneados', 'Ratán natural tejido a mano', 'Altura del asiento: 40 cm', 'Admite cojín de lino opcional'],
    medidas: M('68×72×78', '7,5') }),
  P({ id: 'silla-guapay', nombre: 'Silla Guapay', g: 'f', cat: 'mobiliario', sub: 'sillas', taller: 'estudio-pirai', amb: ['comedor', 'estudio'],
    precio: 1980, material: 'Tajibo', materiales: ['Madera', 'Tajibo'], nuevo: true, rating: 4.8, resenas: 7, fecha: '2026-11-20',
    desc: 'Silla de líneas rectas en tajibo macizo, una madera dura del oriente que se oscurece con el tiempo. Asiento ligeramente cóncavo y respaldo de tres listones, inspirado en las sillas de las misiones de Chiquitos.',
    detalles: ['Tajibo macizo de manejo forestal', 'Asiento de madera cóncavo, sin tapizado', 'Uniones de caja y espiga', 'Acabado: aceite de linaza'],
    medidas: M('45×50×81', '5,6') }),

  /* ============================== MOBILIARIO · Mesas */
  P({ id: 'mesa-samaipata', nombre: 'Mesa Samaipata', g: 'f', cat: 'mobiliario', sub: 'mesas', taller: 'estudio-pirai', amb: ['comedor'],
    precio: 9800, estado: 'bajo-pedido', semanas: '5 a 6 semanas', material: 'Morado', materiales: ['Madera', 'Morado'], acabado: 'Morado aceitado',
    mv: true, n: 4, rating: 4.9, resenas: 18, fecha: '2026-02-14',
    variantes: [
      { nombre: 'Morado aceitado', hex: '#5A3B2E', imgs: ['/img/p/mesa-samaipata-2.jpg'] },
      { nombre: 'Roble natural', hex: '#C9A27C', imgs: ['/img/p/mesa-samaipata-1.jpg'] }
    ],
    opciones: { nombre: 'Largo', valores: [{ nombre: '200 cm · 6 personas', extra: 0 }, { nombre: '240 cm · 8 personas', extra: 1600 }] },
    desc: 'Mesa de comedor en morado macizo, con tablero de tablas seleccionadas por su veta y patas en trapecio. Pensada para sobremesas largas: seis personas cómodas, ocho si se aprietan.',
    detalles: ['Tablero de morado macizo de 4 cm', 'Patas desmontables para el envío', 'Acabado: aceite natural y cera de abeja', 'Capacidad: 6 a 8 personas'],
    medidas: M('200×95×76', '58'), medidasTexto: '200 × 95 × 76 cm (largo × fondo × alto)' }),
  P({ id: 'comedor-samaipata-6-sillas', nombre: 'Comedor Samaipata · 6 sillas', g: 'm', cat: 'mobiliario', sub: 'mesas', taller: 'estudio-pirai', amb: ['comedor'],
    precio: 22500, antes: 24500, estado: 'bajo-pedido', semanas: '6 a 7 semanas', material: 'Morado', materiales: ['Madera', 'Morado', 'Roble', 'Lino'], set: true, etiqueta: 'Set',
    rating: 5.0, resenas: 6, n: 2, fecha: '2026-07-01',
    desc: 'La Mesa Samaipata con seis Sillas Cotoca, hechas a la vez en el mismo taller para que la veta y el tono combinen. Ahorras Bs 2.000 frente a comprarlas por separado.',
    detalles: ['Incluye 1 Mesa Samaipata (200 cm) y 6 Sillas Cotoca', 'Maderas del mismo lote, tono uniforme', 'Asientos en lino crudo; cuero con costo adicional', 'Entrega e instalación en Santa Cruz incluidas'],
    medidas: M('200×95×76', '95'), medidasTexto: 'Mesa 200 × 95 × 76 cm · sillas 48 × 52 × 80 cm' }),
  P({ id: 'mesa-de-centro-paurito', nombre: 'Mesa de centro Paurito', g: 'f', cat: 'mobiliario', sub: 'mesas', taller: 'estudio-pirai', amb: ['sala'],
    precio: 3400, material: 'Tajibo', materiales: ['Madera', 'Tajibo'], rating: 4.7, resenas: 14, fecha: '2026-05-05',
    desc: 'Mesa baja de tajibo con tablero grueso y cantos redondeados. Debajo, una repisa para libros y revistas. Baja y amplia, para salas donde se conversa a la altura del sofá.',
    detalles: ['Tajibo macizo', 'Repisa inferior', 'Cantos redondeados a mano', 'Acabado: aceite de linaza'],
    medidas: M('110×60×38', '22') }),
  P({ id: 'mesa-de-centro-andesita', nombre: 'Mesa de centro Andesita', g: 'f', cat: 'mobiliario', sub: 'mesas', taller: 'taller-andesita', amb: ['sala'],
    precio: 4600, estado: 'bajo-pedido', material: 'Piedra', materiales: ['Piedra', 'Andesita', 'Latón'], cuidado: 'piedra', rating: 4.9, resenas: 9, fecha: '2026-08-12',
    desc: 'Tablero redondo de andesita de Comanche labrado a cincel, sobre una base de latón patinado. Una pieza pesada y serena que ancla la sala.',
    detalles: ['Tablero de andesita de 3 cm, pulido a mano', 'Base de latón forjado', 'Cada tablero tiene vetas y poros únicos', 'Se entrega en dos partes'],
    medidas: D('80×40', '48') }),
  P({ id: 'escritorio-tarabuco', nombre: 'Escritorio Tarabuco', g: 'm', cat: 'mobiliario', sub: 'mesas', taller: 'oficio-sur', amb: ['estudio'],
    precio: 5600, estado: 'bajo-pedido', material: 'Nogal', materiales: ['Madera', 'Nogal', 'Cuero'], rating: 4.8, resenas: 8, fecha: '2026-09-03',
    desc: 'Escritorio de nogal con un cajón y tapa de cuero curtido vegetal para escribir. Patas finas y un pasacables escondido: cabe en un dormitorio o en un estudio pequeño.',
    detalles: ['Nogal macizo', 'Tapa de escritura en cuero curtido vegetal', 'Un cajón con guías de madera', 'Pasacables oculto'],
    medidas: M('120×60×75', '28') }),

  /* ============================== MOBILIARIO · Bancos */
  P({ id: 'banco-lomerio', nombre: 'Banco Lomerío', g: 'm', cat: 'mobiliario', sub: 'bancos', taller: 'oficio-sur', amb: ['sala', 'entrada'],
    precio: 1680, material: 'Madera', materiales: ['Madera', 'Nogal'], mv: true, n: 3, rating: 4.8, resenas: 23, fecha: '2026-03-22',
    desc: 'Banco bajo de nogal que también funciona como mesa de centro. Su asiento ancho admite libros, una bandeja o dos personas sentadas; las patas abiertas lo hacen muy estable.',
    detalles: ['Nogal macizo', 'Uso como banco o mesa baja', 'Patas en ángulo con cuñas a la vista', 'Acabado: cera de abeja'],
    medidas: M('120×38×44', '12') }),
  P({ id: 'banco-urubo', nombre: 'Banco Urubó', g: 'm', cat: 'mobiliario', sub: 'bancos', taller: 'estudio-pirai', amb: ['comedor', 'entrada'],
    precio: 1150, material: 'Roble', materiales: ['Madera', 'Roble'], mv: true, n: 3, rating: 4.7, resenas: 26, fecha: '2026-01-30',
    desc: 'Banco de roble criollo de tres patas, tallado a partir de un solo bloque de asiento. Sirve de taburete en la cocina, de mesa auxiliar junto al sofá o de apoyo en la entrada.',
    detalles: ['Roble criollo macizo', 'Asiento tallado de una pieza', 'Tres patas encoladas a mano', 'Altura: 45 cm'],
    medidas: M('38×38×45', '3,8') }),
  P({ id: 'banco-yotala', nombre: 'Banco Yotala', g: 'm', cat: 'mobiliario', sub: 'bancos', taller: 'oficio-sur', amb: ['entrada', 'dormitorio'],
    precio: 1420, material: 'Cuero', materiales: ['Madera', 'Nogal', 'Cuero'], cuidado: 'cuero', nuevo: true, rating: 4.9, resenas: 5, fecha: '2026-11-28',
    desc: 'Banco de nogal con asiento de tiras de cuero curtido vegetal entrelazadas a mano. Al pie de la cama o en el recibidor, para sentarse a calzarse.',
    detalles: ['Estructura de nogal', 'Asiento de cuero curtido con taninos vegetales', 'El cuero se oscurece con el uso', 'Carga máxima: 200 kg'],
    medidas: M('100×36×46', '8') }),

  /* ============================== MOBILIARIO · Estanterías */
  P({ id: 'estanteria-chiquitos', nombre: 'Estantería Chiquitos', g: 'f', cat: 'mobiliario', sub: 'estanterias', taller: 'estudio-pirai', amb: ['sala', 'estudio'],
    precio: 6400, estado: 'bajo-pedido', material: 'Madera', materiales: ['Madera', 'Morado'], n: 3, rating: 4.8, resenas: 12, fecha: '2026-04-20',
    desc: 'Estantería abierta de morado con cinco baldas de alturas distintas, inspirada en los retablos de las misiones jesuíticas de Chiquitos. Para libros, cerámica y todo lo que merece estar a la vista.',
    detalles: ['Morado macizo', 'Cinco baldas, dos de ellas regulables', 'Fijación a la pared incluida', 'Acabado: aceite natural'],
    medidas: M('100×35×190', '42') }),
  P({ id: 'estanteria-robore', nombre: 'Estantería Roboré', g: 'f', cat: 'mobiliario', sub: 'estanterias', taller: 'estudio-pirai', amb: ['estudio', 'dormitorio'],
    precio: 4800, material: 'Roble', materiales: ['Madera', 'Roble'], rating: 4.6, resenas: 10, fecha: '2026-06-15',
    desc: 'Estantería baja de roble con módulos cuadrados, algunos abiertos y otros con puerta de listones. Se apoya contra la pared o sirve para dividir un ambiente.',
    detalles: ['Roble criollo macizo', 'Seis módulos, dos con puerta', 'Puede usarse como divisor', 'Acabado: cera de abeja'],
    medidas: M('120×38×110', '35') }),
  P({ id: 'repisa-pilcomayo', nombre: 'Repisa Pilcomayo', g: 'f', cat: 'mobiliario', sub: 'estanterias', taller: 'oficio-sur', amb: ['estudio', 'dormitorio', 'entrada'],
    precio: 890, material: 'Nogal', materiales: ['Madera', 'Nogal', 'Cuero'], nuevo: true, rating: 4.7, resenas: 6, fecha: '2026-11-10',
    desc: 'Repisa de pared en nogal colgada de dos correas de cuero. Un estante simple para plantas, libros o una lámpara pequeña junto a la cama.',
    detalles: ['Tabla de nogal de 3 cm', 'Correas de cuero curtido vegetal', 'Tornillos y tarugos incluidos', 'Carga máxima: 15 kg'],
    medidas: M('80×22×4', '2,4') }),

  /* ============================== MOBILIARIO · Aparadores */
  P({ id: 'aparador-yotau', nombre: 'Aparador Yotaú', g: 'm', cat: 'mobiliario', sub: 'aparadores', taller: 'estudio-pirai', amb: ['comedor', 'sala'],
    precio: 8900, estado: 'bajo-pedido', semanas: '5 a 6 semanas', material: 'Madera', materiales: ['Madera', 'Tajibo'], limitada: true, n: 3, rating: 4.9, resenas: 9, fecha: '2026-09-15',
    desc: 'Aparador de tajibo con puertas de listones verticales que dejan respirar el interior. Edición limitada a veinte piezas numeradas, cada una con la firma del carpintero que la hizo.',
    detalles: ['Tajibo macizo', 'Cuatro puertas de listones y dos baldas interiores', 'Edición limitada · 20 piezas numeradas', 'Acabado: aceite natural'],
    medidas: M('180×45×78', '64') }),
  P({ id: 'aparador-parapeti', nombre: 'Aparador Parapetí', g: 'm', cat: 'mobiliario', sub: 'aparadores', taller: 'estudio-pirai', amb: ['comedor', 'entrada'],
    precio: 7200, estado: 'bajo-pedido', material: 'Roble', materiales: ['Madera', 'Roble'], rating: 4.7, resenas: 7, fecha: '2026-07-22',
    desc: 'Aparador de roble con tres cajones y dos puertas lisas, sobre patas altas para limpiar debajo. Guarda la vajilla de fiesta y sostiene lámparas, jarrones y fotos.',
    detalles: ['Roble criollo macizo', 'Tres cajones con cola de milano', 'Dos puertas con balda regulable', 'Tiradores tallados en la misma madera'],
    medidas: M('160×45×82', '55') }),
  P({ id: 'comoda-la-glorieta', nombre: 'Cómoda La Glorieta', g: 'f', cat: 'mobiliario', sub: 'aparadores', taller: 'oficio-sur', amb: ['dormitorio'],
    precio: 6900, estado: 'bajo-pedido', material: 'Nogal', materiales: ['Madera', 'Nogal', 'Cuero'], rating: 4.8, resenas: 8, fecha: '2026-08-28',
    desc: 'Cómoda de nogal de seis cajones con tiradores de cuero cosidos a mano. Toma su nombre del castillo de La Glorieta, en las afueras de Sucre.',
    detalles: ['Nogal macizo', 'Seis cajones con guías de madera', 'Tiradores de cuero curtido vegetal', 'Fondo de cedro aromático'],
    medidas: M('110×48×95', '50') }),

  /* ============================== MOBILIARIO · Mesas auxiliares */
  P({ id: 'mesa-auxiliar-ichilo', nombre: 'Mesa auxiliar Ichilo', g: 'f', cat: 'mobiliario', sub: 'mesas-auxiliares', taller: 'oficio-sur', amb: ['sala', 'dormitorio'],
    precio: 1250, material: 'Madera', materiales: ['Madera', 'Nogal'], mv: true, n: 3, rating: 4.8, resenas: 21, fecha: '2026-02-25',
    desc: 'Juego de tres mesas nido de nogal que se guardan una debajo de la otra. Juntas ocupan el espacio de una; separadas, reciben el café, un libro o una lámpara pequeña junto al sofá o la cama.',
    detalles: ['Nogal macizo', 'Tres mesas que se guardan una dentro de otra', 'Cantos redondeados a mano', 'Acabado: cera de abeja'],
    medidas: M('55×38×50', '9'), medidasTexto: 'Mesa mayor 55 × 38 × 50 cm' }),
  P({ id: 'mesa-auxiliar-mamore', nombre: 'Mesa auxiliar Mamoré', g: 'f', cat: 'mobiliario', sub: 'mesas-auxiliares', taller: 'estudio-pirai', amb: ['sala'],
    precio: 1100, material: 'Morado', materiales: ['Madera', 'Morado'], nuevo: true, rating: 4.6, resenas: 4, fecha: '2026-12-01',
    desc: 'Mesa auxiliar baja de morado con tablero cuadrado y una balda inferior. Su tono rojizo oscuro combina con textiles crudos y cerámica de tierra roja.',
    detalles: ['Morado macizo', 'Balda inferior', 'Patas encoladas sin tornillos', 'Acabado: aceite natural'],
    medidas: M('45×45×50', '6') }),
  P({ id: 'mesa-auxiliar-illampu', nombre: 'Mesa auxiliar Illampu', g: 'f', verbo: 'Labrada', cat: 'mobiliario', sub: 'mesas-auxiliares', taller: 'taller-andesita', amb: ['sala', 'dormitorio'],
    precio: 1850, material: 'Piedra', materiales: ['Piedra', 'Andesita', 'Latón'], cuidado: 'piedra', rating: 4.9, resenas: 7, fecha: '2026-06-30',
    desc: 'Cilindro de andesita gris con tapa de latón patinado. Sirve de mesa auxiliar, de pedestal para una planta o de apoyo junto a la bañera.',
    detalles: ['Andesita de Comanche labrada a cincel', 'Tapa de latón patinado', 'Peso: 18 kg, muy estable', 'Apta para interior y galerías cubiertas'],
    medidas: D('35×48', '18') }),

  /* ============================== ILUMINACIÓN · Colgantes */
  P({ id: 'colgante-tunari', nombre: 'Colgante Tunari', g: 'm', cat: 'iluminacion', sub: 'colgantes', taller: 'colectivo-totora', amb: ['comedor', 'sala'],
    precio: 1350, estado: 'bajo-pedido', semanas: '2 a 3 semanas', material: 'Totora', materiales: ['Totora'], cuidado: 'totora', nuevo: true, etiqueta: 'Nuevo', mv: true, n: 4,
    rating: 4.8, resenas: 21, fecha: '2026-11-05',
    variantes: [
      { nombre: 'Natural', hex: '#D8C08F', imgs: ['/img/p/colgante-tunari-1.jpg'] },
      { nombre: 'Teñido oscuro', hex: '#6E5A3C', imgs: ['/img/p/colgante-tunari-3.jpg'] },
      { nombre: 'Bicolor', hex: '#A88C5E', imgs: ['/img/p/colgante-tunari-4.jpg'] }
    ],
    opciones: { nombre: 'Tamaño', valores: [{ nombre: 'Mediano · Ø 45 cm', extra: 0 }, { nombre: 'Grande', extra: 380 }] },
    desc: 'Pantalla colgante de totora del lago Titicaca, tejida a mano en trenza de cinco hebras. De noche el tejido abierto dibuja sombras suaves en el techo. Cada colgante lleva unas cuarenta horas de trabajo.',
    detalles: ['Material: totora del lago Titicaca tejida a mano', 'Cable: 1,5 m textil, regulable', 'Foco: E27 LED cálido 2.700 K (incluido)', 'Acabado: natural o teñido con tintes vegetales', 'Instalación: florón de latón y kit de montaje', 'Uso: interior, ambientes secos'],
    medidas: D('45×28', '0,9'), medidasTexto: 'Ø 45 × 28 cm (diámetro × alto)' }),
  P({ id: 'colgante-tunari-grande', nombre: 'Colgante Tunari grande', g: 'm', cat: 'iluminacion', sub: 'colgantes', taller: 'colectivo-totora', amb: ['sala', 'comedor'],
    precio: 1730, estado: 'bajo-pedido', material: 'Totora', cuidado: 'totora', rating: 4.8, resenas: 13, fecha: '2026-10-01',
    desc: 'El Colgante Tunari en su versión grande, para salas amplias o mesas de comedor largas. La misma trenza de cinco hebras, con más de mil tallos seleccionados uno por uno.',
    detalles: ['Totora del lago Titicaca', 'Cable textil de 1,5 m regulable', 'Foco E27 LED cálido incluido', 'Florón de latón'],
    medidas: D('60×36', '1,3') }),
  P({ id: 'colgante-totora-doble', nombre: 'Colgante Totora doble', g: 'm', cat: 'iluminacion', sub: 'colgantes', taller: 'colectivo-totora', amb: ['comedor'],
    precio: 1890, estado: 'bajo-pedido', material: 'Totora', cuidado: 'totora', rating: 4.7, resenas: 8, fecha: '2026-08-08',
    desc: 'Dos pantallas de totora superpuestas: una cerrada que concentra la luz hacia la mesa y otra abierta que la reparte en el techo. Una pieza escultórica incluso apagada.',
    detalles: ['Doble pantalla de totora tejida a mano', 'Cable textil de 2 m', 'Foco E27 LED cálido incluido', 'Ideal sobre mesas de 160 a 220 cm'],
    medidas: D('55×48', '1,6') }),
  P({ id: 'colgante-luz-de-valle', nombre: 'Colgante Luz de Valle', g: 'm', cat: 'iluminacion', sub: 'colgantes', taller: 'luz-de-valle', amb: ['comedor', 'estudio'],
    precio: 1680, material: 'Vidrio', materiales: ['Vidrio', 'Latón'], cuidado: 'vidrio', n: 3, rating: 4.9, resenas: 15, fecha: '2026-05-12',
    desc: 'Campana de vidrio soplado en Tarija, con burbujas pequeñas atrapadas en el cristal. La luz sale cálida y limpia; en fila de tres, ilumina una isla de cocina o una mesa larga.',
    detalles: ['Vidrio reciclado soplado a mano', 'Florón y casquillo de latón', 'Foco E27 LED cálido incluido', 'Cada pieza varía en espesor y burbujas'],
    medidas: D('28×32', '1,8') }),

  /* ============================== ILUMINACIÓN · Lámparas de mesa */
  P({ id: 'lampara-sajama', nombre: 'Lámpara Sajama', g: 'f', verbo: 'Forjada', cat: 'iluminacion', sub: 'lamparas-de-mesa', taller: 'taller-andesita', amb: ['estudio', 'sala', 'dormitorio'],
    precio: 2300, material: 'Latón', materiales: ['Latón', 'Piedra', 'Andesita'], cuidado: 'laton', limitada: true, n: 3, mv: true, rating: 4.9, resenas: 17, fecha: '2026-09-25',
    desc: 'Lámpara de mesa con base de andesita labrada y brazo de latón forjado que se orienta a mano. Edición limitada: cada base se corta de un bloque distinto de la cantera de Comanche.',
    detalles: ['Base de andesita de Comanche', 'Brazo y pantalla de latón forjado', 'Foco E27 LED cálido incluido', 'Interruptor de pie en el cable', 'Edición limitada · 30 piezas'],
    medidas: D('18×46', '4,2') }),
  P({ id: 'lampara-illimani', nombre: 'Lámpara Illimani', g: 'f', verbo: 'Hecha', cat: 'iluminacion', sub: 'lamparas-de-mesa', taller: 'taller-andesita', amb: ['dormitorio', 'estudio'],
    precio: 980, material: 'Piedra', materiales: ['Piedra', 'Lino'], cuidado: 'piedra', n: 3, rating: 4.7, resenas: 14, fecha: '2026-04-10',
    desc: 'Pequeña lámpara de mesa con base de piedra torneada y pantalla de lino blanco. La luz cálida y difusa la hace perfecta para la mesa de noche.',
    detalles: ['Base de andesita torneada', 'Pantalla de lino crudo', 'Foco E14 LED cálido incluido', 'Cable textil de 1,8 m'],
    medidas: D('22×38', '2,6') }),
  P({ id: 'lampara-cristal-de-tarija', nombre: 'Lámpara Cristal de Tarija', g: 'f', cat: 'iluminacion', sub: 'lamparas-de-mesa', taller: 'luz-de-valle', amb: ['dormitorio', 'sala'],
    precio: 1420, material: 'Vidrio', materiales: ['Vidrio'], cuidado: 'vidrio', rating: 4.8, resenas: 10, fecha: '2026-07-14',
    desc: 'Lámpara de vidrio soplado en forma de hongo, con base y pantalla de una sola pieza. Encendida brilla como un farol pequeño; apagada, como un objeto de cristal.',
    detalles: ['Vidrio transparente soplado a mano', 'Foco G9 LED cálido incluido', 'Regulador de intensidad en el cable', 'Altura: 34 cm'],
    medidas: D('26×34', '2,1') }),
  P({ id: 'lampara-cala-cala', nombre: 'Lámpara Cala Cala', g: 'f', cat: 'iluminacion', sub: 'lamparas-de-mesa', taller: 'casa-barro', amb: ['dormitorio', 'sala'],
    precio: 890, material: 'Cerámica', materiales: ['Cerámica', 'Lino'], cuidado: 'ceramica', nuevo: true, rating: 4.7, resenas: 5, fecha: '2026-11-25',
    desc: 'Base de cerámica de tierra roja modelada en torno, con engobe blanco a medias y pantalla de lino. Lleva el nombre de uno de los barrios más antiguos de Cochabamba.',
    detalles: ['Cerámica de tierra roja con engobe blanco', 'Pantalla de lino crudo', 'Foco E27 LED cálido incluido', 'Cada base es única'],
    medidas: D('30×52', '3,2') }),

  /* ============================== ILUMINACIÓN · Lámparas de pie */
  P({ id: 'lampara-de-pie-tunari', nombre: 'Lámpara de pie Tunari', g: 'f', verbo: 'Tejida', cat: 'iluminacion', sub: 'lamparas-de-pie', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 2650, estado: 'bajo-pedido', material: 'Totora', materiales: ['Totora', 'Madera'], cuidado: 'totora', rating: 4.8, resenas: 9, fecha: '2026-10-20',
    desc: 'Pantalla de totora tejida a mano sobre un trípode de madera de eucalipto. Da una luz baja y tamizada, ideal para leer en un rincón de la sala.',
    detalles: ['Pantalla de totora del Titicaca', 'Trípode de eucalipto aceitado', 'Foco E27 LED cálido incluido', 'Interruptor de pie'],
    medidas: D('50×155', '4,5') }),
  P({ id: 'lampara-de-pie-mururata', nombre: 'Lámpara de pie Mururata', g: 'f', verbo: 'Forjada', cat: 'iluminacion', sub: 'lamparas-de-pie', taller: 'taller-andesita', amb: ['estudio', 'sala'],
    precio: 3100, estado: 'bajo-pedido', material: 'Latón', materiales: ['Latón', 'Piedra'], cuidado: 'laton', rating: 4.8, resenas: 6, fecha: '2026-08-02',
    desc: 'Lámpara de lectura con base de andesita, vara de latón y brazo articulado. La pantalla cónica dirige la luz justo sobre el libro.',
    detalles: ['Base de andesita de 6 kg', 'Vara y brazo de latón forjado', 'Brazo articulado de 360°', 'Foco E27 LED cálido incluido'],
    medidas: D('28×150', '8,5') }),
  P({ id: 'lampara-de-pie-guadalquivir', nombre: 'Lámpara de pie Guadalquivir', g: 'f', cat: 'iluminacion', sub: 'lamparas-de-pie', taller: 'luz-de-valle', amb: ['sala', 'dormitorio'],
    precio: 2800, material: 'Vidrio', materiales: ['Vidrio', 'Madera', 'Nogal'], cuidado: 'vidrio', nuevo: true, rating: 4.9, resenas: 4, fecha: '2026-12-05',
    desc: 'Globo de vidrio ámbar soplado en Tarija, sobre una columna de nogal. Su luz cálida recuerda las tardes sobre el río Guadalquivir.',
    detalles: ['Globo de vidrio ámbar soplado a mano', 'Columna de nogal macizo', 'Foco E27 LED cálido incluido', 'Regulador de intensidad'],
    medidas: D('30×140', '7') }),

  /* ============================== ILUMINACIÓN · Apliques */
  P({ id: 'aplique-andesita', nombre: 'Aplique Andesita', g: 'm', verbo: 'Forjado', cat: 'iluminacion', sub: 'apliques', taller: 'taller-andesita', amb: ['dormitorio', 'entrada'],
    precio: 1150, material: 'Latón', materiales: ['Latón', 'Piedra'], cuidado: 'laton', n: 2, rating: 4.7, resenas: 11, fecha: '2026-05-28',
    desc: 'Aplique de pared con placa de andesita y brazo de latón forjado. A los lados de la cama o en un pasillo, da una luz rasante que resalta la textura de la pared.',
    detalles: ['Placa de andesita labrada', 'Brazo de latón forjado', 'Foco E14 LED cálido incluido', 'Conexión directa a la red'],
    medidas: M('14×22×30', '1,8') }),
  P({ id: 'aplique-tomatitas', nombre: 'Aplique Tomatitas', g: 'm', cat: 'iluminacion', sub: 'apliques', taller: 'luz-de-valle', amb: ['dormitorio', 'estudio'],
    precio: 890, material: 'Vidrio', materiales: ['Vidrio', 'Latón'], cuidado: 'vidrio', rating: 4.6, resenas: 7, fecha: '2026-06-22',
    desc: 'Pequeña copa de vidrio soplado sobre una base de latón. Toma su nombre del balneario de Tomatitas, donde el río se vuelve transparente.',
    detalles: ['Vidrio soplado a mano', 'Base de latón', 'Foco G9 LED cálido incluido', 'Interruptor en la base'],
    medidas: M('12×16×20', '0,9') }),
  P({ id: 'aplique-isla-del-sol', nombre: 'Aplique Isla del Sol', g: 'm', cat: 'iluminacion', sub: 'apliques', taller: 'colectivo-totora', amb: ['dormitorio', 'sala'],
    precio: 640, material: 'Totora', materiales: ['Totora', 'Madera'], cuidado: 'totora', rating: 4.7, resenas: 9, fecha: '2026-07-30',
    desc: 'Media pantalla de totora tejida que se apoya contra la pared y abre la luz en abanico. Liviano, fácil de instalar y muy cálido.',
    detalles: ['Totora tejida a mano', 'Soporte de madera', 'Foco E27 LED cálido incluido', 'Cable con enchufe e interruptor'],
    medidas: M('35×18×30', '0,6') }),

  /* ============================== ILUMINACIÓN · Faroles */
  P({ id: 'farol-chacaltaya', nombre: 'Farol Chacaltaya', g: 'm', verbo: 'Forjado', cat: 'iluminacion', sub: 'faroles', taller: 'taller-andesita', amb: ['entrada', 'sala'],
    precio: 1250, material: 'Latón', materiales: ['Latón', 'Vidrio'], cuidado: 'laton', rating: 4.8, resenas: 8, fecha: '2026-03-15',
    desc: 'Farol de latón forjado con paneles de vidrio, para vela o foco LED a pilas. Se cuelga en la entrada o se apoya en el suelo de una galería.',
    detalles: ['Estructura de latón forjado', 'Paneles de vidrio templado', 'Admite vela o foco LED a pilas', 'Asa para colgar'],
    medidas: M('18×18×40', '2,2') }),
  P({ id: 'farol-coimata', nombre: 'Farol Coimata', g: 'm', cat: 'iluminacion', sub: 'faroles', taller: 'luz-de-valle', amb: ['entrada', 'comedor'],
    precio: 980, material: 'Vidrio', materiales: ['Vidrio', 'Cuero'], cuidado: 'vidrio', rating: 4.7, resenas: 6, fecha: '2026-09-10',
    desc: 'Cilindro de vidrio soplado grueso con asa de cuero, pensado para velas. Sobre la mesa del patio, protege la llama del viento del valle.',
    detalles: ['Vidrio soplado de 5 mm', 'Asa de cuero curtido', 'Para velas de hasta 8 cm de diámetro', 'Apto para exterior cubierto'],
    medidas: D('16×30', '1,9') }),
  P({ id: 'farol-huatajata', nombre: 'Farol Huatajata', g: 'm', cat: 'iluminacion', sub: 'faroles', taller: 'colectivo-totora', amb: ['entrada', 'dormitorio'],
    precio: 720, material: 'Totora', materiales: ['Totora', 'Vidrio'], cuidado: 'totora', nuevo: true, rating: 4.6, resenas: 3, fecha: '2026-11-30',
    desc: 'Farol de totora tejida con un vaso de vidrio dentro para una vela o luz LED. Lleva el nombre del pueblo de constructores de balsas a orillas del lago.',
    detalles: ['Totora tejida a mano', 'Vaso interior de vidrio', 'Incluye luz LED a pilas', 'Uso interior'],
    medidas: D('20×32', '0,7') }),

  /* ============================== ILUMINACIÓN · Pantallas */
  P({ id: 'pantalla-de-totora-tunari', nombre: 'Pantalla de totora Tunari', g: 'f', cat: 'iluminacion', sub: 'pantallas', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 560, material: 'Totora', cuidado: 'totora', rating: 4.8, resenas: 12, fecha: '2026-06-05',
    desc: 'Solo la pantalla del Colgante Tunari, para colocar sobre una instalación que ya tienes. Se adapta a portalámparas E27 estándar.',
    detalles: ['Totora tejida a mano', 'Aro de ajuste para E27', 'No incluye cable ni foco', 'Se envía plegada en caja'],
    medidas: D('45×28', '0,5') }),
  P({ id: 'pantalla-de-ratan-charcas', nombre: 'Pantalla de ratán Charcas', g: 'f', verbo: 'Tejida', cat: 'iluminacion', sub: 'pantallas', taller: 'oficio-sur', amb: ['comedor', 'sala'],
    precio: 620, material: 'Ratán', cuidado: 'ratan', rating: 4.7, resenas: 7, fecha: '2026-07-08',
    desc: 'Pantalla de ratán con el mismo tejido de la Silla Charcas. Proyecta una trama de luz y sombra sobre paredes y techo.',
    detalles: ['Ratán natural tejido a mano', 'Aro de ajuste para E27', 'No incluye cable ni foco', 'Diámetro: 40 cm'],
    medidas: D('40×30', '0,6') }),
  P({ id: 'pantalla-san-lorenzo', nombre: 'Pantalla de vidrio San Lorenzo', g: 'f', cat: 'iluminacion', sub: 'pantallas', taller: 'luz-de-valle', amb: ['comedor', 'estudio'],
    precio: 690, material: 'Vidrio', cuidado: 'vidrio', rating: 4.8, resenas: 5, fecha: '2026-08-20',
    desc: 'Campana de vidrio soplado de repuesto o para renovar una lámpara antigua. Encaja en portalámparas E27 con rosca de ajuste.',
    detalles: ['Vidrio soplado a mano', 'Boca con rosca para E27', 'No incluye cable ni foco', 'Cada pieza varía levemente'],
    medidas: D('24×22', '0,8') }),

  /* ============================== DECORACIÓN · Jarrones */
  P({ id: 'jarron-tiquipaya', nombre: 'Jarrón Tiquipaya', g: 'm', cat: 'decoracion', sub: 'jarrones', taller: 'casa-barro', amb: ['sala', 'entrada', 'comedor'],
    precio: 380, material: 'Cerámica', materiales: ['Cerámica', 'Arcilla'], acabado: 'Tierra roja', cuidado: 'ceramica', mv: true, n: 4, rating: 4.9, resenas: 46, fecha: '2026-01-15',
    variantes: [
      { nombre: 'Tierra roja', hex: '#A0533A', imgs: ['/img/p/jarron-tiquipaya-1.jpg'] },
      { nombre: 'Engobe blanco', hex: '#EDE6DA', imgs: ['/img/p/jarron-tiquipaya-2.jpg'] },
      { nombre: 'Terracota', hex: '#C46A3C', imgs: ['/img/p/jarron-tiquipaya-3.jpg'] }
    ],
    opciones: { nombre: 'Tamaño', valores: [{ nombre: 'Mediano · 32 cm', extra: 0 }, { nombre: 'Grande', extra: 140 }] },
    desc: 'Jarrón de arcilla roja de Tiquipaya modelado en torno y cocido en horno de leña. Cada uno sale del torno con la marca de los dedos de la ceramista: esa huella es la firma del taller.',
    detalles: ['Material: arcilla roja de Tiquipaya, modelada en torno', 'Interior: esmalte transparente sin plomo', 'Acabado: engobe mate aplicado a mano', 'Cocción: horno a leña, 1.000 °C', 'Boca: Ø 8 cm', 'Apto para agua y flores frescas'],
    medidas: D('18×32', '1,4'), medidasTexto: 'Ø 18 × 32 cm (diámetro × alto)' }),
  P({ id: 'jarron-tiquipaya-blanco', nombre: 'Jarrón Tiquipaya blanco', g: 'm', cat: 'decoracion', sub: 'jarrones', taller: 'casa-barro', amb: ['sala', 'dormitorio'],
    precio: 420, material: 'Cerámica', acabado: 'Engobe blanco', cuidado: 'ceramica', nuevo: true, rating: 4.8, resenas: 12, fecha: '2026-11-15',
    desc: 'El Jarrón Tiquipaya cubierto con engobe blanco mate, que deja asomar la tierra roja en los bordes. Luce solo, sin flores, sobre una mesa de madera oscura.',
    detalles: ['Arcilla roja con engobe blanco', 'Esmalte interior sin plomo', 'Horno a leña, 1.000 °C', 'Apto para agua'],
    medidas: D('18×32', '1,4') }),
  P({ id: 'vasija-quillacollo', nombre: 'Vasija Quillacollo', g: 'f', cat: 'decoracion', sub: 'jarrones', taller: 'casa-barro', amb: ['entrada', 'sala'],
    precio: 460, material: 'Cerámica', acabado: 'Terracota', cuidado: 'ceramica', rating: 4.8, resenas: 16, fecha: '2026-04-28',
    desc: 'Vasija de boca ancha y cuerpo redondo, con la forma de las tinajas que se usaban para la chicha en el valle. Bruñida a mano con una piedra de río.',
    detalles: ['Arcilla de Quillacollo', 'Superficie bruñida con piedra', 'Sin esmalte: uso decorativo o flores secas', 'Cada pieza es única'],
    medidas: D('26×28', '2,2') }),
  P({ id: 'jarron-sacaba', nombre: 'Jarrón Sacaba', g: 'm', cat: 'decoracion', sub: 'jarrones', taller: 'casa-barro', amb: ['comedor', 'sala'],
    precio: 520, material: 'Cerámica', acabado: 'Terracota', cuidado: 'ceramica', rating: 4.7, resenas: 9, fecha: '2026-06-18',
    desc: 'Jarrón alto de cuello estrecho en terracota naranja, para una sola rama o un par de flores largas. Esmaltado por dentro.',
    detalles: ['Terracota modelada en torno', 'Esmalte interior sin plomo', 'Altura: 40 cm', 'Apto para agua'],
    medidas: D('16×40', '1,7') }),

  /* ============================== DECORACIÓN · Cerámica de mesa */
  P({ id: 'juego-casa-barro-3', nombre: 'Juego Casa Barro · 3 piezas', g: 'm', cat: 'decoracion', sub: 'ceramica-de-mesa', taller: 'casa-barro', amb: ['comedor', 'sala'],
    precio: 690, material: 'Cerámica', cuidado: 'ceramica', set: true, rating: 4.9, resenas: 20, fecha: '2026-03-05',
    desc: 'Tres piezas de tierra roja que se usan juntas o por separado: un jarrón bajo, un cuenco y una botella. Un buen punto de partida para una mesa o un aparador.',
    detalles: ['Incluye jarrón bajo, cuenco y botella', 'Arcilla roja con engobe a mano', 'Horno a leña, 1.000 °C', 'Esmaltadas por dentro'],
    medidas: D('22×30', '3,1'), medidasTexto: 'Alturas: 30, 12 y 24 cm' }),
  P({ id: 'cuencos-punata-par', nombre: 'Cuencos Punata · par', g: 'mp', cat: 'decoracion', sub: 'ceramica-de-mesa', taller: 'casa-barro', amb: ['comedor'],
    precio: 310, material: 'Cerámica', cuidado: 'ceramica', rating: 4.8, resenas: 18, fecha: '2026-05-02',
    desc: 'Par de cuencos de cerámica para sopa, ensalada o fruta. Esmaltados por dentro y con el exterior de barro crudo al tacto.',
    detalles: ['Dos cuencos de Ø 16 cm', 'Esmalte sin plomo, apto para alimentos', 'Lavar a mano', 'Aptos para microondas'],
    medidas: D('16×8', '0,9') }),
  P({ id: 'fuente-cliza', nombre: 'Fuente Cliza', g: 'f', cat: 'decoracion', sub: 'ceramica-de-mesa', taller: 'casa-barro', amb: ['comedor'],
    precio: 450, material: 'Cerámica', cuidado: 'ceramica', rating: 4.7, resenas: 10, fecha: '2026-07-25',
    desc: 'Fuente ovalada para servir, con bordes levantados y engobe blanco por dentro. Pensada para el pique, el silpancho o un pan recién horneado.',
    detalles: ['Arcilla roja con engobe blanco', 'Esmalte apto para alimentos', 'Largo: 38 cm', 'Apta para horno hasta 200 °C'],
    medidas: M('38×24×6', '1,6') }),

  /* ============================== DECORACIÓN · Cestería */
  P({ id: 'cesto-totora', nombre: 'Cesto Totora', g: 'm', cat: 'decoracion', sub: 'cesteria', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 320, material: 'Totora', cuidado: 'totora', rating: 4.8, resenas: 22, fecha: '2026-02-08',
    desc: 'Cesto redondo de totora trenzada, firme y liviano. Para mantas, juguetes, leña o una planta grande con su maceta.',
    detalles: ['Totora del Titicaca trenzada a mano', 'Asas tejidas en la misma trenza', 'Altura: 35 cm', 'Uso interior'],
    medidas: D('38×35', '0,8') }),
  P({ id: 'cestas-copacabana-par', nombre: 'Cestas Copacabana · par', g: 'fp', cat: 'decoracion', sub: 'cesteria', taller: 'colectivo-totora', amb: ['entrada', 'dormitorio'],
    precio: 540, material: 'Totora', cuidado: 'totora', mv: true, rating: 4.9, resenas: 25, fecha: '2026-03-18',
    desc: 'Dos cestas de distinto tamaño que se guardan una dentro de la otra. Ordenan sin esconder: zapatos en la entrada, toallas en el baño o revistas junto al sofá.',
    detalles: ['Dos tamaños: 30 y 24 cm de diámetro', 'Totora y lana de llama', 'Tejidas a mano', 'Se guardan una dentro de la otra'],
    medidas: D('30×26', '0,9') }),
  P({ id: 'cesta-tejida-a-mano', nombre: 'Cesta tejida a mano', g: 'f', cat: 'decoracion', sub: 'cesteria', taller: 'colectivo-totora', amb: ['comedor', 'entrada'],
    precio: 290, material: 'Totora', cuidado: 'totora', rating: 4.7, resenas: 14, fecha: '2026-05-22',
    desc: 'Cesta baja y abierta para el pan, la fruta o las llaves. Su trenza de tres hebras es la primera que aprenden las tejedoras del colectivo.',
    detalles: ['Totora trenzada a mano', 'Trenza de tres hebras', 'Diámetro: 32 cm', 'Uso interior'],
    medidas: D('32×12', '0,4') }),
  P({ id: 'cesto-de-lana-y-totora', nombre: 'Cesto de lana y totora', g: 'm', cat: 'decoracion', sub: 'cesteria', taller: 'colectivo-totora', amb: ['dormitorio', 'sala'],
    precio: 420, material: 'Totora', materiales: ['Totora', 'Lana de llama'], cuidado: 'totora', rating: 4.8, resenas: 8, fecha: '2026-09-18',
    desc: 'Cesto de totora con franjas de lana de llama teñida con tintes vegetales. Combina la firmeza de la fibra del lago con la suavidad del altiplano.',
    detalles: ['Totora y lana de llama', 'Tintes vegetales', 'Altura: 30 cm', 'Uso interior'],
    medidas: D('34×30', '0,7') }),
  P({ id: 'funda-de-totora-para-maceta', nombre: 'Funda de totora para maceta', g: 'f', cat: 'decoracion', sub: 'cesteria', taller: 'colectivo-totora', amb: ['sala', 'estudio', 'entrada'],
    precio: 240, material: 'Totora', cuidado: 'totora', rating: 4.6, resenas: 11, fecha: '2026-10-12',
    desc: 'Funda tejida para esconder la maceta de plástico de tus plantas de interior. Lleva una base impermeable para que el agua no dañe la totora.',
    detalles: ['Totora tejida a mano', 'Base interior impermeable', 'Para macetas de hasta 24 cm', 'Uso interior'],
    medidas: D('26×24', '0,3') }),

  /* ============================== DECORACIÓN · Vidrio soplado */
  P({ id: 'vaso-soplado-tarija', nombre: 'Vaso soplado Tarija', g: 'm', cat: 'decoracion', sub: 'vidrio-soplado', taller: 'luz-de-valle', amb: ['comedor'],
    precio: 260, material: 'Vidrio', cuidado: 'vidrio', mv: true, rating: 4.8, resenas: 30, fecha: '2026-02-20',
    desc: 'Vaso de vidrio reciclado soplado con caña, con pequeñas burbujas atrapadas en el fondo. Pesa lo justo en la mano. Se vende por unidad.',
    detalles: ['Vidrio reciclado de botellas del valle', 'Capacidad: 300 ml', 'Lavar a mano', 'Cada vaso es distinto'],
    medidas: D('8×10', '0,3') }),
  P({ id: 'florero-luz-de-valle', nombre: 'Florero Luz de Valle', g: 'm', cat: 'decoracion', sub: 'vidrio-soplado', taller: 'luz-de-valle', amb: ['sala', 'comedor', 'dormitorio'],
    precio: 520, material: 'Vidrio', cuidado: 'vidrio', rating: 4.9, resenas: 13, fecha: '2026-06-08',
    desc: 'Florero de vidrio verde botella con cuello ondulado, soplado de una sola vez. La luz que lo atraviesa tiñe la mesa de verde.',
    detalles: ['Vidrio reciclado verde', 'Altura: 26 cm', 'Lavar a mano', 'Pieza única'],
    medidas: D('14×26', '0,9') }),
  P({ id: 'jarra-concepcion', nombre: 'Jarra Concepción', g: 'f', cat: 'decoracion', sub: 'vidrio-soplado', taller: 'luz-de-valle', amb: ['comedor'],
    precio: 480, material: 'Vidrio', cuidado: 'vidrio', nuevo: true, rating: 4.8, resenas: 6, fecha: '2026-11-18',
    desc: 'Jarra de vidrio transparente con asa aplicada en caliente. Para agua, limonada o el vino del valle de Concepción, de donde toma su nombre.',
    detalles: ['Vidrio soplado a mano', 'Capacidad: 1,2 litros', 'Asa aplicada en caliente', 'Lavar a mano'],
    medidas: D('13×24', '0,8') }),

  /* ============================== DECORACIÓN · Piedra */
  P({ id: 'bandeja-comanche', nombre: 'Bandeja Comanche', g: 'f', cat: 'decoracion', sub: 'piedra', taller: 'taller-andesita', amb: ['sala', 'comedor', 'entrada'],
    precio: 590, material: 'Piedra', materiales: ['Piedra', 'Andesita'], cuidado: 'piedra', rating: 4.8, resenas: 10, fecha: '2026-04-15',
    desc: 'Bandeja rectangular labrada en un solo bloque de andesita gris. Para servir quesos, ordenar perfumes o dejar las llaves al entrar.',
    detalles: ['Andesita de Comanche', 'Labrada y pulida a mano', 'Base con fieltro', 'Apta para alimentos secos'],
    medidas: M('36×20×3', '2,8') }),
  P({ id: 'sujetalibros-huayna-potosi', nombre: 'Sujetalibros Huayna Potosí · par', g: 'mp', cat: 'decoracion', sub: 'piedra', taller: 'taller-andesita', amb: ['estudio', 'sala'],
    precio: 420, material: 'Piedra', materiales: ['Piedra', 'Andesita'], cuidado: 'piedra', rating: 4.7, resenas: 8, fecha: '2026-07-04',
    desc: 'Par de bloques de andesita cortados en ángulo, como la silueta del Huayna Potosí. Pesados y firmes para sostener una fila de libros.',
    detalles: ['Andesita labrada a mano', 'Base con fieltro', 'Peso: 1,6 kg cada uno', 'Se venden en par'],
    medidas: M('12×10×16', '3,2') }),
  P({ id: 'mortero-achocalla', nombre: 'Mortero Achocalla', g: 'm', cat: 'decoracion', sub: 'piedra', taller: 'taller-andesita', amb: ['comedor'],
    precio: 380, material: 'Piedra', materiales: ['Piedra', 'Andesita'], cuidado: 'piedra', rating: 4.9, resenas: 15, fecha: '2026-03-28',
    desc: 'Mortero y mano de andesita, como el batán de las cocinas del altiplano. Para moler llajua, especias o simplemente lucir en la cocina.',
    detalles: ['Andesita labrada a mano', 'Incluye mano de piedra', 'Interior sin pulir para mejor molienda', 'Lavar solo con agua'],
    medidas: D('16×10', '3,4') }),

  /* ============================== DECORACIÓN · Velas */
  P({ id: 'portavelas-tiquipaya', nombre: 'Portavelas Tiquipaya', g: 'm', cat: 'decoracion', sub: 'velas', taller: 'casa-barro', amb: ['comedor', 'sala'],
    precio: 240, material: 'Cerámica', cuidado: 'ceramica', rating: 4.7, resenas: 9, fecha: '2026-08-15',
    desc: 'Candelero bajo de cerámica de tierra roja, con un plato ancho que recoge la cera. Incluye una vela de cera de abeja de los Yungas.',
    detalles: ['Cerámica de tierra roja', 'Incluye vela de cera de abeja', 'Para velas de hasta 3 cm de diámetro', 'Base con fieltro'],
    medidas: D('12×8', '0,5') }),
  P({ id: 'portavelas-calacoto', nombre: 'Portavelas Calacoto', g: 'm', verbo: 'Forjado', cat: 'decoracion', sub: 'velas', taller: 'taller-andesita', amb: ['comedor', 'entrada'],
    precio: 360, material: 'Latón', materiales: ['Latón', 'Piedra'], cuidado: 'laton', rating: 4.8, resenas: 7, fecha: '2026-09-28',
    desc: 'Candelabro de latón forjado sobre un pequeño disco de andesita. Para una vela alta en el centro de la mesa.',
    detalles: ['Latón forjado y patinado', 'Base de andesita', 'Para velas de 2,2 cm', 'Altura: 18 cm'],
    medidas: D('10×18', '0,9') }),
  P({ id: 'velas-coroico-3', nombre: 'Velas de cera de abeja Coroico · 3', g: 'fp', verbo: 'Hechas', cat: 'decoracion', sub: 'velas', taller: 'colectivo-totora', amb: ['comedor', 'dormitorio'],
    precio: 180, material: 'Cera de abeja', materiales: ['Cera de abeja'], cuidado: 'cera', nuevo: true, rating: 4.9, resenas: 12, fecha: '2026-12-08',
    desc: 'Tres velas largas de cera de abeja pura de los Yungas, envueltas en una faja de totora tejida por el colectivo. Arden lento y huelen a miel.',
    detalles: ['Cera de abeja 100 % de los Yungas', 'Mecha de algodón', 'Duración: 8 horas cada una', 'Faja de totora tejida a mano'],
    medidas: D('2×25', '0,4') }),

  /* ============================== TEXTILES · Mantas */
  P({ id: 'manta-titicaca', nombre: 'Manta Titicaca', g: 'f', cat: 'textiles', sub: 'mantas', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 890, material: 'Lana de llama', materiales: ['Lana de llama'], cuidado: 'lana', mv: true, n: 4, rating: 4.9, resenas: 27, fecha: '2026-01-25',
    variantes: [
      { nombre: 'Natural', hex: '#E8DFCF', imgs: ['/img/p/manta-titicaca-1.jpg'] },
      { nombre: 'Mostaza', hex: '#C9963A', imgs: ['/img/p/manta-titicaca-3.jpg'] },
      { nombre: 'Gris piedra', hex: '#8E8B84', imgs: ['/img/p/manta-titicaca-4.jpg'] }
    ],
    opciones: { nombre: 'Medida', valores: [{ nombre: 'Individual · 130 × 180 cm', extra: 0 }, { nombre: 'Matrimonial', extra: 320 }] },
    desc: 'Manta de lana de llama hilada y teñida a mano en el altiplano, tejida en telar de pedal. Más liviana y cálida que la lana de oveja. Cada manta lleva una semana de telar y toda una vida de oficio.',
    detalles: ['Material: lana de llama 100 %, hilada a mano', 'Tintes vegetales: q’olle, nogal y cochinilla', 'Flecos: 8 cm, anudados a mano', 'Telar de pedal, 4 lizos', 'Acabado: lavado suave con jabón neutro'],
    medidas: L('130×180', '1,1'), medidasTexto: '130 × 180 cm (ancho × largo)' }),
  P({ id: 'manta-mostaza', nombre: 'Manta Mostaza', g: 'f', cat: 'textiles', sub: 'mantas', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 940, material: 'Lana de llama', materiales: ['Lana de llama', 'Alpaca'], acabado: 'Mostaza', cuidado: 'lana', nuevo: true, n: 3, rating: 4.8, resenas: 9, fecha: '2026-11-22',
    desc: 'Manta de llama y alpaca teñida con q’olle, una planta del altiplano que da este amarillo profundo. Tejido en espiga, suave y con mucho cuerpo.',
    detalles: ['Lana de llama y alpaca', 'Teñida con q’olle', 'Tejido en espiga', 'Flecos anudados a mano'],
    medidas: L('130×180', '1,2') }),
  P({ id: 'manta-tiwanaku', nombre: 'Manta Tiwanaku', g: 'f', cat: 'textiles', sub: 'mantas', taller: 'colectivo-totora', amb: ['dormitorio'],
    precio: 1080, material: 'Alpaca', materiales: ['Alpaca'], acabado: 'Gris piedra', cuidado: 'lana', rating: 4.9, resenas: 11, fecha: '2026-06-28',
    desc: 'Manta de alpaca en gris piedra con una franja escalonada inspirada en los relieves de Tiwanaku. Para los pies de la cama o las noches frías de invierno.',
    detalles: ['Alpaca 100 %', 'Color natural, sin teñir', 'Telar de pedal', 'Medida matrimonial disponible a pedido'],
    medidas: L('140×200', '1,3') }),

  /* ============================== TEXTILES · Cojines */
  P({ id: 'cojin-de-lino', nombre: 'Cojín de lino', g: 'm', verbo: 'Tejido', cat: 'textiles', sub: 'cojines', taller: 'oficio-sur', amb: ['sala', 'dormitorio'],
    precio: 290, material: 'Lino', materiales: ['Lino'], acabado: 'Crudo', cuidado: 'lino', rating: 4.7, resenas: 18, fecha: '2026-03-02',
    desc: 'Funda de lino crudo tejido en telar, con relleno de plumón. Combina con todo y se ablanda con cada lavado.',
    detalles: ['Funda de lino crudo con cierre oculto', 'Relleno de plumón incluido', 'Funda lavable', '45 × 45 cm'],
    medidas: L('45×45', '0,6') }),
  P({ id: 'cojin-de-alpaca', nombre: 'Cojín de alpaca', g: 'm', cat: 'textiles', sub: 'cojines', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 340, material: 'Alpaca', materiales: ['Alpaca'], cuidado: 'lana', rating: 4.8, resenas: 15, fecha: '2026-05-15',
    desc: 'Cojín de alpaca tejida en telar, con una cara lisa y otra en espiga. Abriga a la vista y al tacto.',
    detalles: ['Alpaca 100 %', 'Dos caras: lisa y espiga', 'Relleno de plumón incluido', '50 × 50 cm'],
    medidas: L('50×50', '0,7') }),
  P({ id: 'cojin-tarabuco', nombre: 'Cojín Tarabuco', g: 'm', verbo: 'Tejido', cat: 'textiles', sub: 'cojines', taller: 'oficio-sur', amb: ['sala'],
    precio: 380, material: 'Lana de oveja', materiales: ['Lana de oveja', 'Lino'], cuidado: 'lana', nuevo: true, rating: 4.9, resenas: 6, fecha: '2026-11-12',
    desc: 'Cojín con una franja de tejido tarabuqueño hecha por tejedoras de Tarabuco, sobre una base de lino crudo. Figuras de animales y flores que cuentan la vida del campo.',
    detalles: ['Franja de tejido tarabuqueño', 'Base de lino crudo', 'Relleno de plumón incluido', '40 × 60 cm'],
    medidas: L('40×60', '0,6') }),

  /* ============================== TEXTILES · Caminos de mesa */
  P({ id: 'camino-de-mesa-de-totora', nombre: 'Camino de mesa de totora', g: 'm', cat: 'textiles', sub: 'caminos-de-mesa', taller: 'colectivo-totora', amb: ['comedor'],
    precio: 360, material: 'Totora', cuidado: 'totora', limitada: true, rating: 4.8, resenas: 10, fecha: '2026-10-05',
    desc: 'Camino de mesa de totora fina tejida en telar, con bordes rematados en lana de llama. Edición limitada de la cosecha de este año.',
    detalles: ['Totora fina tejida en telar', 'Bordes de lana de llama', 'Edición limitada', 'Limpiar con paño seco'],
    medidas: L('35×180', '0,5') }),
  P({ id: 'camino-de-mesa-yamparaez', nombre: 'Camino de mesa Yamparáez', g: 'm', verbo: 'Tejido', cat: 'textiles', sub: 'caminos-de-mesa', taller: 'oficio-sur', amb: ['comedor'],
    precio: 320, material: 'Lino', materiales: ['Lino'], cuidado: 'lino', rating: 4.7, resenas: 8, fecha: '2026-07-18',
    desc: 'Camino de mesa de lino crudo con una guarda tejida en telar de cintura, como se hace en Yamparáez. Lavable y cada vez más suave.',
    detalles: ['Lino crudo', 'Guarda tejida a mano', 'Bordes con flecos cortos', 'Lavable en agua fría'],
    medidas: L('40×200', '0,4') }),
  P({ id: 'camino-de-mesa-achacachi', nombre: 'Camino de mesa Achacachi', g: 'm', cat: 'textiles', sub: 'caminos-de-mesa', taller: 'colectivo-totora', amb: ['comedor'],
    precio: 410, material: 'Alpaca', materiales: ['Alpaca', 'Lana de llama'], cuidado: 'lana', rating: 4.8, resenas: 5, fecha: '2026-09-05',
    desc: 'Camino de mesa de alpaca con franjas en tonos de tierra: crudo, café y gris. Da calidez a una mesa de madera clara.',
    detalles: ['Alpaca y lana de llama', 'Colores naturales, sin teñir', 'Telar de pedal', 'Lavar a mano'],
    medidas: L('35×190', '0,6') }),

  /* ============================== TEXTILES · Individuales */
  P({ id: 'individuales-de-totora-4', nombre: 'Individuales de totora · 4', g: 'mp', cat: 'textiles', sub: 'individuales', taller: 'colectivo-totora', amb: ['comedor'],
    precio: 280, material: 'Totora', cuidado: 'totora', mv: true, rating: 4.8, resenas: 24, fecha: '2026-02-12',
    desc: 'Juego de cuatro individuales redondos de totora trenzada en espiral. Resisten platos calientes y le dan textura a cualquier mesa.',
    detalles: ['Cuatro piezas de Ø 36 cm', 'Totora trenzada a mano', 'Resisten calor moderado', 'Limpiar con paño húmedo'],
    medidas: D('36×1', '0,6') }),
  P({ id: 'individuales-de-cuero-potolo-4', nombre: 'Individuales de cuero Potolo · 4', g: 'mp', cat: 'textiles', sub: 'individuales', taller: 'oficio-sur', amb: ['comedor'],
    precio: 360, material: 'Cuero', materiales: ['Cuero'], cuidado: 'cuero', rating: 4.7, resenas: 7, fecha: '2026-08-10',
    desc: 'Cuatro individuales de cuero curtido vegetal con una costura perimetral a mano. Ganan pátina con el uso y se limpian con un paño.',
    detalles: ['Cuero curtido con taninos vegetales', 'Costura a mano con hilo encerado', 'Cuatro piezas de 45 × 32 cm', 'Limpiar con paño húmedo'],
    medidas: L('45×32', '0,9') }),
  P({ id: 'individuales-de-lana-sorata-4', nombre: 'Individuales de lana Sorata · 4', g: 'mp', cat: 'textiles', sub: 'individuales', taller: 'colectivo-totora', amb: ['comedor'],
    precio: 300, material: 'Lana de llama', materiales: ['Lana de llama'], cuidado: 'lana', nuevo: true, rating: 4.8, resenas: 4, fecha: '2026-12-03',
    desc: 'Cuatro individuales de lana de llama tejidos en telar, con franjas finas teñidas con nogal. Absorben el ruido de la vajilla y abrigan la mesa.',
    detalles: ['Lana de llama', 'Teñidos con nogal', 'Cuatro piezas de 45 × 33 cm', 'Lavar a mano'],
    medidas: L('45×33', '0,5') }),

  /* ============================== TEXTILES · Tapices */
  P({ id: 'tapiz-altiplano', nombre: 'Tapiz Altiplano', g: 'm', cat: 'textiles', sub: 'tapices', taller: 'colectivo-totora', amb: ['sala', 'dormitorio'],
    precio: 1650, estado: 'bajo-pedido', material: 'Lana de llama', materiales: ['Lana de llama', 'Alpaca'], cuidado: 'lana', rating: 4.9, resenas: 8, fecha: '2026-06-12',
    desc: 'Tapiz de pared tejido en telar con lana de llama y alpaca, en franjas que recuerdan los cerros y el lago al atardecer. Se entrega con un listón de madera para colgar.',
    detalles: ['Lana de llama y alpaca', 'Tintes vegetales', 'Listón de madera para colgar', 'Hecho a pedido en 3 semanas'],
    medidas: L('90×120', '1,4') }),
  P({ id: 'tapiz-jalqa', nombre: 'Tapiz Jalq’a', g: 'm', verbo: 'Tejido', cat: 'textiles', sub: 'tapices', taller: 'oficio-sur', amb: ['sala', 'estudio'],
    precio: 2200, estado: 'bajo-pedido', material: 'Lana de oveja', materiales: ['Lana de oveja'], cuidado: 'lana', limitada: true, rating: 5.0, resenas: 5, fecha: '2026-10-28',
    desc: 'Tapiz con el tejido jalq’a de las comunidades de Potolo: animales fantásticos en negro y rojo sobre un fondo oscuro. Cada pieza lleva meses de trabajo y es irrepetible.',
    detalles: ['Lana de oveja hilada a mano', 'Tejido jalq’a de Potolo', 'Pieza única y firmada', 'Listón de madera para colgar'],
    medidas: L('70×100', '1,1') }),
  P({ id: 'tapiz-lago-sagrado', nombre: 'Tapiz Lago Sagrado', g: 'm', cat: 'textiles', sub: 'tapices', taller: 'colectivo-totora', amb: ['dormitorio', 'entrada'],
    precio: 1350, material: 'Totora', materiales: ['Totora', 'Lana de llama'], cuidado: 'totora', rating: 4.7, resenas: 6, fecha: '2026-08-25',
    desc: 'Tapiz que combina totora fina y lana de llama en un tejido de relieve. Sobre la cabecera de la cama o en el recibidor, trae el lago a la pared.',
    detalles: ['Totora fina y lana de llama', 'Tejido en relieve', 'Listón de madera para colgar', 'Uso interior'],
    medidas: L('60×90', '0,9') }),

  /* ============================== TEXTILES · Alfombras */
  P({ id: 'alfombra-de-totora-huatajata', nombre: 'Alfombra de totora Huatajata', g: 'f', cat: 'textiles', sub: 'alfombras', taller: 'colectivo-totora', amb: ['sala', 'entrada'],
    precio: 980, material: 'Totora', cuidado: 'totora', rating: 4.6, resenas: 9, fecha: '2026-04-05',
    desc: 'Alfombra plana de totora trenzada, fresca bajo los pies. Ideal para galerías, recibidores y salas de clima cálido.',
    detalles: ['Totora trenzada a mano', 'Reverso antideslizante', 'Uso interior o galería cubierta', 'Aspirar sin cepillo giratorio'],
    medidas: L('120×180', '3,2') }),
  P({ id: 'alfombra-ulla-ulla', nombre: 'Alfombra de lana de llama Ulla Ulla', g: 'f', cat: 'textiles', sub: 'alfombras', taller: 'colectivo-totora', amb: ['dormitorio', 'sala'],
    precio: 1850, estado: 'bajo-pedido', material: 'Lana de llama', materiales: ['Lana de llama'], cuidado: 'lana', rating: 4.9, resenas: 7, fecha: '2026-07-10',
    desc: 'Alfombra gruesa de lana de llama en colores naturales, de las llamas de la reserva de Ulla Ulla. Tibia y silenciosa, para el dormitorio.',
    detalles: ['Lana de llama natural, sin teñir', 'Tejida en telar de pedal', 'Hecha a pedido en 3 semanas', 'Medidas especiales a pedido'],
    medidas: L('140×200', '6,5') }),
  P({ id: 'alfombra-tarabuco', nombre: 'Alfombra Tarabuco', g: 'f', verbo: 'Tejida', cat: 'textiles', sub: 'alfombras', taller: 'oficio-sur', amb: ['sala', 'estudio'],
    precio: 2100, estado: 'bajo-pedido', material: 'Lana de oveja', materiales: ['Lana de oveja'], cuidado: 'lana', rating: 4.8, resenas: 5, fecha: '2026-09-22',
    desc: 'Alfombra de lana de oveja con bordes de figuras tarabuqueñas y un campo central liso en crudo. Une la tradición del sur con una sala contemporánea.',
    detalles: ['Lana de oveja hilada a mano', 'Bordes con tejido tarabuqueño', 'Hecha a pedido en 4 semanas', 'Reverso antideslizante opcional'],
    medidas: L('160×230', '8') })
];

/* ------------------------------------------------------------------ reseñas */
const NOMBRES = ['Carla M.', 'Diego R.', 'Lucía P.', 'Andrés V.', 'María José S.', 'Fernando C.', 'Valeria T.', 'Javier Q.', 'Paola G.', 'Rodrigo A.', 'Gabriela L.', 'Mauricio F.', 'Natalia R.', 'Sergio B.', 'Camila O.', 'Álvaro M.', 'Daniela H.', 'Ricardo Z.', 'Ximena C.', 'Luis Fernando P.', 'Mariana E.', 'Jorge U.', 'Verónica A.', 'Tomás N.'];
const CIUDADES = ['Santa Cruz', 'La Paz', 'Cochabamba', 'Sucre', 'Tarija', 'Santa Cruz', 'Oruro', 'Potosí', 'Santa Cruz', 'Cochabamba', 'Trinidad', 'La Paz'];
const PLANTILLAS = {
  general: [
    ['Se nota el trabajo a mano', 'Se ve y se siente que alguien la hizo con cuidado. Nos mandaron fotos antes del envío y llegó tal cual.'],
    ['Llegó muy bien embalada', 'El envío a {ciudad} tardó menos de lo que esperaba y venía protegida por todos lados. La pieza es preciosa.'],
    ['Mejor que en la foto', 'En persona el material es más bonito todavía. Ya es de lo que más nos gusta de la casa.'],
    ['Buena atención por WhatsApp', 'Tenía dudas con las medidas y me respondieron rápido. Me ayudaron a elegir y acerté.'],
    ['Un regalo perfecto', 'La compré para regalar y la persona quedó encantada. Viene con una tarjeta del taller que es un detalle muy lindo.'],
    ['Vale lo que cuesta', 'No es barata, pero se nota la calidad. Prefiero una pieza así que tres de tienda.']
  ],
  mobiliario: [
    ['Firme y muy bien terminada', 'La madera tiene una veta preciosa y las uniones son perfectas. No se mueve nada.'],
    ['Cómoda para el día a día', 'La usamos todos los días desde hace meses y sigue como nueva. El aceite natural le da un tono muy cálido.'],
    ['Esperé, pero valió la pena', 'Al ser bajo pedido tardó unas semanas, pero nos fueron avisando cada paso. Quedó perfecta en el espacio.']
  ],
  iluminacion: [
    ['La luz que buscaba', 'De noche crea un ambiente muy cálido. Las sombras que proyecta son lo mejor.'],
    ['Fácil de instalar', 'Viene con todo para montarla. En diez minutos estaba encendida.'],
    ['Cambió la sala', 'Pasamos de una luz fría de techo a esta y la casa parece otra.']
  ],
  decoracion: [
    ['Tiene alma', 'Se notan las marcas de la mano de quien la hizo. Cada vez que la miro descubro algo.'],
    ['Pieza única', 'Es distinta a la de la foto, como avisan, y justo eso me encanta. El color es precioso.'],
    ['Perfecta para la mesa', 'La uso a diario y recibo comentarios cada vez que vienen visitas.']
  ],
  textiles: [
    ['Abriga muchísimo', 'Es suave y muy abrigada. La usamos en el sofá todo el invierno.'],
    ['Colores naturales preciosos', 'Los tintes vegetales dan unos tonos que no se consiguen en otro lado. Se ve muy elegante.'],
    ['Mejora con el uso', 'Después del primer lavado quedó todavía más suave. Muy buena calidad del tejido.']
  ],
  cuatro: [
    ['Bonita, con un detalle', 'Me encanta, aunque es algo más grande de lo que imaginaba. Revisen bien las medidas antes de comprar.'],
    ['Muy linda, tardó un poco', 'La pieza es hermosa; el envío tardó un par de días más de lo previsto, pero me avisaron.'],
    ['Buena compra', 'Cumple lo que promete. Le quito una estrella solo porque el tono es un poco distinto al de la foto.']
  ]
};
const FIGMA_RESENAS = {
  'silla-cotoca': [
    { nombre: 'Carla M.', ciudad: 'Cochabamba', rating: 5, fecha: '2026-11-02', titulo: 'Mejor de lo que esperaba', texto: 'La veta del roble es preciosa y es muy firme. Llegó a Cochabamba en cinco semanas, bien embalada.', variante: 'Acabado: Roble natural · Asiento: Lino', verificada: true },
    { nombre: 'Diego R.', ciudad: 'Santa Cruz', rating: 5, fecha: '2026-10-14', titulo: 'Se nota el trabajo a mano', texto: 'Compramos seis para el comedor. Nos mandaron fotos del control de calidad antes de enviarlas.', variante: 'Acabado: Ebonizado · Asiento: Cuero', verificada: true },
    { nombre: 'Lucía P.', ciudad: 'La Paz', rating: 4, fecha: '2026-09-21', titulo: 'Cómoda y bonita', texto: 'El lino es algo claro para casa con niños; el cuero habría sido mejor opción para nosotros.', variante: 'Acabado: Morado aceitado · Asiento: Lino', verificada: true }
  ],
  'colgante-tunari': [
    { nombre: 'Carla M.', ciudad: 'Cochabamba', rating: 5, fecha: '2026-11-28', titulo: 'La luz que buscaba', texto: 'De noche el tejido dibuja sombras en todo el techo. Llegó a Cochabamba en tres semanas, bien embalado.', variante: 'Tono: Natural · Tamaño: Mediano', verificada: true },
    { nombre: 'Diego R.', ciudad: 'Santa Cruz', rating: 5, fecha: '2026-11-19', titulo: 'Se nota el trabajo a mano', texto: 'Compramos tres para la mesa del comedor. Nos mandaron fotos de la prueba de luz antes de enviarlos.', variante: 'Tono: Teñido oscuro · Tamaño: Grande', verificada: true },
    { nombre: 'Lucía P.', ciudad: 'La Paz', rating: 4, fecha: '2026-11-10', titulo: 'Bonito, algo pequeño', texto: 'Para una sala amplia conviene el grande; el mediano queda mejor sobre la mesa.', variante: 'Tono: Bicolor · Tamaño: Mediano', verificada: true }
  ],
  'jarron-tiquipaya': [
    { nombre: 'Carla M.', ciudad: 'Cochabamba', rating: 5, fecha: '2026-11-25', titulo: 'El color de la tierra', texto: 'El rojo es más cálido que en la foto y se nota la mano del ceramista. Llegó a La Paz en cuatro días.', variante: 'Engobe: Tierra roja · Tamaño: Mediano', verificada: true },
    { nombre: 'Diego R.', ciudad: 'Santa Cruz', rating: 5, fecha: '2026-11-03', titulo: 'Se nota el trabajo a mano', texto: 'Compramos tres para la entrada. Nos mandaron fotos de cada pieza antes de enviarlas.', variante: 'Engobe: Engobe blanco · Tamaño: Grande', verificada: true },
    { nombre: 'Lucía P.', ciudad: 'La Paz', rating: 4, fecha: '2026-10-17', titulo: 'Bonito, pero pesa', texto: 'Es más pesado de lo que pensaba; queda firme incluso con ramas largas.', variante: 'Engobe: Terracota · Tamaño: Mediano', verificada: true }
  ],
  'manta-titicaca': [
    { nombre: 'Carla M.', ciudad: 'Cochabamba', rating: 5, fecha: '2026-11-30', titulo: 'Abriga muchísimo', texto: 'Es suave y muy abrigada; la usamos en el sofá todo el invierno. Llegó a Cochabamba en tres días.', variante: 'Color: Natural · Medida: Individual', verificada: true },
    { nombre: 'Diego R.', ciudad: 'Santa Cruz', rating: 5, fecha: '2026-11-08', titulo: 'Se nota el trabajo a mano', texto: 'Compramos dos para las camas. Nos mandaron fotos del telar antes de enviarlas.', variante: 'Color: Gris piedra · Medida: Matrimonial', verificada: true },
    { nombre: 'Lucía P.', ciudad: 'La Paz', rating: 4, fecha: '2026-10-22', titulo: 'Bonita, suelta algo de pelo', texto: 'Los primeros días suelta un poco de pelo; después de lavarla quedó perfecta.', variante: 'Color: Mostaza · Medida: Individual', verificada: true }
  ]
};

function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
function generarResenas(p) {
  const h = hash(p.id);
  const cuantas = 3 + (h % 2); // 3 o 4
  const propias = PLANTILLAS[p.cat];
  const out = [];
  for (let i = 0; i < cuantas; i++) {
    const k = (h >>> (i * 3)) + i * 7;
    const nombre = NOMBRES[(k + i * 5) % NOMBRES.length];
    const ciudad = CIUDADES[(k >>> 2) % CIUDADES.length];
    let rating = 5, plantilla;
    if (i === cuantas - 1 && (p.rating || 5) < 4.9) { rating = 4; plantilla = PLANTILLAS.cuatro[k % 3]; }
    else plantilla = i % 2 === 0 ? propias[(k + i) % propias.length] : PLANTILLAS.general[(k + i) % PLANTILLAS.general.length];
    const mes = 11 - ((k + i * 2) % 9);
    const dia = 1 + ((k >>> 4) % 27);
    out.push({
      nombre, ciudad, rating,
      fecha: `2026-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`,
      titulo: plantilla[0], texto: plantilla[1].replace('{ciudad}', ciudad), variante: null, verificada: true
    });
  }
  // sin nombres repetidos
  const vistos = new Set();
  out.forEach((r, i) => { while (vistos.has(r.nombre)) r.nombre = NOMBRES[(NOMBRES.indexOf(r.nombre) + 1) % NOMBRES.length]; vistos.add(r.nombre); });
  return out.sort((a, b) => b.fecha.localeCompare(a.fecha));
}

export const RESENAS = {};
for (const p of PRODUCTOS) RESENAS[p.id] = FIGMA_RESENAS[p.id] ? [...FIGMA_RESENAS[p.id], ...generarResenas(p).slice(0, 1)] : generarResenas(p);

/* ------------------------------------------------------------------ consultas */
export function norm(s) {
  return String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’'´`]/g, '').trim();
}

const _porId = new Map(PRODUCTOS.map(p => [p.id, p]));
export function porId(id) { return _porId.get(id) || null; }
export function categoriaPorSlug(slug) { return CATEGORIAS.find(c => c.slug === slug) || null; }
export function subPorSlug(cat, sub) { const c = categoriaPorSlug(cat); return c ? (c.subs.find(s => s.slug === sub) || null) : null; }

export const NOVEDADES = PRODUCTOS.filter(p => p.nuevo).sort((a, b) => b.fecha.localeCompare(a.fecha));
export const MAS_VENDIDOS = PRODUCTOS.filter(p => p.masVendido).sort((a, b) => (b.resenas || 0) - (a.resenas || 0));
export const EDICIONES_LIMITADAS = PRODUCTOS.filter(p => p.edicionLimitada);

function ordenar(lista, orden) {
  const l = [...lista];
  switch (orden) {
    case 'precio-asc': return l.sort((a, b) => a.precio - b.precio);
    case 'precio-desc': return l.sort((a, b) => b.precio - a.precio);
    case 'novedad': return l.sort((a, b) => (b.nuevo - a.nuevo) || b.fecha.localeCompare(a.fecha));
    case 'valoracion': return l.sort((a, b) => (b.rating || 0) - (a.rating || 0));
    default: return l.sort((a, b) => (b.masVendido - a.masVendido) || ((b.rating || 0) * Math.log(2 + (b.resenas || 0)) - (a.rating || 0) * Math.log(2 + (a.resenas || 0))));
  }
}

/**
 * filtrar({cat, sub, ambiente, taller, novedades, masVendidos, material, estado, precioMin, precioMax, orden})
 * Todos los parámetros son opcionales. material, taller, sub y estado aceptan string o array.
 */
export function filtrar({ cat, sub, ambiente, taller, novedades, masVendidos, limitada, material, estado, precioMin, precioMax, orden } = {}) {
  const arr = v => (v == null || v === '' ? null : (Array.isArray(v) ? v : String(v).split(',')).filter(Boolean));
  const subs = arr(sub), talleres = arr(taller), mats = arr(material)?.map(norm), estados = arr(estado), ambs = arr(ambiente);
  const pMin = precioMin != null && precioMin !== '' ? Number(precioMin) : null;
  const pMax = precioMax != null && precioMax !== '' ? Number(precioMax) : null;
  const res = PRODUCTOS.filter(p =>
    (!cat || p.cat === cat) &&
    (!subs || subs.includes(p.sub)) &&
    (!ambs || ambs.some(a => p.ambientes.includes(a))) &&
    (!talleres || talleres.includes(p.taller)) &&
    (!novedades || novedades === '0' || p.nuevo) &&
    (!masVendidos || p.masVendido) &&
    (!limitada || p.edicionLimitada) &&
    (!mats || p.materiales.some(m => mats.includes(norm(m))) || mats.includes(norm(p.material))) &&
    (!estados || estados.includes(p.estado)) &&
    (pMin == null || p.precio >= pMin) &&
    (pMax == null || p.precio <= pMax)
  );
  return ordenar(res, orden);
}

/** Conteos para armar filtros a partir de una lista de productos. */
export function facetas(lista = PRODUCTOS) {
  const cuenta = (fn) => { const m = {}; for (const p of lista) for (const k of [].concat(fn(p))) m[k] = (m[k] || 0) + 1; return m; };
  return {
    sub: cuenta(p => p.sub),
    taller: cuenta(p => p.taller),
    material: cuenta(p => [...new Set(p.materiales)]),
    estado: cuenta(p => p.estado),
    ambiente: cuenta(p => p.ambientes),
    precio: lista.length ? { min: Math.min(...lista.map(p => p.precio)), max: Math.max(...lista.map(p => p.precio)) } : { min: 0, max: 0 }
  };
}

/** Búsqueda sin tildes ni mayúsculas: nombre, categoría, subcategoría, taller, ciudad, material. */
export function buscar(q) {
  const tokens = norm(q).split(/\s+/).filter(t => t.length > 0);
  if (!tokens.length) return [];
  const raiz = t => (t.length > 4 ? t.replace(/(es|s)$/, '') : t);
  const res = [];
  for (const p of PRODUCTOS) {
    const c = categoriaPorSlug(p.cat), s = c?.subs.find(x => x.slug === p.sub);
    const campos = {
      nombre: norm(p.nombre), cat: norm(c?.nombre), sub: norm(s?.nombre), taller: norm(p.tallerNombre),
      ciudad: norm(p.ciudad), material: norm(p.materiales.join(' ') + ' ' + p.material + ' ' + p.acabado), amb: norm(p.ambientes.join(' ')), desc: norm(p.descripcion)
    };
    let score = 0, ok = true;
    for (const t0 of tokens) {
      const t = raiz(t0);
      let st = 0;
      if (campos.nombre.split(/\s+/).some(w => w.startsWith(t))) st += 10; else if (campos.nombre.includes(t)) st += 7;
      if (campos.sub.includes(t)) st += 6;
      if (campos.cat.includes(t)) st += 4;
      if (campos.taller.includes(t)) st += 5;
      if (campos.ciudad.includes(t)) st += 4;
      if (campos.material.includes(t)) st += 4;
      if (campos.amb.includes(t)) st += 2;
      if (!st && t.length > 3 && campos.desc.includes(t)) st += 1;
      if (!st) { ok = false; break; }
      score += st;
    }
    if (ok) res.push({ p, score: score + (p.masVendido ? 1 : 0) });
  }
  return res.sort((a, b) => b.score - a.score).map(r => r.p);
}

/** Piezas relacionadas («Completa el ambiente»): mismo ambiente, otra subcategoría. */
export function relacionados(id, n = 4) {
  const p = porId(id); if (!p) return [];
  const otros = PRODUCTOS.filter(x => x.id !== id);
  const fijos = ['mesa-samaipata', 'colgante-tunari', 'jarron-tiquipaya', 'manta-titicaca', 'silla-cotoca'].filter(x => x !== id).map(porId);
  const mismos = otros.filter(x => x.ambientes.some(a => p.ambientes.includes(a)) && x.cat !== p.cat);
  const lista = [...new Set([...mismos.filter(x => fijos.includes(x)), ...mismos, ...fijos])];
  return lista.slice(0, n);
}

/** Otras piezas del mismo taller. */
export function delTaller(slug, n) { const l = PRODUCTOS.filter(p => p.taller === slug); return n ? l.slice(0, n) : l; }
