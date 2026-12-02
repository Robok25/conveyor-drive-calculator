# Modelo de cálculo — Conveyor de banda modular

La estructura y los parámetros de entrada siguen la hoja proporcionada por el usuario: **Calculadora_Motorreductor_Conveyor.xlsx**. Las fórmulas se han trasladado a la aplicación web y se detallan aquí para poder verificarlas.

## 1. Datos de entrada
- Largo entre centros L (m)
- Ancho útil de banda W (m)
- Peso máximo simultáneo de producto m_prod (kg)
- Peso unitario de banda w_banda (kg/m²)
- Velocidad lineal v (m/min)
- Inclinación alpha (grados)
- Número de dientes del sprocket motriz Z
- Paso de banda / sprocket P (mm)
- Coeficiente de fricción banda-guía mu
- Velocidad nominal del motor n_motor (rpm)
- Relación externa i_ext (1:1 cuando el reductor acopla directamente)
- Eficiencia dinámica del reductor eta_red
- Eficiencia mecánica de transmisión/chumaceras eta_mec
- Factor de servicio FS

## 2. Cinemática
Diámetro de paso del sprocket:
Dp = P / [sen(pi / Z) * 1000] (m)

Velocidad de banda: v_s = v / 60 (m/s)

Velocidad requerida en la flecha del conveyor: n_conv = v / (pi * Dp) (rpm)

Velocidad requerida a la salida del reductor: n_sal = n_conv * i_ext

Relación teórica del reductor: i_teo = n_motor / n_sal

La relación comercial sugerida es la más cercana entre 5, 7.5, 10, 15, 20, 25, 30, 40, 50, 60, 80 y 100. Se calcula la velocidad real y su desviación respecto a la velocidad solicitada.

## 3. Masa y cargas
Área de banda (ida + retorno): A_banda = 2 * L * W

Masa total de banda: m_banda = A_banda * w_banda

Masa móvil estimada: m_total = m_prod + m_banda

Fuerza por fricción: F_fric = m_total * 9.81 * cos(alpha) * mu

Fuerza adicional por inclinación: F_inc = m_prod * 9.81 * sen(alpha)

Fuerza tangencial total: F_e = F_fric + F_inc

El modelo reproduce la simplificación de la hoja: la fricción se aplica a la masa total de banda ida/retorno más el producto; la componente gravitacional se aplica al peso del producto. No incluye resistencias adicionales de retorno, curvas, raspadores, tensión inicial, acumulación, etc. Para descensos, el signo de F_inc puede ser negativo; se debe revisar la necesidad de frenado o retención.

## 4. Torque y potencia
Torque requerido en flecha del conveyor: T_conv = F_e * (Dp / 2)

Torque requerido a la salida del reductor: T_red = T_conv / (i_ext * eta_mec)

**Ajuste respecto a la hoja:** la fórmula original dividía únicamente entre i_ext. La aplicación también considera eta_mec para que el torque aguas arriba de la transmisión externa incluya sus pérdidas. La eficiencia del reductor no se vuelve a aplicar aquí porque T_red es el torque requerido en su eje de salida; eta_red se incluye en la potencia de motor.

Eficiencia total: eta_total = eta_red * eta_mec

Potencia mínima de motor: P_kW = (F_e * v_s) / (1000 * eta_total)

Potencia en HP: P_HP = P_kW * 1.34102

## 5. Selección con factor de servicio
Torque de diseño: T_dis = T_red * FS

Potencia de diseño: P_dis_HP = P_HP * FS

El motor comercial sugerido es el siguiente escalón de esta serie: 0.25, 0.33, 0.5, 0.75, 1, 1.5, 2, 3 y 5 HP. Por encima de 5 HP se redondea al siguiente HP entero como aproximación, no como selección de catálogo.

El factor de servicio se captura directamente como en la hoja base. La pestaña Tablas de Referencia contiene criterios orientativos para elegirlo según horas/día, tipo de carga y frecuencia de arranques. No se infiere automáticamente porque esos rangos requieren criterio de aplicación.

## 6. Recomendación genérica de motor y reductor
La aplicación no selecciona un modelo propietario ni consulta un catálogo específico. Entrega los requerimientos mínimos para buscar un equipo equivalente con cualquier fabricante:

- Motor: potencia comercial recomendada igual o superior a la potencia de diseño calculada.
- Reductor: relación comercial cercana a la relación teórica, considerando la relación de transmisión externa.
- Velocidad: RPM de salida requeridas y velocidad real estimada con la relación sugerida.
- Torque: torque nominal requerido a la salida y torque de diseño con el factor de servicio aplicado.

Al comparar opciones comerciales, elegir una unidad cuya potencia y torque nominales sean iguales o superiores a los requeridos, y cuya velocidad de salida produzca la velocidad de banda aceptable. Confirmar factor de servicio declarado por el fabricante, capacidad térmica, tipo de servicio, posición de montaje, diámetro/tipo de flecha, cargas radiales y axiales, lubricación y condiciones de arranque. La aplicación no asigna una marca ni inventa un modelo comercial.

## 7. Límites
Este módulo es específico del modelo simplificado de banda modular descrito en la hoja. No es válido automáticamente para bandas transportadoras convencionales, rodillos, cadenas, tornillos u otras arquitecturas.

No incluye inercias rotacionales, torque de arranque eléctrico, rating térmico por arranques frecuentes, tensión inicial, pérdidas localizadas, cálculo de ejes/chumaceras, carga radial/axial real, freno ni validación estructural. El resultado es predimensionamiento y no una aprobación final de diseño.
