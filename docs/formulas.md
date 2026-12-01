# Modelo de cálculo y límites

## 1. Alcance actual

Esta versión calcula un predimensionamiento simplificado de un transportador de banda. No debe interpretarse como cálculo universal para banda modular, cama deslizante, rodillos, cadena o tornillo. La resistencia real depende de la arquitectura, apoyos, guías, tensiones, accesorios y condiciones de proceso.

Entradas: longitud L, ancho B, inclinación theta, carga total de producto Mp (uniformemente distribuida), masa superficial de banda mA, velocidad v, coeficiente global de resistencia mu, tiempo de aceleración ta, diámetro de polea D y eficiencia global eta.

## 2. Fuerza y potencia continua

- Masa de banda aproximada (dos ramales): mb = 2 * mA * B * L.
- Masa móvil aproximada: m = mb + Mp.
- Resistencia global estimada: Fr = mu * m * g * cos(theta).
- Componente gravitacional del producto: Fg = Mp * g * sin(theta).
- Fuerza resistente firmada: Fs = Fr + Fg.
- Fuerza motriz positiva: Fcont = max(0, Fs).
- Potencia en polea: Ppolea = Fcont * v.
- Potencia mecánica estimada en entrada: Pmotor = Ppolea / eta.

El coeficiente mu es una entrada estimada por el usuario. No es universal ni sustituye el cálculo de resistencias propias de cada arquitectura. La masa del producto y de la banda no bastan para conocer la resistencia real.

## 3. Clasificación AGMA para motorreductores Hyponic (método A)

La aplicación asigna la clase AGMA usando la tabla de clasificación de carga del catálogo Hyponic v13, sección de motorreductores, página impresa 3.6. No multiplica la potencia del motor por un factor de servicio inventado. La clase requerida se usa para filtrar las filas de selección comercial que declaran esa clase o una superior.

| Duración diaria | Carga uniforme | Choque moderado | Choque fuerte |
|---|---|---|---|
| Intermitente, hasta 3 h/día | Clase I | Clase I | Clase II |
| Hasta 10 h/día | Clase I | Clase II | Clase III |
| 24 h/día | Clase II | Clase III | Sin clasificación publicada |

Para choque fuerte a 24 h/día, la aplicación bloquea la recomendación de catálogo porque la tabla no asigna clase. Debe consultarse a Sumitomo.

## 4. Arranque

- Masa móvil vacía: mvac = mb.
- Fuerza de arranque vacía: Farr,vac = mu * mb * g * cos(theta) + mb * (v / ta).
- Fuerza de arranque cargada: Farr,carga = max(0, Fs) + m * (v / ta).
- Se compara la condición vacía, cargada o ambas según la selección del usuario.
- Torque aproximado de arranque en polea: Tarr = Farr * D / 2.
- Torque continuo en polea: Tcont = Fcont * D / 2.

El modelo solo incluye aceleración lineal. No incluye inercias rotacionales de poleas, sprockets, rodillos, motor o reductor; fricción estática; tensión inicial; par-velocidad del motor; ni comprobación térmica. El dato de arranques por hora se captura, pero **no se usa aún para aprobar el método B de arranques frecuentes**. Para esa condición debe revisarse el procedimiento de Sumitomo, el motor EP aplicable y su rating térmico/inercia.

## 5. Transmisión y par requerido en Hyponic

- RPM de polea: np = 60 * v / (pi * D).
- Relación externa de cadena: ic = Zconducida / Zconductora.
- Relación externa de poleas: ib = Dconducida / Dconductora.
- Solo se considera una etapa externa: directa (1:1), cadena o banda/poleas.
- RPM requeridas a la salida Hyponic: nH = np * iext.
- Torque requerido aproximado a la salida Hyponic: TH = Tcont / (iext * eta).

La eficiencia global se usa de forma conservadora en la transferencia de torque; si se conocen eficiencias separadas de reductor y etapa externa, deben modelarse individualmente.

## 6. Coincidencias de catálogo integradas

La base incorporada contiene únicamente una transcripción de la tabla trifásica 60 Hz, 4 polos, motor 2 HP / 1.5 kW, página impresa 3.21 del catálogo Hyponic v13. La aplicación filtra por potencia nominal calculada, clase AGMA, torque requerido y velocidad de salida, y muestra hasta cinco coincidencias.

**No es una base completa del catálogo.** Si no hay coincidencias, no se debe elegir una fila de otra potencia ni extrapolar. La selección final también requiere comprobar montaje, orientación, eje, carga radial/axial, tensión/frecuencia, factor de servicio, opciones, temperatura, factor de aplicación y disponibilidad con Sumitomo.

## 7. Verificación de un candidato

El torque nominal del motor capturado se estima como Tm = 9550 * Pm / nm. El torque disponible trasladado a polea se estima usando la relación total y eficiencia. El margen mostrado es continuo; no representa margen de arranque.

## 8. Limitaciones que siguen abiertas

- Modelo de resistencias específico para banda modular y otras arquitecturas.
- Inercias rotacionales, tensión inicial, resistencias localizadas y acumulación.
- Método B para arranques frecuentes y rating térmico.
- Cargas radiales/axiales y vida de rodamientos.
- Comprobación de freno, retención y regeneración en transportadores descendentes.
- Base completa de todas las potencias, relaciones y variantes Hyponic.
- Configuración dimensional, eléctrica, montaje y número de modelo completo.

El resultado es un predimensionamiento, no una aprobación de ingeniería ni liberación de fabricación.
