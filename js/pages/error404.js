import '/js/app.js?v=20261216b';

// Sugiere una búsqueda a partir de la ruta que no existe (p. ej. /silla-cotoca → «silla cotoca»)
const input = document.getElementById('e404-q');
const ruta = decodeURIComponent(location.pathname.replace(/^\/+|\/+$/g, '').replace(/\.html$/, ''));
const sugerida = ruta.split('/').pop().replace(/[-_]+/g, ' ').trim();
if (input && sugerida && sugerida !== '404') input.value = sugerida;
