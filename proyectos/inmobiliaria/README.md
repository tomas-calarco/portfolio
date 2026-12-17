# Ochava Propiedades · Inmobiliaria con buscador

Sitio de demostración de una inmobiliaria de barrio inventada, en zona oeste del GBA.
Hecho con HTML, CSS y JavaScript puro, sin frameworks ni backend. La carpeta es autónoma.

El diseño sigue las reglas de [DESIGN.md](DESIGN.md).

## Estructura

```
index.html       → buscador, resultados, favoritos y tasación
propiedad.html   → ficha de cada propiedad (propiedad.html?id=...)
css/estilos.css  → estilos; colores y tamaños están en variables al principio
js/datos.js      → contacto, propiedades y planos (lo único que hay que tocar para adaptarlo)
js/planos.js     → dibuja los planos en SVG a partir de los datos
js/comun.js      → favoritos, tarjeta, menú y contacto
js/inicio.js     → buscador y resultados
js/propiedad.js  → ficha: fotos, plano, datos y parecidas
js/tasacion.js   → formulario de tasación por WhatsApp
img/             → fotos en WebP, cada una en dos tamaños
```

Para sumar una foto hacen falta dos archivos 4:3: `nombre.webp` (1200 × 900) y `nombre-chica.webp` (720 × 540).
En `js/datos.js` va solo el primero.

## Datos inventados

Contacto, direcciones y precios están marcados con `PLACEHOLDER` en `js/datos.js`.
El contacto también está escrito en `index.html` y `propiedad.html`, para quien entra sin JavaScript.

## Créditos de las fotos

Todas son de [Unsplash](https://unsplash.com/license), con licencia gratuita, recortadas a 4:3. Son ilustrativas.

| Archivo | Autor |
|---|---|
| `ph-castelar-los-incas-1` | [Rafael Hoyos Weht](https://unsplash.com/photos/mNgxr1qMDxI) |
| `ph-castelar-los-incas-2` | [Alex Tyson](https://unsplash.com/photos/I2v0DV-jqi8) |
| `depto-moron-belgrano-1` | [MD Shafaat Hossain](https://unsplash.com/photos/Sy8uuOlRDQU) |
| `depto-moron-belgrano-2` | [Jael Rodriguez](https://unsplash.com/photos/djEqfNjQf7s) |
| `casa-ituzaingo-olazabal-1` | [Divaris Shirichena](https://unsplash.com/photos/YC9xxrbNkwA) |
| `casa-ituzaingo-olazabal-2` | [Alex Tyson](https://unsplash.com/photos/WDD6FYRf8FU) |
| `casa-castelar-arias-1` | [Theo](https://unsplash.com/photos/9tQLVo_YIuc) |
| `casa-castelar-arias-2` | [Collov Home Design](https://unsplash.com/photos/SrioT6tdWII) |
| `depto-haedo-rivadavia-1` | [Irena Oze](https://unsplash.com/photos/8TuQa6evtog) |
| `depto-haedo-rivadavia-2` | [Irena Oze](https://unsplash.com/photos/5wMfBJqSqIg) |
| `monoambiente-moron-brown-1` | [Danilo Rios](https://unsplash.com/photos/AgK_XAqSbfk) |
| `monoambiente-moron-brown-2` | [Alex Tyson](https://unsplash.com/photos/1iTJJr5-Nek) |
| `casa-haedo-tacuari-1` | [Divaris Shirichena](https://unsplash.com/photos/Bb72FDOKOO8) |
| `casa-haedo-tacuari-2` | [Franco Debartolo](https://unsplash.com/photos/8ytgY7410-k) |
| `ph-moron-cabildo-1` | [Point3D Commercial Imaging](https://unsplash.com/photos/Cu2xZLKgn10) |
| `ph-moron-cabildo-2` | [Lisa Anna](https://unsplash.com/photos/SJKW56vPqhU) |
| `depto-castelar-carlos-casares-1` | [Zac Gudakov](https://unsplash.com/photos/-TiONiwniJs) |
| `depto-castelar-carlos-casares-2` | [Elham Abdi](https://unsplash.com/photos/MZ_3s8Z2jjQ) |
| `monoambiente-ituzaingo-mansilla-1` | [Med Badr Chemmaoui](https://unsplash.com/photos/xtDpXi_a-YQ) |
| `monoambiente-ituzaingo-mansilla-2` | [Fred Kleber](https://unsplash.com/photos/zLSOhQZ4oi8) |
| `lote-ituzaingo-el-pilar-1` | [Giorgio Trovato](https://unsplash.com/photos/xink7jYt7hQ) |
| `lote-castelar-esquina-1` | [Qihang Fan](https://unsplash.com/photos/ykeT3pwKImM) |
