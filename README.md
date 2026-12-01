# Conveyor Drive Calculator

Aplicación web de predimensionamiento para motorización y transmisión de transportadores industriales.

## Disponible en esta versión
- Captura por secciones: transportador, resistencias/arranque y transmisión.
- Cálculo estimado de masas, fuerzas de fricción/gravedad, aceleración lineal, torque y potencia continua.
- Condición de arranque configurable: vacío, con carga máxima o ambas; comparación de fuerzas y torques de arranque.\n- Factor de servicio calculado automáticamente a partir de horas de operación y clase de carga, usando la tabla de Sumitomo.
- Configuración de transmisión: directa a flecha, cadena/sprockets o banda/poleas (una sola etapa externa a la vez).
- Familia de motorreductor contemplada para selección: **Sumitomo Hyponic**; las relaciones y capacidades comerciales deben verificarse con las tablas del catálogo oficial; el selector comercial y la base de datos de combinaciones Hyponic siguen pendientes; esta versión no selecciona todavía un modelo comercial definitivo.
- Comparación de velocidad real contra velocidad objetivo.
- Guardado automático local en el navegador.
- Exportación de resultados y entradas a Excel.
- Validación de entradas y pruebas unitarias.

## Ejecutar
Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
npm test
npm run build
```

## Publicación
El repositorio incluye un workflow de GitHub Actions para compilar y publicar en GitHub Pages al hacer push a main. En GitHub, entra a Settings → Pages y selecciona **GitHub Actions** como Build and deployment source si aún no está configurado.

## Advertencia de ingeniería
Este modelo es una herramienta de predimensionamiento. No sustituye cálculo detallado ni selección del fabricante. Consulta [docs/formulas.md](docs/formulas.md) y [docs/references.md](docs/references.md). No modela tensiones de banda/cadena, inercias rotacionales, resistencias localizadas, cargas de ejes/rodamientos, capacidad térmica ni frenos. Valida siempre los datos con documentación técnica y condiciones reales del equipo.