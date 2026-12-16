# Modelo 2.0 — Dimensionamiento preliminar de banda modular recta

## Alcance

Sistema de unidades: m, kg, m/min, N, N·m, kW, HP mecánico. Transporte recto con dos ramales aproximadamente paralelos, un accionamiento, sprockets compatibles, carga total simultánea. El modelo NO constituye selección de catálogo, certificación de seguridad ni liberación de fabricación. Los valores precargados son un ejemplo, no propiedades garantizadas.

## Geometría y cinemática media

Con paso p en m y Z dientes, avance por vuelta A = p Z, diámetro primitivo geométrico Dp = p/sen(π/Z), radio equivalente medio r = A/(2π). RPM de flecha n = v/A con v en m/min. Relación externa i_ext = n_salida/n_flecha. RPM de salida requeridas = n i_ext. Relación teórica i = n_motor/n_salida. Para una relación candidata i_c, n_salida = n_motor/i_c y v_real = n_salida A/i_ext. Se usa avance medio, no circunferencia geométrica, para conservar la potencia media. La acción poligonal y el torque instantáneo requieren análisis separado.

## Banda y resistencias

Longitud estimada = techo((2L + A)/p) p para igual número de dientes en ambos sprockets, dos tramos rectos y sin catenaria adicional. La longitud real ingresada sustituye esa aproximación. Masa de banda m_b = longitud × ancho × masa superficial. Masa recta por ramal m_r = L × ancho × masa superficial.

Sea m_p la carga simultánea de producto y m_a la porción acumulada (0 ≤ m_a ≤ m_p). Para el ángulo α: 
- F_superior = (m_r + m_p) g cos α μ_superior.
- F_retorno = m_r g cos α μ_retorno.
- F_acum = m_a g cos α μ_producto.
- F_gravedad = m_p g sen α.
- F_total = F_superior + F_retorno + F_acum + F_gravedad + F_extra.
- F_extra es resistencia medida o estimada adicional independiente; no duplicar pérdidas.

Se presupone que la carga y su componente gravitacional son transmitidas a la banda; si topes, guías, acumulación con carga estacionaria u otros soportes alteran el camino de carga, revisar el modelo físico. Los arcos y catenaria se cuentan como masa móvil, no como superficie apoyada sobre guías. No incluye fuerzas de catenaria, arrastre de articulaciones, curvas, desgaste ni pretensión; ingresar resistencia adicional sustentada o analizar con fabricante. Los coeficientes de fricción deben obtenerse de fichas o mediciones a condiciones reales.

## Régimen, potencia y torque

F_total > 0: motorización; F_total < 0: carga impulsora / frenado potencial; F_total ≈ 0: sin demanda estacionaria positiva. En ambos últimos casos no se ofrece una combinación motriz de referencia. Para descenso, el torque signado mostrado aguas arriba es ideal sin pérdidas inversas; no existe potencia motriz afirmada. Incluso un descenso con fuerza neta positiva puede requerir retención o frenado; analizar fallos, carga variable y parada.

En régimen motriz:
- T_flecha = F_total r.
- T_salida = T_flecha/(i_ext η_ext).
- P_motor = F_total (v/60)/(1000 η_ext η_red).
- T_diseño = T_salida FS_diseño.
- P_diseño continua = P_motor FS_diseño.
El factor de diseño de carga no es el factor de servicio de catálogo.

## Arranque y selección

F_arranque = factor inicial × (F_superior + F_retorno + F_acum) + F_gravedad + F_extra + (m_p + m_b + m_eq) a, con a = v_real/(60 t_acel), aceleración lineal ideal; m_eq es suma de inercias equivalentes J (ω/v)² a velocidad lineal. El valor inicial de 0 kg no incluye inercias giratorias. Torque de arranque referido a salida mediante el mismo modelo de eficiencia motriz. No calcula pico de fricción estática medido, capacidad eléctrica de arranque, tiempo de parada, torque inverso ni ciclos térmicos.

Para cada relación orientativa o manual, se calcula la velocidad efectiva y se descarta si supera la tolerancia ingresada. A esa velocidad se recalculan potencia continua de diseño y torque de arranque. Se dimensiona conservadoramente un motor cuya potencia nominal estimada cubra ambas demandas (torque nominal equivalente a RPM de operación, no curva de arranque real). Se evalúa T_disponible = P_motor_nom × 1000/(2π n_motor/60) × i_c × η_red. Margen = T_disponible / max(T_diseño,T_arranque) − 1. Se elige el candidato elegible de menor error absoluto; si no existe, no hay recomendación. Las listas de relaciones y HP son escalones orientativos, no garantía de disponibilidad. No se extrapolan motores superiores al máximo de la lista. Confirmar curvas motor/variador, torque térmico y mecánico reales.

## Verificación comercial

Ingreso manual con fuente y condiciones de servicio: potencia del motor, RPM reales de salida, torque continuo del reductor, torque pico admisible del conjunto, factores de catálogo requerido y declarado según mismo método, potencia térmica admisible a la salida, cargas radiales/axiales requeridas y admisibles en las condiciones reales. Se recalcula potencia y arranque a las RPM ingresadas. La potencia nominal y el torque nominal de salida estimado se comparan con la demanda continua con factor de diseño; el torque pico se compara contra la demanda estimada de arranque. Las capacidades radial/axial dependen de posición, dirección y combinación; valores deben estar determinados por el fabricante. Capacidad térmica compara carga de operación con potencia admisible documentada. Sin dato: NO EVALUABLE. Se conserva una verificación parcial incluso si todas las magnitudes conocidas cumplen: freno, seguridad y retención no evaluados. No sustituye un cálculo de capacidad de banda ni una selección de fabricante.

## Límites

No aplicar a banda PVC/PU, curvas, rodillos accionados, TableTop, espiral o tornillo sinfín sin sus modelos propios. No se verifica tensión admisible, catenaria, número de sprockets, ejes, chavetas, carga en flechas calculada geométricamente, protección eléctrica, retención ni seguridad de máquina. Ver referencias.md.
