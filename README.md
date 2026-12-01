# Conveyor Drive Calculator

Aplicación web para predimensionamiento de accionamientos de transportadores.

## Funciones actuales
- Captura en unidades métricas: m, kg, kg/m², m/min, mm y N·m.
- Comparación de arranque vacío, cargado o ambas condiciones.
- Estimación de fuerzas, potencia, torque y relación de transmisión.
- Transmisión directa, cadena/sprockets o banda/poleas.
- Clasificación AGMA por método A según duración y tipo de carga del catálogo Hyponic.
- Coincidencias comerciales preliminares contra la tabla trifásica 60 Hz / 4 polos de 2 HP (1.5 kW), página 3.21 del catálogo Hyponic v13.
- Verificación independiente de un motorreductor capturado.
- Exportación Excel, persistencia local y pruebas unitarias.

## Importante: cobertura de catálogo
La base comercial integrada es **parcial**: actualmente contiene únicamente las combinaciones de 2 HP / 1.5 kW de la tabla 60 Hz. Si el cálculo necesita otra potencia, la app no inventa un modelo: informa que no hay coincidencia. Se debe completar la transcripción de todas las tablas de potencia antes de usar el selector como catálogo general.

## Ejecutar localmente
Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
npm test
npm run build
```

## Publicación
El repositorio incluye GitHub Actions para compilar y publicar GitHub Pages. Configura Settings → Pages → Build and deployment → GitHub Actions.

## Advertencia de ingeniería
El cálculo de resistencia actual es una aproximación con coeficiente global editable; no es válido como modelo universal para todas las arquitecturas. No incluye inercias rotacionales, tensión inicial, resistencias localizadas, cargas de eje/rodamientos, rating térmico ni freno. Revisa [docs/formulas.md](docs/formulas.md) y [docs/references.md](docs/references.md). No usar como aprobación final de diseño.
