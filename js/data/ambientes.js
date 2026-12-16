// artefacto · ambientes (Agente 2)
// «Compra el ambiente»: puntos x, y en % sobre la foto (origen arriba a la izquierda).

export const AMBIENTES = [
  {
    slug: 'sala',
    nombre: 'Sala',
    titulo: 'Una sala con luz de tarde',
    texto: 'Madera aceitada, lana de llama y una luz baja que invita a quedarse. Toca un punto de la foto para ver cada pieza.',
    img: '/img/amb/sala-luz-calida.jpg',
    imgSm: '/img/amb/sala-luz-calida-sm.jpg',
    puntos: [
      { x: 30, y: 30, id: 'colgante-tunari-grande' },
      { x: 50, y: 74, id: 'banco-lomerio' },
      { x: 74, y: 62, id: 'manta-titicaca' }
    ]
  },
  {
    slug: 'comedor',
    nombre: 'Comedor',
    titulo: 'Un comedor para quedarse en la sobremesa',
    texto: 'Tres piezas pensadas para usarse juntas. Toca un punto de la foto para ver cada una.',
    img: '/img/amb/comedor-madera.jpg',
    imgSm: '/img/amb/comedor-madera-sm.jpg',
    puntos: [
      { x: 52, y: 61, id: 'mesa-samaipata' },
      { x: 28, y: 70, id: 'silla-cotoca' },
      { x: 50, y: 18, id: 'colgante-tunari' }
    ]
  },
  {
    slug: 'dormitorio',
    nombre: 'Dormitorio',
    titulo: 'Un dormitorio en tonos de lana y barro',
    texto: 'Textiles del altiplano, cerámica del valle y una lámpara de noche de piedra torneada.',
    img: '/img/amb/sala-suave.jpg',
    imgSm: '/img/amb/sala-suave-sm.jpg',
    puntos: [
      { x: 40, y: 66, id: 'manta-tiwanaku' },
      { x: 70, y: 48, id: 'lampara-illimani' },
      { x: 22, y: 58, id: 'cojin-de-lino' }
    ]
  },
  {
    slug: 'estudio',
    nombre: 'Estudio',
    titulo: 'Un rincón para leer y trabajar',
    texto: 'Maderas del oriente, piedra del altiplano y buena luz para las horas largas.',
    img: '/img/amb/muebles-madera-tradicional.jpg',
    imgSm: '/img/amb/muebles-madera-tradicional-sm.jpg',
    puntos: [
      { x: 30, y: 45, id: 'estanteria-chiquitos' },
      { x: 62, y: 66, id: 'escritorio-tarabuco' },
      { x: 70, y: 36, id: 'lampara-sajama' }
    ]
  },
  {
    slug: 'entrada',
    nombre: 'Recibidor',
    titulo: 'Una entrada que recibe con calma',
    texto: 'Un banco para sentarse, una cesta para las llaves y un jarrón que saluda al llegar.',
    img: '/img/amb/banco-junto-a-ventana.jpg',
    imgSm: '/img/amb/banco-junto-a-ventana-sm.jpg',
    puntos: [
      { x: 48, y: 70, id: 'banco-yotala' },
      { x: 24, y: 78, id: 'cestas-copacabana-par' },
      { x: 70, y: 52, id: 'jarron-tiquipaya' }
    ]
  }
];

export function ambientePorSlug(slug) {
  return AMBIENTES.find(a => a.slug === slug) || null;
}
