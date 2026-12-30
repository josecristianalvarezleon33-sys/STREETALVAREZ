# STREETALVAREZ

Tienda de afiliación estática, adaptable a móviles y ordenadores, sin cuotas, backend ni dependencias de pago. Incluye búsqueda, filtros por categoría, fichas de producto, enlaces externos y un catálogo mantenido en un archivo sencillo.

## Publicar gratis con GitHub Pages

1. En GitHub, abre **Settings → Pages** y selecciona **GitHub Actions** como fuente.
2. Cada cambio publicado en `main` ejecutará el workflow de Pages. La primera publicación también se puede iniciar desde **Actions → Publish STREETALVAREZ → Run workflow**.
3. La URL pública aparecerá en el entorno `github-pages` de la ejecución terminada.

## Configurar afiliación de Amazon

1. Crea y verifica tu cuenta en el programa de afiliados de Amazon para el marketplace que quieras utilizar.
2. En `config.js`, establece el marketplace y el identificador de seguimiento que te asignen:

   ```js
   window.STREETALVAREZ_CONFIG = {
     amazonMarketplace: "https://www.amazon.es",
     affiliateTag: "tu-id-20"
   };
   ```

3. El botón de cada ficha abre una búsqueda de Amazon relacionada con el producto y añade ese identificador. Para enlazar a una ficha concreta, añade un `amazonUrl` HTTPS de Amazon al producto; también se añadirá el identificador configurado.
4. Comprueba los enlaces y las reglas de divulgación vigentes de tu programa de afiliados antes de publicar. La tienda incluye una nota de afiliación visible en el pie.

Sin un identificador propio configurado, los botones abren Amazon pero no generan comisiones. STREETALVAREZ no tiene acceso a precios en tiempo real de Amazon: los productos de ejemplo muestran “Consulta precio”. Introduce un precio comprobado en el catálogo si quieres mostrarlo.

## Añadir o editar productos

Modifica `products.json` directamente en GitHub con **Edit this file**, o desde un editor local, y guarda los cambios en la rama `main`. GitHub Pages publicará la actualización automáticamente. No hay un panel con inicio de sesión: el archivo del catálogo es la fuente de datos editable y los cambios publicados quedan bajo el control del propietario del repositorio.

Ejemplo de producto:

```json
{
  "id": "auriculares-ejemplo",
  "name": "Auriculares de estudio",
  "category": "dj-musica",
  "description": "Descripción breve y útil del producto.",
  "price": null,
  "image": "https://example.com/imagen.jpg",
  "imageAlt": "Auriculares de estudio",
  "amazonSearch": "auriculares de estudio",
  "amazonUrl": "https://www.amazon.es/dp/ID-DEL-PRODUCTO",
  "isDeal": true,
  "isNew": false
}
```

- Categorías válidas: `car-audio`, `dj-musica`, `tecnologia`, `hogar` y `moda`. La categoría **Ofertas** se alimenta marcando `isDeal: true`.
- `price` admite un número en euros o `null` para mostrar “Consulta precio”. Comprueba que los precios sean correctos y mantenlos al día.
- `amazonUrl` es opcional; si no se incluye, se crea una búsqueda de Amazon a partir de `amazonSearch`.
- Usa identificadores (`id`) únicos y conserva el formato JSON, incluidas las comas entre productos.

## Probar localmente

Abre un terminal en la carpeta del proyecto y ejecuta `python3 -m http.server 8000`. Visita `http://localhost:8000`. El catálogo usa `fetch`, así que no debe abrirse directamente como archivo `file://`.
