import type{ConveyorInput,DriveResults}from'../types';
import type{HyponicRecommendation}from'../calculations/hyponicSelection';
export async function exportExcel(x:ConveyorInput,r:DriveResults,recommendations:HyponicRecommendation[]=[]){
 const ExcelJS=(await import('exceljs')).default;const wb=new ExcelJS.Workbook();wb.creator='Conveyor Drive Calculator';wb.subject='Dimensionamiento de motorreductor para banda modular';
 const ws=wb.addWorksheet('Calculadora');ws.columns=[{header:'Parámetro',key:'p',width:43},{header:'Valor',key:'v',width:22},{header:'Unidad',key:'u',width:18},{header:'Criterio',key:'n',width:62}];
 const rows=[
 ['Largo entre centros',x.length,'m','Distancia entre eje motriz y eje conducido'],
 ['Ancho útil de banda',x.widthM,'m','Ancho total de banda modular'],
 ['Peso máximo de producto encima',x.productLoadTotalKg,'kg','Carga total simultánea sobre el transportador'],
 ['Peso unitario de banda modular',x.beltSurfaceMassKgPerM2,'kg/m²','Dato de catálogo de banda'],
 ['Velocidad lineal deseada',x.speedMMin,'m/min','Velocidad de transporte del producto'],
 ['Ángulo de inclinación',x.inclineDeg,'grados','Positivo hacia arriba; negativo hacia abajo'],
 ['Número de dientes sprocket motriz',x.sprocketTeeth,'dientes','Catarina montada en flecha motriz'],
 ['Paso de banda / sprocket',x.beltPitchMm,'mm','Paso nominal de la banda modular'],
 ['Coeficiente de fricción banda / guía',x.frictionCoefficient,'—','Coeficiente global estimado'],
 ['Velocidad nominal del motor',x.motorRpm,'rpm','Velocidad nominal del motor eléctrico'],
 ['Relación externa por cadena / sprockets',x.externalRatio,':1','1:1 para conexión directa'],
 ['Eficiencia del reductor',x.reducerEfficiency,'—','Eficiencia dinámica de catálogo'],
 ['Eficiencia mecánica transmisión / chumaceras',x.mechanicalEfficiency,'—','Eficiencia de etapa externa y apoyos'],
 ['Factor de servicio requerido',x.serviceFactor,'—','Aplicado a torque y potencia según la hoja base'],
 ['Diámetro de paso sprocket',r.sprocketPitchDiameterM*1000,'mm','Paso / [sen(180° / número de dientes)]'],
 ['Velocidad lineal',r.beltSpeedMps,'m/s','m/min / 60'],
 ['RPM flecha conveyor',r.conveyorRpm,'rpm','Velocidad lineal / circunferencia del sprocket'],
 ['RPM salida requerida reductor',r.requiredGearboxOutputRpm,'rpm','RPM conveyor × relación externa'],
 ['Relación teórica reductor',r.theoreticalGearRatio,':1','RPM motor / RPM salida requerida'],
 ['Relación comercial estándar sugerida',r.suggestedCommercialRatio,':1','Relación estándar más cercana'],
 ['RPM salida con relación sugerida',r.actualGearboxOutputRpm,'rpm','RPM motor / relación comercial'],
 ['Velocidad real banda',r.actualBeltSpeedMMin,'m/min','RPM salida / relación externa × circunferencia sprocket'],
 ['Área banda ida + retorno',r.beltAreaM2,'m²','2 × largo × ancho'],
 ['Masa total banda modular',r.beltMassKg,'kg','Área × peso unitario'],
 ['Masa total en movimiento',r.movingMassKg,'kg','Producto + banda'],
 ['Fuerza por fricción',r.frictionForceN,'N','Masa móvil × g × cos(ángulo) × coeficiente'],
 ['Fuerza adicional por inclinación',r.inclineForceN,'N','Peso producto × g × sen(ángulo)'],
 ['Fuerza tangencial total',r.totalTangentialForceN,'N','Fricción + inclinación'],
 ['Torque neto en flecha conveyor',r.conveyorTorqueNm,'N·m','Fuerza tangencial × radio sprocket'],
 ['Torque requerido salida reductor',r.gearboxTorqueNm,'N·m','Torque conveyor / (relación externa × eficiencia mecánica)'],
 ['Eficiencia total sistema',r.totalEfficiency,'—','Eficiencia reductor × eficiencia mecánica'],
 ['Potencia mínima requerida motor',r.motorPowerKw,'kW','Fuerza × velocidad / eficiencia total'],
 ['Potencia mínima requerida motor',r.motorPowerHp,'HP','Conversión kW a HP'],
 ['Torque de diseño con factor de servicio',r.designTorqueNm,'N·m','Torque reductor × factor de servicio'],
 ['Potencia de diseño con factor de servicio',r.designPowerHp,'HP','Potencia motor × factor de servicio'],
 ['Potencia comercial recomendada',r.recommendedMotorHp,'HP','Siguiente escalón comercial disponible'],
 ['Potencia comercial recomendada',r.recommendedMotorKw,'kW','HP comercial / 1.34102'],
 ['Torque disponible a conveyor con motor candidato',r.availableConveyorTorqueNm,'N·m','Estimación con potencia de motor candidata, relación y eficiencias'],
 ['Margen de torque continuo estimado',r.torqueMarginPercent,'%','Comparación contra torque continuo calculado'],
 ['Desviación de velocidad con relación sugerida',r.speedErrorPercent,'%','Comparación contra velocidad solicitada']
 ];
 ws.addRows(rows);ws.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};ws.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF173B75'}};ws.views=[{state:'frozen',ySplit:1}];ws.autoFilter='A1:D1';
 const cat=wb.addWorksheet('Hyponic');cat.addRows([['COINCIDENCIAS DE CATÁLOGO','Potencia motor (kW)','RPM salida','Torque salida (N·m)','SF catálogo','AGMA','OHL (N)','Frame','Relación','Hz máx.','Página','Error velocidad (%)','Margen torque (%)'],...recommendations.map(q=>[q.candidate.motorPowerHp,q.candidate.motorPowerKw,q.candidate.outputRpm,q.candidate.outputTorqueNm,q.candidate.serviceFactor,q.candidate.agmaClass,q.candidate.overhungLoadN,q.candidate.frameSize,q.candidate.ratio,q.candidate.maxHz,q.candidate.catalogPage,q.speedErrorPercent,q.torqueMarginPercent])]);
 cat.getRow(1).font={bold:true,color:{argb:'FFFFFFFF'}};cat.getRow(1).fill={type:'pattern',pattern:'solid',fgColor:{argb:'FF173B75'}};cat.columns.forEach(c=>c.width=18);
 const note=wb.addWorksheet('Notas');note.addRows([['NOTAS Y ADVERTENCIAS'],['El modelo sigue la estructura de la hoja Calculadora_Motorreductor_Conveyor.xlsx proporcionada.'],['Corrección aplicada: el torque a la salida del reductor incluye la eficiencia mecánica de la transmisión externa: T_reductor = T_conveyor / (i_externa × eta_mec).'],['El factor de servicio de la hoja base se aplica a la potencia y al torque para obtener valores de diseño.'],['El diámetro de paso del sprocket se calcula con el paso de banda y el número de dientes.'],['La tabla Hyponic integrada es parcial: solo contiene datos transcritos de 2 HP / 1.5 kW a 60 Hz. Las filas mostradas no constituyen un catálogo completo ni validan montaje, flecha, carga radial/axial, tensión, temperatura o disponibilidad.'],['No incluye inercias rotacionales, tensión inicial, resistencias localizadas, rating térmico, freno ni validación estructural.'],['Predimensionamiento: confirmar todos los parámetros con fabricantes y revisar el diseño final.']]);note.getColumn(1).width=120;
 const buffer=await wb.xlsx.writeBuffer();const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='conveyor-drive-calculation.xlsx';a.click();URL.revokeObjectURL(url);
}
