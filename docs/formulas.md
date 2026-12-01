# Modelo de cálculo y límites

## 1. Entradas del modelo actual

Longitud L, ancho B, inclinación theta, carga máxima de producto Mp, masa superficial de banda mA, velocidad v, coeficiente global de resistencia mu, tiempo de aceleración ta, diámetro de polea motriz D, eficiencia global eta, horas de operación y clase de carga AGMA.

La carga de producto se supone uniformemente distribuida. La masa de banda se aproxima con dos ramales completos (ida y retorno).

## 2. Fuerzas y potencia continua

- Masa de banda: mb = 2 * mA * B * L.
- Masa móvil aproximada con producto: m = mb + Mp.
- Resistencia global aproximada: Fr = mu * m * g * cos(theta).
- Componente gravitacional del producto: Fg = Mp * g * sin(theta).
- Fuerza resistente firmada: Fs = Fr + Fg.
- Fuerza motriz estacionaria: Fcont = max(0, Fs).
- Potencia continua en la polea: Ppolea = Fcont * v.
- Potencia estimada a la entrada del tren motriz: Pmotor = Ppolea / eta.

**Advertencia:** mu es un coeficiente global aproximado. No representa una propiedad universal de conveyors ni reemplaza las resistencias calculadas según el tipo de transportador. La masa del producto y de la banda por sí solas no permiten determinar la resistencia real.

## 3. Factor de servicio Sumitomo

El factor de servicio se toma de la tabla de recomendaciones del catálogo Hyponic (procedimiento de selección de reductores, página 2.3 y procedimiento de motorreductores, página 3.3). La aplicación usa el siguiente escalón de duración, sin interpolar a la baja:

| Duración diaria | Uniforme (U) | Choque moderado (M) | Choque fuerte (H) |
|---|---:|---:|---:|
| 0.5 h | 0.50 | 0.80 | 1.25 |
| 3 h | 0.80 | 1.00 | 1.50 |
| Hasta 10 h | 1.00 | 1.25 | 1.75 |
| 24 h | 1.25 | 1.50 | 2.00 |

La potencia de selección preliminar es Psel = Pmotor * FS. Este valor es un requisito de potencia para seleccionar el reductor; **no es un tamaño de motor comercial seleccionado**.

## 4. Arranque aproximado

- Masa móvil en vacío: mvac = mb.
- Fuerza de arranque en vacío: Farr,vac = mu * mb * g * cos(theta) + mb * (v / ta).
- Fuerza de arranque con producto: Farr,carga = max(0, Fs) + m * (v / ta).
- La condición gobernante depende de si el equipo arranca vacío, cargado o en ambas condiciones.
- Torque aproximado de arranque en la polea: Tarr = Farr * D / 2.
- Torque continuo requerido en polea: Tcont = Fcont * D / 2.

El modelo sólo considera aceleración lineal. No incluye inercias de poleas, sprockets, rodillos, motor ni reductor; fricción estática; tensión inicial; ni curva par-velocidad o torque de arranque del motor. Por ello **no verifica todavía el arranque eléctrico ni el régimen térmico**.

## 5. Velocidad y transmisión

- RPM requeridas de polea: np = 60 * v / (pi * D).
- Relación total requerida: ireq = nmotor / np.
- Relación externa por cadena: ic = Zconducida / Zconductora.
- Relación externa por poleas: ib = Dconducida / Dconductora.
- Sólo se utiliza una etapa externa: directa (1:1), cadena o banda/poleas.
- La relación Hyponic requerida se obtiene dividiendo la relación total entre la relación externa.

## 6. Verificación de candidato capturado

El torque nominal del motor se estima como Tm = 9550 * Pm / nm. El torque continuo teórico trasladado a la polea se estima con la relación total y la eficiencia global. El margen que muestra la aplicación es **margen de torque continuo**, no margen de arranque.

## 7. Lo que falta para una selección final real

La aplicación aún no contiene una base completa de combinaciones comerciales Hyponic ni una verificación de las tablas de motorreductor para cada potencia, velocidad y clase AGMA. Tampoco calcula las resistencias reales específicas de cada arquitectura de conveyor, las inercias rotacionales, las cargas radiales/axiales, la capacidad térmica, el factor suplementario para arranques frecuentes con motor EP, ni la selección de freno.

Para completar una selección confiable se requiere definir el tipo de transportador y sus resistencias: por ejemplo, banda sobre cama/rodillos, banda modular, cadena, rodillos, tornillo, etc. No se deben presentar los resultados actuales como selección final del fabricante.
