# Modelo de cálculo preliminar

Variables principales: longitud L (m), inclinación θ, carga lineal de producto q (kg/m), masa lineal de banda qb (kg/m), velocidad v (m/s), coeficiente global μ, tiempo de aceleración ta (s), diámetro de polea D (m), eficiencia η.

- Masa de producto: mp = q L.
- Masa móvil aproximada: mm = mp + 2 qb L (banda en ida y retorno).
- Resistencia por fricción aproximada: Ff = μ mm g cos(θ).
- Componente gravitacional del producto: Fg = mp g sin(θ).
- Fuerza estacionaria: Fsteady = max(0, Ff + Fg).
- Fuerza de aceleración: Facc = mm (v / ta).
- Fuerza de diseño preliminar: Fdesign = (Fsteady + Facc) Kstart.
- Velocidad de polea: n = v / (π D) × 60.
- Torque de polea: T = Fdesign D / 2.
- Potencia mecánica estacionaria: P = Fsteady v.
- Potencia de motor estimada: Pmotor = Fdesign v / η.
- Potencia ajustada: Psel = Pmotor Kservice.
- Reducción ideal: i = nmotor / npolea.
- Torque nominal de motor aproximado: Tmotor = 9550 Psel(kW) / nmotor(rpm).

## Limitaciones

Modelo simplificado para predimensionamiento. No calcula tensiones de banda/cadena, ramal tenso y flojo, inercias rotacionales, resistencias localizadas, rodillos, raspadores, curvas, acumulación, arranque bajo carga, cargas de eje/rodamientos, térmica del reductor ni selección de componentes. En inclinaciones negativas puede requerirse análisis de frenado y regeneración; no se contempla aquí. El tratamiento de la masa móvil y la fricción es una aproximación y debe ajustarse a la arquitectura real del conveyor y a los datos del fabricante.