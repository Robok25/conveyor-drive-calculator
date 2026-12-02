import type {ConveyorInput,DriveResults} from '../types';
const G=9.81;
const STANDARD_RATIOS=[5,7.5,10,15,20,25,30,40,50,60,80,100];
const MOTOR_HP=[0.25,0.33,0.5,0.75,1,1.5,2,3,5];
export function calculateDrive(x:ConveyorInput):DriveResults{
 const sprocketPitchDiameterM=x.beltPitchMm/(Math.sin(Math.PI/x.sprocketTeeth)*1000);
 const beltSpeedMps=x.speedMMin/60;
 const conveyorRpm=x.speedMMin/(Math.PI*sprocketPitchDiameterM);
 const requiredGearboxOutputRpm=conveyorRpm*x.externalRatio;
 const theoreticalGearRatio=x.motorRpm/requiredGearboxOutputRpm;
 const suggestedCommercialRatio=STANDARD_RATIOS.reduce((a,b)=>Math.abs(b-theoreticalGearRatio)<Math.abs(a-theoreticalGearRatio)?b:a,STANDARD_RATIOS[0]);
 const actualGearboxOutputRpm=x.motorRpm/suggestedCommercialRatio;
 const actualBeltSpeedMMin=(actualGearboxOutputRpm/x.externalRatio)*Math.PI*sprocketPitchDiameterM;
 const beltAreaM2=2*x.length*x.widthM;
 const beltMassKg=beltAreaM2*x.beltSurfaceMassKgPerM2;
 const movingMassKg=x.productLoadTotalKg+beltMassKg;
 const frictionForceN=movingMassKg*G*Math.cos(x.inclineDeg*Math.PI/180)*x.frictionCoefficient;
 const inclineForceN=x.productLoadTotalKg*G*Math.sin(x.inclineDeg*Math.PI/180);
 const totalTangentialForceN=frictionForceN+inclineForceN;
 const conveyorTorqueNm=totalTangentialForceN*(sprocketPitchDiameterM/2);
 const gearboxTorqueNm=conveyorTorqueNm/(x.externalRatio*x.mechanicalEfficiency);
 const totalEfficiency=x.reducerEfficiency*x.mechanicalEfficiency;
 const motorPowerKw=(totalTangentialForceN*beltSpeedMps)/(1000*totalEfficiency);
 const motorPowerHp=motorPowerKw*1.34102;
 const designTorqueNm=gearboxTorqueNm*x.serviceFactor;
 const designPowerHp=motorPowerHp*x.serviceFactor;
 const recommendedMotorHp=MOTOR_HP.find(h=>h>=designPowerHp)??Math.ceil(designPowerHp);
 const recommendedMotorKw=recommendedMotorHp/1.34102;
 const actualTotalRatio=suggestedCommercialRatio*x.externalRatio;
 const motorRatedTorqueNm=x.motorRpm>0?9550*x.motorRatedPowerKw/x.motorRpm:0;
 const availableConveyorTorqueNm=motorRatedTorqueNm*actualTotalRatio*x.reducerEfficiency*x.mechanicalEfficiency;
 const torqueMarginPercent=conveyorTorqueNm>0?(availableConveyorTorqueNm/conveyorTorqueNm-1)*100:0;
 const speedErrorPercent=x.speedMMin>0?(actualBeltSpeedMMin-x.speedMMin)/x.speedMMin*100:0;
 return {sprocketPitchDiameterM,beltSpeedMps,conveyorRpm,requiredGearboxOutputRpm,theoreticalGearRatio,suggestedCommercialRatio,actualGearboxOutputRpm,actualBeltSpeedMMin,beltAreaM2,beltMassKg,movingMassKg,frictionForceN,inclineForceN,totalTangentialForceN,conveyorTorqueNm,gearboxTorqueNm,totalEfficiency,motorPowerKw,motorPowerHp,designTorqueNm,designPowerHp,recommendedMotorHp,recommendedMotorKw,motorRatedTorqueNm,availableConveyorTorqueNm,torqueMarginPercent,speedErrorPercent};
}
export function validateInput(x:ConveyorInput):string[]{
 const e:string[]=[];const positive:(keyof ConveyorInput)[]=['length','widthM','beltSurfaceMassKgPerM2','speedMMin','sprocketTeeth','beltPitchMm','motorRpm','externalRatio','reducerEfficiency','mechanicalEfficiency','serviceFactor'];
 for(const k of positive)if(!Number.isFinite(x[k])||Number(x[k])<=0)e.push(`${String(k)} debe ser mayor que cero.`);
 if(x.productLoadTotalKg<0)e.push('El peso de producto no puede ser negativo.');
 if(x.frictionCoefficient<0)e.push('El coeficiente de fricción no puede ser negativo.');
 if(x.inclineDeg<=-90||x.inclineDeg>=90)e.push('La inclinación debe estar entre -90° y 90°.');
 if(x.reducerEfficiency>1||x.mechanicalEfficiency>1)e.push('Las eficiencias deben estar entre 0 y 1.');
 if(x.serviceFactor<1)e.push('El factor de servicio debe ser igual o mayor que 1.');
 if(!Number.isInteger(x.sprocketTeeth)||x.sprocketTeeth<6)e.push('El sprocket debe tener al menos 6 dientes enteros.');
 return e;
}
