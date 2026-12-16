# artefacto

E-commerce de diseño hecho a mano en Bolivia: mobiliario, iluminación, decoración y textiles de seis talleres, de Santa Cruz (416 m) a Copacabana (3.841 m).

Proyecto académico (examen de grado). El pago es **simulado**: no se hacen cobros ni se envían datos.

## Tecnología

Sitio estático sin build ni dependencias: HTML, CSS y JavaScript con módulos ES nativos. Carrito, favoritos y pedidos se guardan en `localStorage` y los datos del checkout en `sessionStorage`.

```
index.html, catalogo.html, producto.html …   páginas
css/base.css                                  tokens, tipografía y componentes compartidos
css/pages/*.css                               estilos de cada página
js/app.js                                     cabecera, pie, mega menú, buscador, mini carrito, carrito, favoritos y helpers
js/pages/*.js                                 lógica de cada página
js/data/*.js                                  catálogo, talleres, ambientes y diario
img/                                          imágenes optimizadas y marca (img/brand)
vercel.json                                   URLs limpias, caché y cabeceras
```

## Ver en local

Cualquier servidor estático sirve. Para tener URLs limpias como en Vercel (`/catalogo` en lugar de `/catalogo.html`), hay que usar un servidor que las resuelva. Por ejemplo, con la CLI de Vercel:

```bash
npx vercel dev
```

Con `python3 -m http.server` también funciona, pero entonces hay que abrir las páginas con la extensión `.html`.

## Publicar

1. Sube el repositorio a GitHub.
2. En Vercel: **Add New → Project**, importa el repositorio. Framework: *Other*, sin comando de build y con la raíz como directorio de salida.
3. Si cambias el dominio, actualiza las URL de `sitemap.xml` y `robots.txt`.

## Contacto

- Instagram: https://www.instagram.com/jhers_creative/
- WhatsApp: https://wa.me/51949172612

Fotografías de Unsplash, usadas con fines académicos.
