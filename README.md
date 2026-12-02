# Conveyor Drive Calculator

Calculadora web para predimensionar el motorreductor de un **conveyor de banda modular**, siguiendo la estructura y las fórmulas de la hoja de cálculo Calculadora_Motorreductor_Conveyor.xlsx proporcionada por el usuario.

## Entradas principales
Largo entre centros, ancho útil, peso total de producto, masa superficial de banda, velocidad, inclinación, paso de banda, dientes del sprocket, coeficiente de fricción, RPM de motor, relación externa, eficiencias del reductor y transmisión, factor de servicio.

## Resultados
- Diámetro de paso del sprocket y RPM de flecha.
- Relación teórica y relación comercial sugerida.
- Velocidad real de banda con la relación seleccionada.
- Masa de banda ida y retorno, masa móvil, fuerza por fricción e inclinación.
- Torque requerido en flecha del conveyor y salida del reductor.
- Potencia mínima del motor y potencia/torque de diseño con factor de servicio.
- Escalón de potencia comercial sugerido.
- Recomendación genérica de potencia de motor, relación de reducción, RPM de salida y torque de diseño, aplicable a la búsqueda con cualquier fabricante.
- Exportación Excel con datos, fórmulas, recomendación y notas de ingeniería.

## Modelo matemático
Consulta docs/formulas.md para las ecuaciones, correcciones respecto a la hoja base y limitaciones.

## Ejecutar localmente
Requiere Node.js 20 o superior.

```bash
npm install
npm run dev
npm test
npm run build
```

## Cobertura de catálogo
La tabla Hyponic integrada sigue siendo parcial: contiene únicamente datos transcritos para motor 2 HP / 1.5 kW a 60 Hz. El selector no extrapola un modelo si no hay una fila que cumpla los requisitos.

## Advertencia
Predimensionamiento para banda modular, no certificación ni liberación de fabricación. Confirmar fricción, eficiencias, factor de servicio, configuración del reductor, cargas de eje y condiciones de arranque con datos reales y fabricantes.
