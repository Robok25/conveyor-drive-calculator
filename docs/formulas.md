# Modelo matemático — versión 0.2

## Entradas
Longitud L (m), inclinación θ (grados; positiva ascendente), carga máxima total de producto Mp (kg), distribuida uniformemente en toda la longitud, masa superficial de banda mA (kg/m²), ancho B (m), velocidad v (m/s), coeficiente global de fricción μ, tiempo de aceleración ta (s), condición de arranque (vacío, con carga o ambas), diámetro de polea motriz D (m), eficiencia total η.

## Fuerzas y potencia
- Masa de producto: mp = Mp. La carga lineal equivalente se obtiene internamente como q = Mp / L.
- Masa de banda aproximada (ida y retorno): mb = 2 mA B L.
- Masa móvil aproximada: mm = mp + mb.
- Fricción global: Ff = μ mm g cos(θ).
- Gravedad del producto: Fg = mp g sin(θ).
- Resistencia estacionaria firmada: Fs = Ff + Fg. Si Fs es negativa, el sistema tiene tendencia a acelerar por gravedad y puede requerir freno.
- Fuerza motriz estacionaria: Fdrive = max(0, Fs).
- Fuerza de aceleración: Facc = mm (v / ta), cuando ta > 0.
- Fuerza de diseño de arranque: Fstart = (Fdrive + Facc) Kstart.
- Torque de diseño en polea: T = Fstart D / 2.
- Potencia estacionaria en polea: P = Fdrive v.
- Potencia de motor estimada: Pmotor = P / η.
- Potencia de selección preliminar: Psel = Pmotor Kservice.

La fuerza de aceleración se utiliza para estimar el torque de arranque; no se suma a la potencia continua nominal. Esta separación evita presentar la potencia de arranque como potencia continua. El modelo actual considera únicamente aceleración lineal de las masas aproximadas; no incluye inercias rotacionales, fricción estática de arranque ni curva par-velocidad del motor.

## Velocidades y transmisión
- RPM de polea requerida: np = v / (π D) × 60.
- Relación total requerida: ireq = nmotor / np.
- Relación de cadena: ic = Zconducida / Zconductora.
- Relación de poleas externas: ip = Dconducida / Dconductora.
- Relación total configurada: itotal = ireductor × ic × ip.
- RPM finales estimadas: nfinal = nmotor / itotal.
- Velocidad real estimada: vreal = nfinal π D.

## Limitaciones importantes
La carga máxima total de producto se captura en kg y se supone uniformemente distribuida en toda la longitud; la aplicación calcula q = Mp / L. La fricción es un coeficiente global ilustrativo y la masa de banda se simplifica como dos ramales completos. No se modelan rodillos, guías, raspadores, faldones, curvas, acumulación, pérdidas localizadas, inercias rotacionales de poleas/piñones/reductor, tensión inicial, tensión de ramal tenso y flojo, resistencia de banda/cadena, cargas de ejes/rodamientos ni capacidad térmica del motorreductor. El torque de arranque se presenta como estimación global, no como verificación de capacidad del reductor, cadena, chavetas o eje. En conveyors descendentes debe diseñarse un sistema de frenado/regeneración independiente; esta herramienta no lo dimensiona. No usar estos resultados como aprobación estructural o liberación de fabricación.

## Flujo de uso: predimensionamiento y verificación

La interfaz separa dos etapas:

1. **Predimensionamiento sin motor:** se capturan geometría, carga máxima total de producto (kg), velocidad, masa superficial de banda (kg/m²) y condiciones de operación. La aplicación calcula potencia continua estimada, potencia preliminar con factor de servicio, torque de arranque en la polea, RPM de polea y relación total requerida.
2. **Verificación de un candidato:** después de seleccionar un motorreductor, se capturan sus RPM nominales y relación del reductor, además de las etapas externas de cadena/poleas. Se estiman velocidad real, torque disponible y margen respecto al torque requerido.

En el modo de predimensionamiento se usa 1,750 rpm como **referencia provisional** para expresar la relación total requerida. No representa un motor seleccionado ni debe tomarse como dato de placa. La eficiencia global, fricción, masa de banda y factor de servicio siguen siendo estimaciones cuando no proceden de datos de diseño o fabricante. Deben identificarse y reemplazarse por valores documentados conforme avance el proyecto.


## Carga de producto y masa de la banda

La carga máxima de producto se captura directamente como masa total simultánea Mp en kg, suponiendo que el producto se distribuye uniformemente a lo largo del transportador. La aplicación obtiene la carga lineal equivalente con q = Mp / L. Por ejemplo, 500 kg sobre 10 m equivalen a 50 kg/m.\n\nEl proveedor puede especificar la masa superficial de la banda como \(m_A\) en kg/m². La aplicación solicita además el ancho de banda \(B\) en metros y convierte internamente a masa lineal:

\[m_b=m_A B\quad[kg/m]\]

Para el modelo simplificado de dos ramales (ida y retorno) a lo largo de la longitud \(L\):

\[M_b=2m_A B L\quad[kg]\]

Ejemplo: con \(m_A=8\ kg/m²\), \(B=0.5\ m\) y \(L=10\ m\), la masa de banda en ambos ramales es \(80\ kg\). Esta aproximación no incluye accesorios, empalmes ni elementos adicionales que deban sumarse por separado.
