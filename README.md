# Conveyor Drive Calculator

Calculadora web para el predimensionamiento de motorización y transmisión de conveyors industriales.

## Funciones de esta primera versión
- Captura de geometría y condiciones de operación en unidades métricas.
- Estimación de masa móvil, fuerzas, potencia, torque, velocidad de polea y relación de reducción.
- Actualización de resultados en tiempo real.
- Exportación de resultados a Excel.
- Prueba unitaria inicial del motor de cálculo.

## Tecnologías
React, TypeScript, Vite, Vitest y ExcelJS.

## Ejecutar localmente
```bash
npm install
npm run dev
npm test
npm run build
```

## Alcance y advertencia
Esta versión es una base de predimensionamiento, no una herramienta de liberación de diseño. Las ecuaciones y supuestos están descritos en [docs/formulas.md](docs/formulas.md); las fuentes iniciales se listan en [docs/references.md](docs/references.md). La selección final requiere validar el modelo con documentación de fabricantes y considerar tensiones, inercias, pérdidas localizadas, arranque, cargas de ejes y rodamientos, ciclo de trabajo y factores de servicio.