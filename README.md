# Generador web de certificados Crea+

Herramienta web estática para generar certificados y constancias desde un Excel y una plantilla PNG limpia. Funciona en GitHub Pages, sin backend, sin Python y sin PowerShell. Todo el procesamiento ocurre en el navegador.

## Novedades de la versión 4

- **Campos dinámicos**: agrega, elimina (campos personalizados), renombra, duplica, oculta y reordena campos. Cada campo puede vincularse con cualquier columna del Excel o con una *plantilla de texto* que combine columnas (`{horas_realizadas} horas`).
- **Posicionamiento absoluto o flujo automático** por campo. En modo absoluto ningún campo desplaza a otro; en modo flujo (comportamiento de la versión 3) un campo que crece empuja hacia abajo al siguiente campo en flujo.
- **Arrastre independiente** de cada campo sobre la vista previa, coordenadas X/Y editables y ajuste fino con las flechas del teclado (Mayús + flecha = 10 px).
- **Estilos por campo**: fuente, tamaño, color, negrita total, mayúsculas, alineación izquierda/centrada/derecha/**justificada**, alineación vertical dentro de un alto máximo, ancho y alto máximos, interletrado, interlineado y espacio entre párrafos.
- **Párrafos**: los saltos de línea dobles del Excel se conservan como párrafos (antes se perdían).
- **Negritas parciales** con `**texto**` y **negritas automáticas**: frases fijas (por ejemplo `Crea+`) o el valor de columnas (por ejemplo `nombre_completo`, `dni`, `rol`) cuando aparecen dentro del texto.
- **Sin truncamiento silencioso**: el texto siempre se muestra completo. Si excede el máximo de líneas, el alto o el ancho disponible, sale de la plantilla o se superpone con otro campo, la app lo advierte en la vista previa y en la validación del lote.
- **Validación del lote**: revisa todos los registros (desbordes, superposiciones, columnas inexistentes, valores provisionales) y muestra el peor caso de uso de espacio por campo.
- **Valores provisionales**: si una columna marcada (por defecto `jornadas_realizadas`) contiene el marcador `X` (por ejemplo `X jornadas (X)`), la app muestra un aviso destacado, pide confirmación antes de generar y nombra el ZIP como `…-PROVISIONAL.zip`.
- **Identificación separada de la visualización**: el nombre completo y el código del certificado nombran los PDF aunque estén ocultos en el certificado. Jornadas y horas nunca se usan para nombrar archivos.
- **Coordenadas independientes de la resolución**: la configuración guarda las dimensiones de la plantilla de referencia. Si usas la misma plantilla en otra resolución (misma proporción), posiciones y tamaños se escalan automáticamente.
- **PDF A4** opcional (además del tamaño igual a la plantilla).
- **Atkinson Hyperlegible** se carga automáticamente desde Google Fonts cuando hay conexión. Sin conexión, sube los archivos `.ttf` (Regular y Bold): la app los agrupa en una sola familia y los asigna a los campos que usaban Atkinson.
- **Configuraciones predefinidas**: la configuración de Creando Futuros 2026 se carga con un clic desde el paso 1.

## Flujo de uso

1. Abre la versión publicada en GitHub Pages (o `index.html`).
2. Sube el Excel (`.xlsx`, `.xls` o `.csv`) con encabezados en la primera fila. Si tiene varias hojas, elige la correcta.
3. Sube la plantilla PNG (horizontal o vertical).
4. Opcional: sube fuentes `.ttf`/`.otf`, carga un JSON o elige una configuración predefinida.
5. En **Columnas e identificación**, revisa qué columnas nombran los PDF y qué columna usa cada campo.
6. En **Vista previa y ajustes**, selecciona y arrastra campos o edita sus propiedades. Revisa el recuadro de advertencias debajo de la vista previa.
7. Pulsa **Validar todos los registros** y corrige lo que aparezca.
8. **Generar certificados** y **Descargar ZIP**.

La vista previa, la vista grande y el PDF usan exactamente el mismo render (el PDF incrusta la imagen del canvas), por lo que son idénticos.

## Columnas

La app reconoce automáticamente columnas como `nombre_completo`, `texto_certificado`, `texto_gracias`, `fecha`, `codigo_certificado`, `correo`, `jornadas_realizadas`, `horas_texto` y `horas_realizadas`, pero cualquier campo puede usar cualquier columna.

## Configuración de Creando Futuros 2026

Archivo: [`configs/creando_futuros_2026.json`](configs/creando_futuros_2026.json). También se carga desde **Configuración predefinida → Creando Futuros 2026**.

- Plantilla de referencia: 1414 × 2000 px (A4 vertical). PDF en A4.
- Fecha de emisión arriba a la derecha (negrita).
- El título viene en el PNG y no se duplica.
- Texto principal debajo del título, justificado, con sus tres párrafos y negritas automáticas en “CREA MAS PERU (en adelante, Crea+)”, “Crea+”, el código MIMP, “Creando Futuros”, nombre, DNI y rol. Tamaño 27,5 px (≈ 11,6 pt): con el texto del Excel, 12 pt necesitaría 14 líneas y se montaría sobre la tabla. Como seguridad, si algún texto no cabe, reduce el tamaño hasta 25 px y, si aun así no cabe, lo advierte.
- Jornadas (`jornadas_realizadas`) y horas (`horas_texto`) centradas horizontal y verticalmente en las celdas izquierda y derecha de la tabla.
- Texto de cierre (`texto_gracias`) debajo de la tabla, alineado a la izquierda.
- Nombre completo y código: ocultos como campos, pero usados para nombrar los PDF (`001-Nombre-Apellido-CF2026-001.pdf`).
- Firmas, logos y pie de página: se conservan tal como vienen en el PNG.

> **Importante:** en el Excel de prueba las jornadas son provisionales (`X jornadas (X)`). Complétalas con las cantidades reales antes de emitir certificados definitivos.

## Formato JSON (versión 4)

```json
{
  "version": 4,
  "template": { "referenceWidth": 1414, "referenceHeight": 2000, "orientation": "vertical" },
  "pdf": { "pageSize": "a4" },
  "layoutMode": "absolute",
  "typography": "standard",
  "identification": { "nameColumn": "nombre_completo", "codeColumn": "codigo_certificado", "emailColumn": "correo" },
  "columnMap": { "fecha": "fecha", "horas_texto": "horas_texto" },
  "validation": { "provisionalMarkers": [{ "column": "jornadas_realizadas", "pattern": "\\bX\\b" }] },
  "renderOrder": ["fecha", "texto_certificado", "horas_texto"],
  "fields": [
    {
      "id": "horas_texto", "label": "Horas realizadas", "column": "horas_texto", "template": "",
      "visible": true, "positioning": "absolute", "x": 986, "y": 1155,
      "maxWidth": 500, "maxHeight": 67, "verticalAlign": "middle",
      "font": "Atkinson Hyperlegible", "size": 30.9, "color": "#000000", "bold": false,
      "align": "center", "letterSpacing": 0, "lineHeight": 1.1875, "paragraphSpacing": 1,
      "autoFit": true, "minSize": 22, "maxLines": 1, "overflowMode": "shrink-wrap",
      "boldPhrases": [], "boldColumns": []
    }
  ]
}
```

- `fields` es una lista: su orden es el orden de dibujo (y de flujo). `renderOrder` lo repite de forma explícita.
- `x`, `y`, `size`, `maxWidth`, `maxHeight`, `letterSpacing` y `marginBottom` están en píxeles de la plantilla de referencia. `lineHeight` y `paragraphSpacing` son multiplicadores.
- `align`: `left`, `center`, `right` o `justify`. Con `center`, `x` es el centro; con `right`, el borde derecho; con `left` o `justify`, el borde izquierdo.
- `overflowMode`: `wrap` (partir líneas), `shrink-wrap` (reducir y luego partir), `shrink` (una línea por párrafo) o `fit-height` (reducir hasta caber en `maxHeight`). Se aplica si `autoFit` es `true`.
- `typography`: `standard` centra cada línea tipográficamente (recomendado); `legacy` reproduce el render de la versión 3.

### Compatibilidad con la versión 3

Los JSON de la versión 3 (con `fields`/`campos` como objeto y `columnMap`) se cargan sin cambios: se convierten a 5 campos en **flujo automático** con el motor de texto **compatible v3**, por lo que el resultado es el mismo que antes. La única diferencia intencional es que el texto ya no se corta: si antes un nombre se truncaba al máximo de líneas, ahora se muestra completo y aparece una advertencia. También se migra la configuración v3 guardada en el navegador.

## Privacidad

- Excel, plantilla PNG, fuentes, JSON y PDFs se procesan localmente; no se suben a ningún servidor.
- La única conexión externa, además de las librerías por CDN, es la descarga de la fuente Atkinson Hyperlegible desde Google Fonts.
- El repositorio no debe incluir bases reales, certificados generados ni plantillas con firmas institucionales. El `.gitignore` bloquea Excel, CSV, PNG, PDF y ZIP por precaución.

## Archivos

- `index.html`: interfaz y carga de librerías por CDN.
- `styles.css`: estilos responsivos.
- `app.js`: lectura del Excel, campos dinámicos, render, validaciones, configuración JSON y generación de PDF/ZIP.
- `configs/creando_futuros_2026.json`: configuración reutilizable de Creando Futuros 2026.

## Librerías por CDN

- [SheetJS / xlsx](https://sheetjs.com/) para leer Excel.
- [jsPDF](https://github.com/parallax/jsPDF) para generar cada PDF.
- [JSZip](https://stuk.github.io/jszip/) para empaquetar los PDFs.
- [FileSaver.js](https://github.com/eligrey/FileSaver.js/) para descargas locales.

## Publicación en GitHub Pages

1. Sube los cambios a la rama publicada.
2. En **Settings → Pages**, verifica la rama y la carpeta raíz.
3. Espera a que GitHub Pages publique el sitio.
