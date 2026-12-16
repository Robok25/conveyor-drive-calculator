# Conveyor Drive Calculator v2.0

Predimensionamiento de motorreductores para transportadores rectos de banda modular. React, TypeScript y Vite; sin servidor de datos.

## Funciones
- Modo guiado y avanzado; ejemplos precargados que deben confirmarse.
- Cinemática por avance de paso y dientes, longitud de banda por pasos, cálculo por ramales, acumulación, resistencia adicional y arranque preliminar.
- Selección orientativa por tolerancia de velocidad, potencia y torque a la relación efectiva, o relación manual. No ofrece selección en régimen de frenado, neutro ni fuera de los criterios.
- Verificación de equipo comercial por datos del fabricante (potencia, velocidad, torque, pico, FS, capacidad térmica y cargas radial/axial). Criterios desconocidos no evaluables.
- Expediente local por TAG, edición, duplicación, respaldo/importación JSON, CSV y Excel .xlsx e impresión a PDF sin borrar los cálculos.
- Migración de datos v1 cuando son válidos, conservando el almacenamiento anterior; resultados recalculados con este modelo.

## Ejecutar localmente (Node 20+)
```sh
npm ci
npm test
npm run dev
npm run build
```

Los documentos técnicos se incluyen en la distribución. Ver [fórmulas](docs/formulas.md) y [referencias](docs/references.md).

## Alcance
Banda modular recta únicamente; no es certificación ni una selección final de catálogo. Confirmar capacidades, banda, transmisión, frenado, retención, montaje y seguridad con fabricantes. No contiene un catálogo comercial integrado. El PDF se genera a través de la impresión del navegador; el expediente se conserva si se cancela.
