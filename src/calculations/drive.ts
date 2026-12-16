import {DEFAULT_INPUT,type ConveyorInput,type DriveResults,type Candidate,type CommercialInput,type Verification,type Check} from '../types';
const G=9.81, HP_PER_KW=1.34102209;
export const MODEL_VERSION='2.0';
export const STANDARD_RATIOS=[5,7.5,10,15,20,25,30,40,50,60,80,100];
export const MOTOR_HP=[0.25,0.33,0.5,0.75,1,1.5,2,3,5,7.5,10,15,20,25,30,40,50,60,75,100];
const positive:(keyof ConveyorInput)[]=['length','widthM','beltSurfaceMassKgPerM2','speedMMin','sprocketTeeth','beltPitchMm','motorRpm','externalRatio','reducerEfficiency','mechanicalEfficiency','serviceFactor','accelerationTimeS','startFrictionFactor'];
const labels:Record<keyof ConveyorInput,string>={length:'Largo',widthM:'Ancho',productLoadTotalKg:'Carga',beltSurfaceMassKgPerM2:'Masa superficial',speedMMin:'Velocidad',inclineDeg:'Inclinación',sprocketTeeth:'Dientes',beltPitchMm:'Paso',frictionCoefficient:'Fricción superior',motorRpm:'RPM motor',externalRatio:'Relación externa',reducerEfficiency:'Eficiencia reductor',mechanicalEfficiency:'Eficiencia externa',serviceFactor:'FS de diseño',returnFriction:'Fricción retorno',beltLengthOverrideM:'Longitud de banda',accumulatedMassKg:'Masa acumulada',productFriction:'Fricción producto',extraResistanceN:'Resistencia adicional',accelerationTimeS:'Tiempo de aceleración',rotatingEquivalentMassKg:'Masa equivalente giratoria',startFrictionFactor:'Factor de fricción inicial',speedTolerancePercent:'Tolerancia de velocidad',customRatio:'Relación manual'};
export function validateInput(x:ConveyorInput):string[]{
 const e:string[]=[];
 for(const k of Object.keys(DEFAULT_INPUT) as (keyof ConveyorInput)[]){
   if(typeof x[k]!=='number'||!Number.isFinite(x[k]))e.push(labels[k]+': debe ser un número finito.');
   else if(positive.includes(k)?x[k]<=0:k!=='inclineDeg'&&x[k]<0)e.push(labels[k]+': valor fuera de rango.');
 }
 if(x.inclineDeg<=-90||x.inclineDeg>=90)e.push('La inclinación debe estar entre -90° y 90°.');
 if(x.reducerEfficiency>1||x.mechanicalEfficiency>1)e.push('Las eficiencias deben ser mayores que 0 y hasta 1.');
 if(x.serviceFactor<1||x.startFrictionFactor<1)e.push('Los factores deben ser iguales o mayores que 1.');
 if(!Number.isInteger(x.sprocketTeeth)||x.sprocketTeeth<6)e.push('El sprocket debe tener al menos 6 dientes enteros; confirmar catálogo.');
 if(x.accumulatedMassKg>x.productLoadTotalKg)e.push('La masa acumulada no puede superar la carga total.');
 if(x.beltLengthOverrideM>0&&x.beltLengthOverrideM<2*x.length)e.push('La longitud real de banda debe ser al menos dos veces la distancia entre centros.');
 if(x.speedTolerancePercent>=100)e.push('La tolerancia debe ser menor que 100 %.'); 
 return e;
}
export function calculateDrive(x:ConveyorInput):DriveResults {
 const errors=validateInput(x);if(errors.length)throw new Error(errors.join(' '));
 const pitchM=x.beltPitchMm/1000, advanceM=pitchM*x.sprocketTeeth;
 const sprocketPitchDiameterM=pitchM/Math.sin(Math.PI/x.sprocketTeeth);
 const effectiveRadiusM=advanceM/(2*Math.PI);
 const beltSpeedMps=x.speedMMin/60, conveyorRpm=x.speedMMin/advanceM;
 const requiredGearboxOutputRpm=conveyorRpm*x.externalRatio,theoreticalGearRatio=x.motorRpm/requiredGearboxOutputRpm;
 const beltLengthM=x.beltLengthOverrideM||Math.ceil((2*x.length+advanceM)/pitchM-1e-10)*pitchM;
 const beltAreaM2=beltLengthM*x.widthM,beltMassKg=beltAreaM2*x.beltSurfaceMassKgPerM2;
 // Carry and return straight portions separately. Extra belt length on wraps/sag is moving mass,
 // not assumed to be supported on wearstrips. Add measured additional drag separately.
 const straightMass=x.length*x.widthM*x.beltSurfaceMassKgPerM2;
 const c=Math.cos(x.inclineDeg*Math.PI/180),s=Math.sin(x.inclineDeg*Math.PI/180);
 const movingMassKg=x.productLoadTotalKg+beltMassKg;
 const upperFrictionN=(straightMass+x.productLoadTotalKg)*G*c*x.frictionCoefficient;
 const returnFrictionN=straightMass*G*c*x.returnFriction;
 const accumulationForceN=x.accumulatedMassKg*G*c*x.productFriction;
 const frictionForceN=upperFrictionN+returnFrictionN+accumulationForceN;
 const inclineForceN=x.productLoadTotalKg*G*s;
 const totalTangentialForceN=frictionForceN+inclineForceN+x.extraResistanceN;
 const regime=totalTangentialForceN>1e-9?'motor':totalTangentialForceN< -1e-9?'braking':'neutral';
 const totalEfficiency=x.reducerEfficiency*x.mechanicalEfficiency;
 const conveyorTorqueNm=totalTangentialForceN*effectiveRadiusM;
 const toOutput=(f:number)=>f*effectiveRadiusM/(x.externalRatio*x.mechanicalEfficiency);
 // Reverse efficiency is unknown, so negative load torque is not propagated through forward losses.
 const gearboxTorqueNm=regime==='motor'?toOutput(totalTangentialForceN):conveyorTorqueNm/x.externalRatio;
 const startForce=(v:number)=>frictionForceN*x.startFrictionFactor+inclineForceN+x.extraResistanceN+(movingMassKg+x.rotatingEquivalentMassKg)*v/x.accelerationTimeS;
 const startForceN=startForce(beltSpeedMps),loadPowerKw=totalTangentialForceN*beltSpeedMps/1000;
 const motorPowerKw=regime==='motor'?loadPowerKw/totalEfficiency:null;
 const designTorqueNm=regime==='motor'?gearboxTorqueNm*x.serviceFactor:null;
 const startTorqueNm=regime==='motor'?Math.max(0,toOutput(startForceN)):null;
 function candidate(ratio:number):Candidate{
   const outputRpm=x.motorRpm/ratio,speedMMin=outputRpm/x.externalRatio*advanceM;
   const speedErrorPercent=100*(speedMMin/x.speedMMin-1),speedOk=Math.abs(speedErrorPercent)<=x.speedTolerancePercent+1e-9;
   const power=regime==='motor'?totalTangentialForceN*speedMMin/60/1000/totalEfficiency:0;
   const start=regime==='motor'?Math.max(0,toOutput(startForce(speedMMin/60))):0;
   // Conservative motor nominal torque must cover continuous design and estimated start demand.
   const designPowerKw=Math.max(power*x.serviceFactor,start*(2*Math.PI*outputRpm/60)/1000/x.reducerEfficiency);
   const requiredMotorHp=designPowerKw*HP_PER_KW;
   const motorHp=regime==='motor'?(MOTOR_HP.find(h=>h+1e-10>=requiredMotorHp)??null):null;
   const availableOutputTorqueNm=motorHp===null?null:(motorHp/HP_PER_KW)*1000/(2*Math.PI*x.motorRpm/60)*ratio*x.reducerEfficiency;
   const target=Math.max(designTorqueNm??0,start);
   const designMarginPercent=availableOutputTorqueNm===null||target<=0?null:100*(availableOutputTorqueNm/target-1);
   return {ratio,outputRpm,speedMMin,speedErrorPercent,motorPowerKw:power,designPowerKw,startTorqueNm:start,requiredMotorHp,motorHp,availableOutputTorqueNm,designMarginPercent,speedOk,eligible:regime==='motor'&&speedOk&&motorHp!==null&&(designMarginPercent??-1)>=-1e-8};
 }
 const candidates=(x.customRatio>0?[x.customRatio]:STANDARD_RATIOS).map(candidate).sort((a,b)=>Math.abs(a.speedErrorPercent)-Math.abs(b.speedErrorPercent));
 const selected=candidates.find(v=>v.eligible)??null;
 const r:DriveResults={sprocketPitchDiameterM,advanceM,effectiveRadiusM,beltSpeedMps,conveyorRpm,requiredGearboxOutputRpm,theoreticalGearRatio,beltLengthM,beltAreaM2,beltMassKg,movingMassKg,upperFrictionN,returnFrictionN,accumulationForceN,frictionForceN,inclineForceN,totalTangentialForceN,startForceN,conveyorTorqueNm,gearboxTorqueNm,totalEfficiency,motorPowerKw,motorPowerHp:motorPowerKw===null?null:motorPowerKw*HP_PER_KW,designTorqueNm,designPowerHp:motorPowerKw===null?null:motorPowerKw*x.serviceFactor*HP_PER_KW,startTorqueNm,regime,loadPowerKw,candidates,selected,nearest:candidates[0]??null};
 // Reject overflows instead of emitting a plausible-looking recommendation.
 const finite=(o:unknown):boolean=>typeof o==='number'?Number.isFinite(o):o!==null&&typeof o==='object'?Object.values(o).every(finite):true;
 if(!finite(r))throw new Error('Los datos exceden el rango numérico del modelo.');
 return r;
}
export function verifyCommercial(x:ConveyorInput,r:DriveResults,c:CommercialInput):Verification{
 const checks:Check[]=[];
 const valid=(v:number|null)=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
 const add=(label:string,required:number|null,available:number|null,unit:string,note?:string)=>checks.push({label,required,available,unit,status:!valid(required)||!valid(available)?'unknown':available!+1e-9>=required!?'pass':'fail',note});
 const rpm=valid(c.outputRpm)&&c.outputRpm!>0?c.outputRpm:null;
 const speed=rpm===null?null:rpm/x.externalRatio*r.advanceM;
 const error=speed===null?null:100*Math.abs(speed/x.speedMMin-1);
 checks.push({label:'Desviación de velocidad',required:x.speedTolerancePercent,available:error,unit:'%',status:error===null?'unknown':error<=x.speedTolerancePercent+1e-9?'pass':'fail',note:'El valor disponible debe ser menor o igual a la tolerancia.'});
 const motoring=r.regime==='motor';
 const power=motoring&&rpm!==null?r.gearboxTorqueNm*2*Math.PI*rpm/60/1000:null;
 const peak=motoring&&speed!==null?Math.max(0,(r.frictionForceN*x.startFrictionFactor+r.inclineForceN+x.extraResistanceN+(r.movingMassKg+x.rotatingEquivalentMassKg)*speed/60/x.accelerationTimeS)*r.effectiveRadiusM/(x.externalRatio*x.mechanicalEfficiency)):null;
 const motorTorque=valid(c.motorKw)&&rpm!==null?c.motorKw!*1000*x.reducerEfficiency/(2*Math.PI*rpm/60):null;
 add('Potencia nominal de motor',power===null?null:power*x.serviceFactor/x.reducerEfficiency,c.motorKw,'kW');
 add('Torque estimado del motor en salida',motoring?r.designTorqueNm:null,motorTorque,'N·m');
 add('Capacidad nominal del reductor',motoring?r.designTorqueNm:null,c.nominalTorqueNm,'N·m');
 add('Torque pico admisible del conjunto',peak,c.peakTorqueNm,'N·m','Capacidad de motor y reductor confirmada a la condición de arranque.');
 add('Factor de servicio de catálogo',c.requiredManufacturerFactor!==null&&c.requiredManufacturerFactor>=1?c.requiredManufacturerFactor:null,c.manufacturerFactor!==null&&c.manufacturerFactor>=1?c.manufacturerFactor:null,'—','Comparar factores definidos por el mismo fabricante.');
 add('Capacidad térmica de salida',power,c.thermalOutputKw,'kW','Capacidad documentada a régimen, montaje y ambiente reales.');
 add('Carga radial',c.radialRequiredN,c.radialAllowedN,'N','Valores a la posición real de aplicación.');
 add('Carga axial',c.axialRequiredN,c.axialAllowedN,'N');
 checks.push({label:'Datos de fabricante documentados',required:null,available:null,unit:'',status:c.source.trim()?'pass':'unknown',note:c.source.trim()||'Indicar modelo, catálogo y revisión.'});
 checks.push({label:'Frenado / retención',required:null,available:null,unit:'',status:'unknown',note:'No evaluado; comprobar arranque, parada, retención y seguridad según aplicación.'});
 return {checks,status:checks.some(v=>v.status==='fail')?'fail':checks.some(v=>v.status==='unknown')?'partial':'pass'};
}
